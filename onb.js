/* Login, Konto-Onboarding, Eingabe-Grenzen, Erfahrungsstufen */
(function(){
const CK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const NAME_RE=/^[A-Za-zÄÖÜäöüßÀ-ÿ][A-Za-zÄÖÜäöüßÀ-ÿ \-]{1,19}$/;
const PW_MIN=8;

/* ---------- Eingabe-Grenzen ---------- */
const LIM={
 'id:fs-g':[1,5000],'in:fs-g':[1,5000],'in:ai-g':[1,5000],'in:rc-g':[1,5000],'id:own-pg':[1,2000],
 'id:own-k':[0,900],'id:own-p':[0,100],'id:own-c':[0,100],'id:own-f':[0,100],'id:own-z':[0,100],
 'id:p-age':[12,100],'id:p-height':[120,230],'id:p-weight':[30,300],'id:p-goalkg':[30,300],'id:p-pace':[-1.5,1],'id:p-protkg':[1,3],
 'id:p-fatpct':[15,45],'id:p-rest':[15,600],'id:p-sugar':[0,300],'id:p-water':[500,6000],'id:wq':[30,300],'id:fin-min':[1,600],
 'id:cx-kg':[0,500],'id:cx-reps':[1,100],'id:cx-sets':[1,20],'in:plate-kg':[0,500],
 'f:kg':[0,500],'f:reps':[0,100],'f:sec':[0,3600],'f:min':[0,600],'k:kg':[0,500],'k:reps':[1,100],'k:sets':[1,20],'k:min':[1,600],
 'id:ob-age':[12,100],'id:ob-height':[120,230],'id:ob-weight':[30,300],'id:ob-goalkg':[30,300]};
function limOf(el){ if(!el||el.type!=='number') return null; if(el.id&&/^cali-in-/.test(el.id)) return [1,1000];
  return LIM['id:'+el.id]||(el.dataset.f&&el.dataset.in==='set'?LIM['f:'+el.dataset.f]:null)||(el.dataset.k&&LIM['k:'+el.dataset.k])||LIM['in:'+el.dataset.in]||[-1e5,1e5]; }
let tipT=0;
function tip(el,msg){ el.classList.add('lim-bad'); setTimeout(()=>el.classList.remove('lim-bad'),900); const now=Date.now(); if(now-tipT>1500){ tipT=now; toast(msg); } }
document.addEventListener('input',e=>{ const el=e.target, L=limOf(el); if(!L||el.value==='') return; const v=+el.value;
  if(!isFinite(v)){ el.value=''; return; }
  if(v>L[1]){ el.value=String(L[1]); tip(el,'Höchstwert: '+String(L[1]).replace('.',',')); }
  else if(L[0]<0&&v<L[0]){ el.value=String(L[0]); tip(el,'Mindestwert: '+String(L[0]).replace('.',',')); } },true);
document.addEventListener('change',e=>{ const el=e.target, L=limOf(el); if(!L||el.value==='') return; const v=+el.value;
  if(v<L[0]){ el.value=String(L[0]); el.dispatchEvent(new Event('input',{bubbles:true})); tip(el,'Mindestwert: '+String(L[0]).replace('.',',')); } },true);
// Grenzen auch als Attribute, damit die Tastatur passt
const mo=new MutationObserver(()=>{ document.querySelectorAll('input[type=number]:not([data-lim])').forEach(el=>{ const L=limOf(el); el.dataset.lim='1'; if(L&&L[1]<1e5){ el.min=L[0]; el.max=L[1]; } }); });
mo.observe(document.documentElement,{childList:true,subtree:true});

/* ---------- Erfahrungsstufe ---------- */
function applyLevel(){ const l=(S.profile&&S.profile.level)||'mid'; const c=document.documentElement.classList; c.remove('lvl-low','lvl-mid','lvl-pro'); c.add('lvl-'+l); }
const ra=window.renderAll; if(typeof ra==='function') window.renderAll=function(){ applyLevel(); return ra.apply(this,arguments); };
applyLevel();
// Anfänger: kurze Hilfe beim ersten aktiven Training
const rg=window.renderGym; if(typeof rg==='function') window.renderGym=function(){ const out=rg.apply(this,arguments);
  try{ if(S.active&&(S.profile.level||'mid')==='low'&&!localStorage.getItem('forge.begHelp')){ const v=$('#v-gym'), h=v&&v.querySelector('.wk-head'); if(h&&!v.querySelector('.beg-help')){ const d=document.createElement('div'); d.className='card beg-help';
    d.innerHTML=`<b>So geht’s</b><ol><li>Trag pro Satz <b>Gewicht</b> und <b>Wiederholungen</b> ein.</li><li>Tipp auf den <b>Haken</b>, wenn der Satz fertig ist – die Pause startet automatisch.</li><li>Wähle ein Gewicht, mit dem 8–12 saubere Wiederholungen klappen. Die letzten 2 sollen schwer sein.</li><li>Am Ende: <b>Training beenden</b>.</li></ol><button class="btn ghost block" data-act="beg-ok">Verstanden</button>`; h.after(d); } } }catch(e){} return out; };

/* ---------- Willkommen / Login ---------- */
let OB=null, LOGIN_ERR='';
function shell(inner){ let w=$('#welcome'); if(!w){ w=document.createElement('div'); w.id='welcome'; ($('#screen')||document.body).appendChild(w); } w.innerHTML=inner; return w; }
function loginHtml(){ return `<div class="wl-in"><div class="wl-top"><div class="wl-mark">FORGE</div><p class="wl-tag">Dein Training. Deine Ernährung. Ein Ort.</p></div>
  <div class="wl-form"><label class="sr" for="acc-n">Name</label><input class="inp" id="acc-n" placeholder="Name" maxlength="20" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false">
  <label class="sr" for="acc-p">Passwort</label><input class="inp" id="acc-p" type="password" placeholder="Passwort" maxlength="64" autocomplete="current-password">
  ${LOGIN_ERR?`<p class="wl-err" role="alert">${LOGIN_ERR}</p>`:''}
  <button class="btn coral block acc-go" data-act="acc-login">Einloggen</button>
  <button class="wl-alt" data-act="onb-start">oder Konto erstellen</button>
  <button class="wl-skip" data-act="welcome-skip">Ohne Konto fortfahren</button></div></div>`; }
window.showWelcome=function(){ OB=null; LOGIN_ERR=''; const w=shell(loginHtml()); bindLogin(w); };
function bindLogin(w){ const pw=$('#acc-p'); if(pw) pw.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); A['acc-login'](w.querySelector('[data-act=acc-login]')); } }); }
async function doLogin(btn){ const n=($('#acc-n').value||'').trim(), pw=$('#acc-p').value||''; if(n.length<2){ bad($('#acc-n')); return; } if(pw.length<4){ bad($('#acc-p')); return; }
  btn.disabled=true; btn.textContent='Verbinde …';
  try{ const d=await accDerive(n,pw); const txt=await kvGet(d.id);
    if(!txt){ LOGIN_ERR='Kein Konto mit diesem Namen und Passwort. Prüf deine Eingabe oder erstelle ein Konto.'; const keep=n; shell(loginHtml()); bindLogin($('#welcome')); $('#acc-n').value=keep; return; }
    ACC={n,id:d.id,k:d.raw,last:0}; ACC_KEY=d.key; localStorage.setItem('forge.acct',JSON.stringify(ACC));
    const o=await decJSON(d.key,txt); const r=accApply(o.docs); saveLocal(); if(r.localNewer) await accPush(); else { ACC.last=Date.now(); localStorage.setItem('forge.acct',JSON.stringify(ACC)); setSync(true); } accNameFix(n);
    closeWelcome(); closeSheet(); renderAll(); if(S.active) startTicker(); toast('Angemeldet');
  }catch(e){ btn.disabled=false; btn.textContent='Einloggen'; toast(e&&e.code==='net'?'Keine Verbindung – versuch es gleich nochmal':'Anmelden fehlgeschlagen'); } }

/* ---------- Onboarding ---------- */
const STEPS=['Konto','Über dich','Ziel','Training','Fertig'];
const LV=[['low','Anfänger','Weniger als 6 Monate Training. FORGE erklärt dir mehr und gibt dir Schritt-für-Schritt-Hilfe.'],['mid','Fortgeschritten','Du kennst die Übungen und trainierst regelmäßig. Hilfe nur, wo sie nützt.'],['pro','Profi','Mehrere Jahre Erfahrung. Keine Hinweise – volle Kontrolle und alle Details.']];
function obHtml(){ const s=OB.step, D=OB.d, prog=`<div class="ob-prog">${STEPS.map((t,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>`;
  const head=(t,sub)=>`<div class="ob-head">${prog}<span class="ob-step">Schritt ${s+1} von ${STEPS.length}</span><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div>`;
  const chip=(k,v,l)=>`<button class="chip ${D[k]===v?'on':''}" data-act="ob-set" data-k="${k}" data-v="${v}">${l}</button>`;
  const num=(id,l,v,u,mode='numeric')=>`<div class="field"><label for="${id}">${l}</label><div class="ob-num"><input class="inp" id="${id}" type="number" inputmode="${mode}" value="${v??''}" data-in="ob-f"><span>${u}</span></div></div>`;
  let body='', okNext=true;
  if(s===0){ const nOk=NAME_RE.test((D.name||'').trim()), lenOk=(D.pw||'').length>=PW_MIN, same=!!D.pw&&D.pw===D.pw2; okNext=nOk&&lenOk&&same;
    body=head('Konto erstellen','Name und Passwort – damit sind deine Daten verschlüsselt gesichert.')+`
    <div class="field"><label for="ob-name">Name</label><input class="inp" id="ob-name" maxlength="20" value="${esc(D.name||'')}" data-in="ob-t" autocomplete="username" autocapitalize="words"></div>
    <div class="ob-rule ${nOk?'ok':''}"><span>${nOk?CK:''}</span>2–20 Zeichen, nur Buchstaben, Leerzeichen und Bindestrich</div>
    <div class="field" style="margin-top:10px"><label for="ob-pw">Passwort</label><input class="inp" id="ob-pw" type="password" maxlength="64" value="${esc(D.pw||'')}" data-in="ob-t" autocomplete="new-password"></div>
    <div class="ob-rule ${lenOk?'ok':''}" id="r-len"><span>${lenOk?CK:''}</span>Mindestens ${PW_MIN} Zeichen${D.pw?` · ${Math.min(D.pw.length,PW_MIN)}/${PW_MIN}`:''}</div>
    <div class="field" style="margin-top:10px"><label for="ob-pw2">Passwort wiederholen</label><input class="inp" id="ob-pw2" type="password" maxlength="64" value="${esc(D.pw2||'')}" data-in="ob-t" autocomplete="new-password"></div>
    <div class="ob-rule ${same?'ok':''}" id="r-same"><span>${same?CK:''}</span>Passwörter stimmen überein</div>
    <p class="hint" style="margin-top:10px">Merk dir dein Passwort gut – es kann nicht zurückgesetzt werden.</p>`; }
  if(s===1){ okNext=!!D.sex&&D.age&&D.height&&D.weight;
    body=head('Über dich','Damit wir deinen Kalorienbedarf genau berechnen.')+`
    <div class="field"><label>Geschlecht</label><div class="chips">${chip('sex','m','Männlich')}${chip('sex','f','Weiblich')}</div></div>
    <div class="grid3">${num('ob-age','Alter',D.age,'J.')}${num('ob-height','Größe',D.height,'cm')}${num('ob-weight','Gewicht',D.weight,'kg','decimal')}</div>`; }
  if(s===2){ okNext=!!D.goal; const paces=D.goal==='cut'?[[-0.25,'Langsam','−0,25 kg/Woche'],[-0.5,'Normal','−0,5 kg/Woche'],[-0.75,'Schnell','−0,75 kg/Woche']]:D.goal==='bulk'?[[0.15,'Sauber','+0,15 kg/Woche'],[0.3,'Normal','+0,3 kg/Woche'],[0.5,'Schnell','+0,5 kg/Woche']]:[];
    body=head('Dein Ziel','Was willst du erreichen?')+`
    <div class="ob-cards">${[['cut','Abnehmen','Fett verlieren, Muskeln halten'],['maintain','Halten','Gewicht halten, fitter werden'],['bulk','Muskelaufbau','Masse und Kraft aufbauen']].map(([v,t,sub])=>`<button class="ob-card ${D.goal===v?'on':''}" data-act="ob-set" data-k="goal" data-v="${v}"><b>${t}</b><small>${sub}</small></button>`).join('')}</div>
    ${paces.length?`<div class="field" style="margin-top:14px"><label>Tempo</label><div class="ob-cards row3">${paces.map(([v,t,sub])=>`<button class="ob-card ${+D.pace===v?'on':''}" data-act="ob-set" data-k="pace" data-v="${v}"><b>${t}</b><small>${sub}</small></button>`).join('')}</div></div>
    ${num('ob-goalkg','Zielgewicht (optional)',D.goalKg,'kg','decimal')}`:''}`; }
  if(s===3){ okNext=!!D.days&&!!D.level;
    body=head('Training','Wie oft willst du trainieren und wie viel Erfahrung hast du?')+`
    <div class="field"><label>Trainingstage pro Woche</label><div class="ob-days">${[1,2,3,4,5,6,7].map(n=>`<button class="${+D.days===n?'on':''}" data-act="ob-set" data-k="days" data-v="${n}">${n}</button>`).join('')}</div></div>
    <div class="field" style="margin-top:12px"><label>Erfahrung</label><div class="ob-cards">${LV.map(([v,t,sub])=>`<button class="ob-card ${D.level===v?'on':''}" data-act="ob-set" data-k="level" data-v="${v}"><b>${t}</b><small>${sub}</small></button>`).join('')}</div></div>`; }
  if(s===4){ const P0={...DEF_PROFILE,...prof()}; const T=targets(P0);
    body=head('Alles bereit, '+esc((D.name||'').trim().split(' ')[0])+'','Das ist dein Startplan. Du kannst alles später unter Profil ändern.')+`
    <div class="ob-sum"><div><small>Kalorien pro Tag</small><b>${fmt(T.kcal)}</b></div><div><small>Protein</small><b>${T.protein} g</b></div><div><small>Training</small><b>${D.days}× / Woche</b></div><div><small>Stufe</small><b>${(LV.find(l=>l[0]===D.level)||[])[1]}</b></div></div>
    <p class="hint" style="margin-top:12px">${D.level==='low'?'Als Anfänger zeigt dir FORGE nach dem Start eine kurze Einführung und erklärt dir im ersten Training jeden Schritt.':D.level==='pro'?'Als Profi blendet FORGE Hinweise aus – du siehst nur deine Daten.':'FORGE zeigt dir Hinweise nur dort, wo sie wirklich helfen.'}</p>`; }
  return `<div class="wl-in ob">${body}<div class="ob-nav">${s?`<button class="btn ghost" data-act="ob-back">Zurück</button>`:`<button class="btn ghost" data-act="ob-cancel">Abbrechen</button>`}<button class="btn coral" data-act="${s===4?'ob-create':'ob-next'}" ${okNext?'':'disabled'}>${s===4?'Konto erstellen':'Weiter'}</button></div></div>`; }
function prof(){ const D=OB.d, days=+D.days||3; return {name:(D.name||'').trim(),sex:D.sex,age:+D.age,height:+D.height,weight:+D.weight,goal:D.goal,pace:D.goal==='maintain'?null:(D.pace!=null?+D.pace:null),goalKg:+D.goalKg||0,
  trainDays:days,level:D.level,activity:days<=2?1.375:days<=4?1.55:1.725,rest:D.level==='low'?120:90,setup:true}; }
function obDraw(focusId){ const w=shell(obHtml()); w.scrollTop=0; if(focusId){ const el=$('#'+focusId); if(el){ el.focus(); const v=el.value; try{ el.setSelectionRange(v.length,v.length); }catch(e){} } } }
function obRules(){ const D=OB.d, nOk=NAME_RE.test((D.name||'').trim()), lenOk=(D.pw||'').length>=PW_MIN, same=!!D.pw&&D.pw===D.pw2;
  const set=(sel,ok,txt)=>{ const r=$(sel); if(!r) return; r.classList.toggle('ok',ok); r.querySelector('span').innerHTML=ok?CK:''; if(txt!=null) r.lastChild.textContent=txt; };
  const rows=document.querySelectorAll('.ob-rule'); if(rows[0]){ rows[0].classList.toggle('ok',nOk); rows[0].querySelector('span').innerHTML=nOk?CK:''; }
  set('#r-len',lenOk,`Mindestens ${PW_MIN} Zeichen${D.pw?` · ${Math.min(D.pw.length,PW_MIN)}/${PW_MIN}`:''}`); set('#r-same',same);
  const nx=document.querySelector('#welcome [data-act=ob-next]'); if(nx) nx.disabled=!(nOk&&lenOk&&same); }
IN['ob-t']=el=>{ const k={'ob-name':'name','ob-pw':'pw','ob-pw2':'pw2'}[el.id]; OB.d[k]=el.value; obRules(); };
IN['ob-f']=el=>{ const k={'ob-age':'age','ob-height':'height','ob-weight':'weight','ob-goalkg':'goalKg'}[el.id]; OB.d[k]=el.value===''?null:+el.value;
  const nx=document.querySelector('#welcome [data-act=ob-next]'); if(nx&&OB.step===1){ const D=OB.d; nx.disabled=!(D.sex&&D.age&&D.height&&D.weight); } };
async function obCreate(btn){ const D=OB.d, n=D.name.trim(); btn.disabled=true; btn.textContent='Erstelle Konto …';
  try{ const d=await accDerive(n,D.pw); const txt=await kvGet(d.id);
    if(txt){ btn.disabled=false; btn.textContent='Konto erstellen'; toast('Dieses Konto gibt es schon – bitte einloggen'); return; }
    ACC={n,id:d.id,k:d.raw,last:0}; ACC_KEY=d.key; localStorage.setItem('forge.acct',JSON.stringify(ACC));
    S.profile={...DEF_PROFILE,...S.profile,...prof()}; if(typeof logWeight==='function') logWeight(+D.weight); touch('profile'); accNameFix(n);
    const ok=await accPush(); if(D.level==='low'){ try{ localStorage.removeItem('forge.tutDone'); localStorage.removeItem('forge.begHelp'); }catch(e){} } else { try{ localStorage.setItem('forge.begHelp','1'); }catch(e){} }
    if(D.level==='pro'){ try{ localStorage.setItem('forge.tutDone','1'); }catch(e){} }
    OB=null; closeWelcome(); closeSheet(); renderAll(); toast(ok?'Konto erstellt':'Konto erstellt · Sync folgt, sobald Verbindung da ist');
  }catch(e){ btn.disabled=false; btn.textContent='Konto erstellen'; toast('Konto konnte nicht erstellt werden – nochmal versuchen'); } }
Object.assign(A,{
 'acc-login':el=>doLogin(el),
 'acc-in':el=>doLogin(el),
 'onb-start':()=>{ const n=$('#acc-n'); OB={step:0,d:{name:n&&NAME_RE.test(n.value.trim())?n.value.trim():'',pw:'',pw2:'',sex:S.profile.sex||'m',age:null,height:null,weight:null,goal:'',pace:null,days:3,level:''}}; obDraw('ob-name'); },
 'ob-set':el=>{ const k=el.dataset.k; let v=el.dataset.v; if(k==='pace') v=+v; if(k==='days') v=+v; OB.d[k]=v; if(k==='goal'){ OB.d.pace=v==='cut'?-0.5:v==='bulk'?0.3:null; } obDraw(); },
 'ob-next':()=>{ if(OB.step===1){ const D=OB.d; const L=[[D.age,12,100],[D.height,120,230],[D.weight,30,300]]; if(L.some(([v,a,b])=>!(v>=a&&v<=b))){ toast('Bitte gültige Werte eintragen'); return; } } OB.step=Math.min(4,OB.step+1); obDraw(); },
 'ob-back':()=>{ OB.step=Math.max(0,OB.step-1); obDraw(); },
 'ob-cancel':()=>showWelcome(),
 'ob-create':el=>obCreate(el),
 'beg-ok':()=>{ try{ localStorage.setItem('forge.begHelp','1'); }catch(e){} const b=$('.beg-help'); if(b) b.remove(); }
});
// Bestehende Willkommensseite ersetzen, falls schon offen
if($('#welcome')) window.showWelcome();
})();
