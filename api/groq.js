// Vercel Function: Groq-Proxy. Der Schlüssel liegt nur serverseitig (GROQ_API_KEY).
const OK_MODELS = ['llama', 'meta-llama', 'qwen', 'openai/gpt-oss', 'moonshotai', 'deepseek'];
const MAX_BODY = 6 * 1024 * 1024;
const G = 'https://api.groq.com/openai/v1';
let MODELS = null, MODELS_AT = 0;

async function listModels(key) {
  if (MODELS && Date.now() - MODELS_AT < 10 * 60 * 1000) return MODELS;
  try {
    const r = await fetch(G + '/models', { headers: { Authorization: 'Bearer ' + key } });
    if (!r.ok) return { error: r.status };
    const j = await r.json();
    MODELS = (j.data || []).filter((m) => m.active !== false).map((m) => m.id);
    MODELS_AT = Date.now();
    return MODELS;
  } catch (e) { return { error: 'net' }; }
}

function originOk(req) {
  // Nur Anfragen von der eigenen App (gleicher Host) oder ALLOWED_ORIGIN
  const allowed = (process.env.ALLOWED_ORIGIN || '').replace(/\/$/, '');
  const o = req.headers.origin || (() => { try { return new URL(req.headers.referer || '').origin; } catch (e) { return ''; } })();
  if (!o) return false;
  if (allowed && o === allowed) return true;
  try { const h = new URL(o).host; return h === req.headers.host || h.endsWith('.vercel.app') && h.startsWith('forge'); } catch (e) { return false; }
}
// Einfaches Limit pro IP (pro Server-Instanz): 40 Anfragen / 10 Minuten
const HITS = new Map();
function rateOk(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
  const now = Date.now(), win = 10 * 60 * 1000; const a = (HITS.get(ip) || []).filter((t) => now - t < win);
  if (a.length >= 40) { HITS.set(ip, a); return false; } a.push(now); HITS.set(ip, a);
  if (HITS.size > 5000) HITS.clear(); return true;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const rawKey = String(process.env.GROQ_API_KEY || '');
  const key = (rawKey.match(/gsk_[A-Za-z0-9]+/) || [rawKey.trim().split(/\s+/)[0] || ''])[0];
  if (req.method === 'GET') {
    if (!key) return res.status(200).json({ ok: true, configured: false });
    const m = await listModels(key);
    return res.status(200).json({ ok: true, configured: true, models: Array.isArray(m) ? m : [], keyError: Array.isArray(m) ? null : m.error });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Nur POST erlaubt' });
  if (!originOk(req)) return res.status(403).json({ error: 'Origin nicht erlaubt (ALLOWED_ORIGIN prüfen)' });
  if (!rateOk(req)) return res.status(429).json({ error: 'Zu viele Anfragen – kurz warten' });
  if (!key) return res.status(500).json({ error: 'GROQ_API_KEY fehlt' });
  const b = req.body && typeof req.body === 'object' ? req.body : (() => { try { return JSON.parse(req.body || ''); } catch (e) { return null; } })();
  if (!b) return res.status(400).json({ error: 'Ungültiges JSON' });
  if (Buffer.byteLength(JSON.stringify(b)) > MAX_BODY) return res.status(413).json({ error: 'Anfrage zu groß' });
  if (typeof b.model !== 'string' || !OK_MODELS.some((p) => b.model.startsWith(p))) return res.status(400).json({ error: 'Modell nicht erlaubt' });
  if (!Array.isArray(b.messages) || b.messages.length < 1 || b.messages.length > 6) return res.status(400).json({ error: 'messages ungültig' });
  if (b.messages.some((m) => !m || !['user', 'system', 'assistant'].includes(m.role))) return res.status(400).json({ error: 'Rolle ungültig' });
  const body = { model: b.model, messages: b.messages, max_tokens: Math.min(+b.max_tokens || 2000, 2000) };
  if (b.temperature != null) body.temperature = b.temperature;
  if (b.response_format) body.response_format = b.response_format;
  const call = (bd) => fetch(G + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify(bd),
  });
  try {
    let r = await call(body);
    // JSON-Modus wird nicht von jedem Modell unterstützt -> ohne erneut versuchen
    if (r.status === 400 && body.response_format) { delete body.response_format; r = await call(body); }
    const t = await r.text();
    if (!r.ok) console.error('groq', r.status, b.model, t.slice(0, 300));
    res.status(r.status).setHeader('Content-Type', 'application/json').send(t);
  } catch (e) {
    console.error('groq net', String(e).replace(/gsk_[A-Za-z0-9]+/g, 'gsk_***'));
    res.status(502).json({ error: 'Groq nicht erreichbar: ' + String((e && e.cause && (e.cause.code || e.cause.message)) || (e && e.message) || e).replace(/gsk_[A-Za-z0-9]+/g, 'gsk_***').replace(/Bearer\s+\S+/g, 'Bearer ***').slice(0, 120) });
  }
};

module.exports.config = { api: { bodyParser: { sizeLimit: '6mb' } } };
