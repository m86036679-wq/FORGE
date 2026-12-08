/* v2: Datentrennung pro Konto, Passwort-Auge, Zahlenrad, Scanner im Vollbild,
   Training nachtragen mit Datum, Zeitanzeige im Training, Einstellungen (Design 1) */
(function(){
const OWN='forge.owner', SEEN='forge.seen', DAY=864e5;
const WIPE=['forge.v1','forge.tutDone','forge.badges','forge.begHelp','forge.bk','forge.fz','forge.groq','forge.pushlast'];
const ls={ g:k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, s:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }, r:k=>{ try{ localStorage.removeItem(k); }catch(e){} } };
const svg=(d,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EYE='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', EYE_OFF='<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.1 6.2C3.6 7.9 2 12 2 12s3.6 7 10 7c1.8 0 3.3-.5 4.6-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/>';

/* ================= 12 · Daten pro Konto ================= */
function freshState(){ return {profile:{...DEF_PROFILE},custom:[],templates:[],active:null,days:{},meta:{},body:{w:[],m:[]},fav:[],meals:[],recipes:[],plan:null,avail:clone0(DEF_AVAIL),photos:{},cex:[],cali:{d:{}}}; }
function hasData(){ return Object.keys(S.days||{}).some(k=>{ const d=S.days[k]; return d&&((d.food||[]).length||(d.workouts||[]).length||d.water); })||(S.body.w||[]).length>0||(S.templates||[]).length>0||(S.custom||[]).length>0||!!S.active; }
function wipeLocal(){ try{ stopRest(); clearInterval(ticker); }catch(e){} WIPE.forEach(ls.r); S=freshState(); saveLocal(); AI_OK=PROXY_OK||!!SAMPLE; }
window.forgeWipeLocal=wipeLocal;
let KEEP_ANON=null; // Entscheidung, ob Daten ohne Konto übernommen werden
// Beim Anwenden von Kontodaten: fremde lokale Daten vorher entfernen
const apply0=window.accApply;
window.accApply=function(docs){ if(ACC){ const o=ls.g(OWN); if(o!==ACC.id){ if(o||KEEP_ANON!==true) wipeLocal(); ls.s(OWN,ACC.id); } KEEP_ANON=null; } const r=apply0.apply(this,arguments); syncTut(); return r; };
// Tutorial-Status gehört zum Konto (synchronisiertes Profil); das Gerät spiegelt ihn nur
function syncTut(){ if(S.profile&&S.profile.tutDone) ls.s('forge.tutDone','1'); else ls.r('forge.tutDone'); }
const te0=A['tut-end']; A['tut-end']=(...a)=>{ const r=te0(...a); if(!S.profile.tutDone){ S.profile.tutDone=1; touch('profile'); } return r; };
// Barcode-Bibliothek nur mit Prüfsumme laden (verändert = wird nicht ausgeführt)
window.loadZXing=function(){ if(window.ZXing) return Promise.resolve(); return new Promise((res,rej)=>{ const sc=document.createElement('script'); sc.src='https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js'; sc.integrity='sha384-BzBxP10ZE72aitqj5UMmUsbKFliP/DZqA8Wq+BNNhlIJDGoEd1tpkMYXOg9+n6sB'; sc.crossOrigin='anonymous'; sc.referrerPolicy='no-referrer'; sc.onload=res; sc.onerror=rej; document.head.appendChild(sc); }); };
const push0=window.accPush; window.accPush=async function(){ const r=await push0.apply(this,arguments); if(r&&ACC&&!ls.g(OWN)) ls.s(OWN,ACC.id); return r; };
// Migration bestehender Anmeldungen
if(ACC&&!ls.g(OWN)) ls.s(OWN,ACC.id);
if(ACC&&ls.g('forge.tutDone')==='1'&&!S.profile.tutDone){ S.profile.tutDone=1; saveLocal(); }

// Frage im Login-Bildschirm (liegt über allem)
function ask(title,text,yes,no){ return new Promise(res=>{ const host=$('#welcome')||document.body; const d=document.createElement('div'); d.className='v2-ask';
  d.innerHTML=`<div class="v2-ask-c" role="dialog" aria-modal="true"><h3>${title}</h3><p>${text}</p><button class="btn coral block" data-v="1">${yes}</button><button class="btn ghost block" data-v="0">${no}</button></div>`;
  d.addEventListener('click',e=>{ const b=e.target.closest('button[data-v]'); if(!b) return; e.stopPropagation(); d.remove(); res(b.dataset.v==='1'); }); host.appendChild(d); }); }
async function anonChoice(){ if(ls.g(OWN)||!hasData()){ KEEP_ANON=false; return; }
  KEEP_ANON=await ask('Daten übernehmen?','Auf diesem Gerät sind Einträge ohne Konto gespeichert. Sollen sie in dein Konto übernommen werden?','Übernehmen','Nicht übernehmen'); }
['acc-login','acc-in'].forEach(k=>{ const f=A[k]; if(f) A[k]=async el=>{ await anonChoice(); return f(el); }; });
const create0=A['ob-create'];
if(create0) A['ob-create']=async el=>{ const o=ls.g(OWN); if(o) wipeLocal(); else if(hasData()){ const keep=await ask('Daten übernehmen?','Du hast die App schon ohne Konto benutzt. Sollen diese Einträge in dein neues Konto?','Übernehmen','Leer starten'); if(!keep) wipeLocal(); }
  const r=await create0(el); if(ACC&&!$('#welcome')){ ls.s(OWN,ACC.id); S.profile.tutDone=0; saveLocal(); ls.r('forge.tutDone'); if(!$('#tut.on')) setTimeout(()=>{ if(!$('#tut.on')) A['pf-go']({dataset:{p:'tut'}}); },700); } return r; };

async function pushNow(){ for(let i=0;i<25&&accBusy;i++) await new Promise(r=>setTimeout(r,200)); clearTimeout(accT); return await accPush(); }
function doOut(msg){ ACC=null; ACC_KEY=null; ls.r('forge.acct'); ls.r('forge.skipLogin'); ls.r(OWN); wipeLocal(); const sy=$('#sync'); if(sy) sy.style.display='none'; closeSheet(); try{ renderAll(); }catch(e){} setTimeout(()=>{ showWelcome(); if(msg) toast(msg); },250); }
A['acc-out']=()=>confirmSheet('Abmelden?','Deine Daten werden vorher in deinem Konto gesichert und danach von diesem Gerät entfernt.','Abmelden',async()=>{ toast('Sichere Daten …');
  const ok=await pushNow(); if(ok) return doOut();
  confirmSheet('Nicht gesichert','Keine Verbindung. Änderungen seit der letzten Sicherung gehen beim Abmelden verloren.','Trotzdem abmelden',()=>doOut()); });

/* ================= 17 · Auto-Abmelden + Passwort ändern ================= */
(async function idle(){ const seen=+ls.g(SEEN)||0; ls.s(SEEN,String(Date.now()));
  if(ACC&&seen&&Date.now()-seen>30*DAY){ const last=Math.max(0,...Object.values(S.meta||{}));
    if(last>(ACC.last||0)&&!(await pushNow())) return; doOut('Aus Sicherheitsgründen abgemeldet (30 Tage nicht genutzt)'); } })();
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) ls.s(SEEN,String(Date.now())); });
function pwSheet(err){ openSheet(`<div class="sheet-h"><h2>Passwort ändern</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${I.x}</button></div>
  <div class="field"><label for="pw-old">Aktuelles Passwort</label><input class="inp" id="pw-old" type="password" autocomplete="current-password" maxlength="64"></div>
  <div class="field"><label for="pw-new">Neues Passwort (mind. 8 Zeichen)</label><input class="inp" id="pw-new" type="password" autocomplete="new-password" maxlength="64"></div>
  <div class="field"><label for="pw-new2">Neues Passwort wiederholen</label><input class="inp" id="pw-new2" type="password" autocomplete="new-password" maxlength="64"></div>
  ${err?`<p class="wl-err" role="alert">${err}</p>`:''}<button class="btn coral block" data-act="v2-pw-go">Passwort ändern</button>
  <p class="hint" style="margin-top:10px">Deine Daten werden mit dem neuen Passwort neu verschlüsselt. Das alte funktioniert danach nicht mehr.</p>`); }
A['v2-pw']=()=>pwSheet();
A['v2-pw-go']=async el=>{ const o=$('#pw-old').value, n=$('#pw-new').value, n2=$('#pw-new2').value;
  if(n.length<8) return pwSheet('Das neue Passwort braucht mindestens 8 Zeichen.'); if(n!==n2) return pwSheet('Die neuen Passwörter stimmen nicht überein.'); if(n===o) return pwSheet('Das neue Passwort ist dasselbe wie das alte.');
  el.disabled=true; el.textContent='Verschlüssele neu …';
  try{ const d0=await accDerive(ACC.n,o); if(d0.id!==ACC.id) return pwSheet('Das aktuelle Passwort stimmt nicht.');
    const d1=await accDerive(ACC.n,n); if(await kvGet(d1.id)) return pwSheet('Bitte ein anderes Passwort wählen.');
    const old={...ACC}, oldKey=ACC_KEY; ACC={...ACC,id:d1.id,k:d1.raw}; ACC_KEY=d1.key;
    const ok=await pushNow(); if(!ok){ ACC=old; ACC_KEY=oldKey; localStorage.setItem('forge.acct',JSON.stringify(ACC)); return pwSheet('Keine Verbindung – Passwort nicht geändert.'); }
    ls.s(OWN,ACC.id); try{ await kvPut(d0.id,'gelöscht'); }catch(e){}
    closeSheet(); toast('Passwort geändert');
  }catch(e){ pwSheet('Das hat nicht geklappt – versuch es nochmal.'); } };

/* ================= 10 · Passwort anzeigen ================= */
function eyeify(inp){ if(inp.dataset.eye) return; inp.dataset.eye='1'; const w=document.createElement('span'); w.className='pw-wrap'; inp.parentNode.insertBefore(w,inp); w.appendChild(inp);
  const b=document.createElement('button'); b.type='button'; b.className='pw-eye'; b.setAttribute('aria-label','Passwort anzeigen'); b.innerHTML=svg(EYE,20); w.appendChild(b);
  b.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); const show=inp.type==='password'; inp.type=show?'text':'password'; b.innerHTML=svg(show?EYE_OFF:EYE,20); b.setAttribute('aria-label',show?'Passwort verbergen':'Passwort anzeigen'); }); }

/* ================= 11 · Zahlenrad ================= */
const WH={ 'ob-age':['Alter',12,100,1,18,' Jahre'], 'p-age':['Alter',12,100,1,18,' Jahre'], 'ob-height':['Größe',120,230,1,175,' cm'], 'p-height':['Größe',120,230,1,175,' cm'],
  'ob-weight':['Gewicht',30,300,.1,75,' kg'], 'p-weight':['Gewicht',30,300,.1,75,' kg'], 'ob-goalkg':['Zielgewicht',30,300,.1,75,' kg'], 'p-goalkg':['Zielgewicht',30,300,.1,75,' kg'], 'fin-min':['Dauer insgesamt',5,300,5,60,' min'] };
const IH=40;
function col(vals,cur,cls){ return `<div class="wh-col ${cls||''}" tabindex="0">${'<i></i>'.repeat(2)}${vals.map(v=>`<span>${v}</span>`).join('')}${'<i></i>'.repeat(2)}</div>`; }
function openWheel(inp){ const c=WH[inp.id]; if(!c) return; const [t,min,max,step,def,unit]=c; let v=parseFloat(String(inp.value).replace(',','.')); if(!(v>=min&&v<=max)) v=def;
  const ints=[]; const st=step>=1?step:1; for(let x=min;x<=max;x+=st) ints.push(x); const dec=step<1;
  const ov=document.createElement('div'); ov.className='wh-ov'; ov.innerHTML=`<div class="wh" role="dialog" aria-modal="true" aria-label="${t}"><div class="wh-h"><button class="wh-x" data-w="x">Abbrechen</button><b>${t}</b><button class="wh-ok" data-w="ok">Fertig</button></div>
    <div class="wh-body"><div class="wh-band"></div>${col(ints)}${dec?`<em class="wh-sep">,</em>`+col([0,1,2,3,4,5,6,7,8,9],0,'dec'):''}<em class="wh-u">${unit.trim()}</em></div></div>`;
  (document.getElementById('screen')||document.body).appendChild(ov); const cs=ov.querySelectorAll('.wh-col');
  const i0=Math.max(0,Math.min(ints.length-1,Math.round(((dec?Math.floor(v):v)-min)/st))); cs[0].scrollTop=i0*IH; if(dec) cs[1].scrollTop=(Math.round((v-Math.floor(v))*10)%10)*IH;
  cs.forEach(cl=>{ let last=-1; const mark=()=>{ const i=Math.round(cl.scrollTop/IH); if(i!==last){ last=i; cl.querySelectorAll('span').forEach((s,k)=>s.classList.toggle('on',k===i)); try{ navigator.vibrate&&navigator.vibrate(4); }catch(e){} } }; cl.addEventListener('scroll',mark,{passive:true}); mark();
    cl.addEventListener('click',e=>{ const s=e.target.closest('span'); if(!s) return; const k=[...cl.querySelectorAll('span')].indexOf(s); cl.scrollTo({top:k*IH,behavior:'smooth'}); }); });
  requestAnimationFrame(()=>ov.classList.add('on'));
  const close=()=>{ ov.classList.remove('on'); setTimeout(()=>ov.remove(),260); };
  ov.addEventListener('click',e=>{ const b=e.target.closest('[data-w]'); if(e.target===ov) return close(); if(!b) return;
    if(b.dataset.w==='ok'){ const a=ints[Math.min(ints.length-1,Math.round(cs[0].scrollTop/IH))]; let nv=a; if(dec) nv=+(a+Math.min(9,Math.round(cs[1].scrollTop/IH))/10).toFixed(1);
      inp.value=String(nv); inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); }
    close(); }); }
function wheelify(inp){ if(inp.dataset.wheel||!WH[inp.id]) return; inp.dataset.wheel='1'; inp.readOnly=true; inp.setAttribute('inputmode','none'); inp.classList.add('wh-in');
  inp.addEventListener('click',e=>{ e.preventDefault(); inp.blur(); openWheel(inp); }); inp.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openWheel(inp); } }); }

function scan(root){ (root.querySelectorAll?root:document).querySelectorAll('input[type=password]:not([data-eye])').forEach(eyeify); Object.keys(WH).forEach(id=>{ const el=document.getElementById(id); if(el) wheelify(el); }); }
new MutationObserver(()=>scan(document)).observe(document.body,{childList:true,subtree:true}); scan(document);

/* ================= 20 · Barcode-Scanner im Vollbild ================= */
const TORCH='<path d="M8 2h8l-1.5 6h-5z"/><path d="M9.5 8h5v12a2.5 2.5 0 0 1-5 0z"/><path d="M12 12v3"/>';
const os0=window.openScanner, sh0=window.scanHit, ss0=window.scanStop;
window.openScanner=function(){ const p=os0.apply(this,arguments); const root=$('#sheet-root'); const sh=$('#sheet-root .sheet');
  if(root&&sh&&$('#scan-v')){ root.classList.add('scan-full'); const box=sh.querySelector('.scanbox');
    const tools=document.createElement('div'); tools.className='scan-tools'; tools.innerHTML=`<button class="scan-btn" id="scan-torch" hidden aria-label="Taschenlampe">${svg(TORCH,22)}</button>`; box.appendChild(tools);
    const man=document.createElement('button'); man.className='scan-man'; man.type='button'; man.textContent='Nummer eintippen'; sh.appendChild(man);
    man.addEventListener('click',()=>{ sh.classList.add('typing'); const i=$('#scan-code'); if(i) i.focus(); });
    const v=$('#scan-v'); const tryTorch=()=>{ const st=v&&v.srcObject; const tr=st&&st.getVideoTracks&&st.getVideoTracks()[0]; const cap=tr&&tr.getCapabilities&&tr.getCapabilities();
      const b=$('#scan-torch'); if(!b) return; if(cap&&cap.torch){ b.hidden=false; let on=false; b.onclick=()=>{ on=!on; tr.applyConstraints({advanced:[{torch:on}]}).catch(()=>{}); b.classList.toggle('on',on); }; } };
    if(v) v.addEventListener('playing',tryTorch,{once:true}); }
  return p; };
let HIT=false;
window.scanHit=function(code){ if(HIT||!SCAN) return; HIT=true; const f=$('.scanframe'); if(f) f.classList.add('hit'); try{ navigator.vibrate&&navigator.vibrate(40); }catch(e){} setTimeout(()=>{ HIT=false; sh0(code); },320); };
window.scanStop=function(){ const r=$('#sheet-root'); if(r) r.classList.remove('scan-full'); const sh=$('#sheet-root .sheet'); if(sh) sh.classList.remove('typing'); return ss0.apply(this,arguments); };
const cl0=window.closeSheet; window.closeSheet=function(){ const r=$('#sheet-root'); if(r) r.classList.remove('scan-full'); return cl0.apply(this,arguments); };

/* ================= 28 · Training nachtragen mit Datum ================= */
const WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
const dLabel=k=>{ const d=parseKey(k); return `${['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'][d.getDay()]}, ${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`; };
let PD=null;
function dayStrip(sel){ const out=[]; for(let i=0;i<14;i++){ const d=new Date(); d.setDate(d.getDate()-i); const k=dkey(d);
    out.push(`<button class="pd-day ${k===sel?'on':''}" data-act="v2-pd" data-k="${k}"><small>${i===0?'Heute':i===1?'Gestern':WD[d.getDay()]}</small><b>${d.getDate()}</b><small>${String(d.getMonth()+1).padStart(2,'0')}.</small></button>`); }
  return `<div class="pd-strip">${out.join('')}</div><label class="pd-other"><span>Älteres Datum wählen</span><input type="date" id="pd-date" max="${today()}" value="${sel&&!out.join('').includes(sel)?sel:''}"></label>`; }
function pastSheet(change){ const tpls=[...BASE_TPL,...S.templates];
  openSheet(`<div class="sheet-h"><h2>${change?'Tag ändern':'Training nachtragen'}</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${I.x}</button></div>
    <p class="v2-lbl">Wann hast du trainiert?</p>${dayStrip(PD)}<p class="pd-sel" id="pd-sel">${PD?dLabel(PD):'Noch kein Tag gewählt'}</p>
    ${change?`<button class="btn coral block" data-act="v2-pd-ok">Übernehmen</button>`:`<p class="v2-lbl">Was hast du gemacht?</p><div class="list" style="display:grid;gap:8px"><button class="btn ghost block" data-act="v2-past-go">Freies Training</button>${tpls.map(t=>`<button class="btn ghost block" data-act="v2-past-go" data-tpl="${t.id}">${esc(t.n)}</button>`).join('')}</div>`}`);
  const sc=$('.pd-strip .on'); if(sc) sc.scrollIntoView({inline:'center',block:'nearest'}); }
function setPD(k){ PD=k; document.querySelectorAll('.pd-day').forEach(b=>b.classList.toggle('on',b.dataset.k===k)); const s=$('#pd-sel'); if(s) s.textContent=dLabel(k); }
A['w-past']=()=>{ if(S.active){ toast('Beende zuerst das laufende Training'); return; } PD=null; pastSheet(false); };
A['v2-pd']=el=>{ const i=$('#pd-date'); if(i) i.value=''; setPD(el.dataset.k); };
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='pd-date'&&e.target.value&&e.target.value<=today()) setPD(e.target.value); });
A['v2-past-go']=el=>{ if(!PD){ toast('Wähle zuerst den Tag'); const s=$('.pd-strip'); if(s) bad(s); return; } A['w-past-go'](el); if(S.active&&S.active.past){ S.active.pastDate=PD; touch('profile'); renderGym(); } };
A['v2-past-date']=()=>{ PD=S.active&&S.active.pastDate||null; pastSheet(true); };
A['v2-pd-ok']=()=>{ if(!PD){ toast('Wähle einen Tag'); return; } if(S.active){ S.active.pastDate=PD; touch('profile'); } closeSheet(); renderGym(); };

/* ================= 29 · Zeitanzeige im Training ================= */
function doneSets(A0){ const L=[]; A0.ex.forEach((e,i)=>e.sets.forEach((s,j)=>{ if(s.done&&s.at) L.push({i,j,at:s.at}); })); return L.sort((a,b)=>a.at-b.at); }
function timing(A0){ const L=doneSets(A0), now=Date.now(); const setDur={}, exT={}; let prev=A0.start;
  L.forEach(x=>{ const d=Math.max(0,x.at-prev); setDur[x.i+'-'+x.j]=d; exT[x.i]=(exT[x.i]||0)+d; prev=x.at; });
  const last=L[L.length-1]; let cur=null; if(last){ cur={i:last.i,since:now-last.at}; }
  return {setDur,exT,cur,total:now-A0.start}; }
function restSum(A0){ return (A0.restMs||0)+(REST.end&&REST.st&&$('#restbar.on')?Math.max(0,Date.now()-REST.st):0); }
function curText(){ const A0=S.active; if(!A0||A0.past) return ''; const t=timing(A0); if(!t.cur) return A0.ex.length?`${esc(EX[A0.ex[0].eid].n)} · los geht’s`:'Füge eine Übung hinzu';
  return `${esc(EX[A0.ex[t.cur.i].eid].n)} · ${mmss((t.exT[t.cur.i]+t.cur.since)/1000)}`; }
const ra0=window.renderActive;
window.renderActive=function(){ const out=ra0.apply(this,arguments); const A0=S.active; const v=$('#v-gym'); if(!A0||!v) return out;
  v.classList.toggle('wk-past',!!A0.past); const st=v.querySelector('.wk-stats');
  if(A0.past){ if(st) st.outerHTML=`<button class="pd-chip" data-act="v2-past-date"><small>Tag</small><b>${A0.pastDate?dLabel(A0.pastDate):'Tag wählen'}</b><span>Ändern</span></button>
      <p class="hint" style="margin:8px 2px 0">Trag einfach ein, was du gemacht hast: Gewicht und Wiederholungen. Häkchen und Pausen brauchst du nicht. Die Dauer gibst du am Ende an.</p>`;
    const fin=v.querySelector('.wk-dock [data-act=w-finish]'); if(fin) fin.textContent='Fertig';
    const tag=v.querySelector('.wk-head .tag'); if(tag) tag.textContent='Wird nachgetragen'; }
  else if(st){ st.outerHTML=`<div class="wt"><div class="wt-big num" id="wtimer">${mmss((Date.now()-A0.start)/1000)}</div><div class="wt-cur" id="v2-cur">${curText()}</div>
      <div class="wt-row"><span><b class="num" id="wkcal">0</b> kcal</span><span><b class="num" id="wvol">0</b> kg Vol.</span><span><b class="num" id="wsets">0</b> Sätze</span></div></div>`;
    const t=timing(A0); v.querySelectorAll('.card.exc').forEach((c,i)=>c.querySelectorAll('tbody tr').forEach((tr,j)=>{ const d=t.setDur[i+'-'+j]; if(d!=null){ const td=tr.querySelector('td'); if(td) td.insertAdjacentHTML('beforeend',`<small class="st-at">${mmss(d/1000)}</small>`); } })); }
  try{ updateActive(); }catch(e){}
  return out; };
const tk0=window.startTicker;
window.startTicker=function(){ const r=tk0.apply(this,arguments); clearInterval(window.__v2t); window.__v2t=setInterval(()=>{ const el=$('#v2-cur'); if(el&&S.active) el.innerHTML=curText(); },1000); return r; };
const sd0=A['set-done'];
A['set-done']=el=>{ const i=+el.dataset.i, j=+el.dataset.j, s=S.active&&S.active.ex[i]&&S.active.ex[i].sets[j]; const was=s&&s.done; const r=sd0(el);
  if(s&&S.active){ if(s.done&&!was){ s.at=Date.now(); touch('profile'); renderActive(); } else if(!s.done&&was){ delete s.at; touch('profile'); renderActive(); } } return r; };
const sr0=window.startRest, so0=window.stopRest;
window.startRest=function(){ if(S.active&&S.active.past) return; if($('#restbar.on')) window.stopRest(); REST.st=Date.now(); const r=sr0.apply(this,arguments); ringTick(); return r; };
window.stopRest=function(){ if(REST.st&&S.active){ S.active.restMs=(S.active.restMs||0)+Math.min(Date.now(),REST.end||Date.now())-REST.st; } REST.st=0; return so0.apply(this,arguments); };
// Pause als Ring
const rb=$('#restbar'); if(rb&&!rb.querySelector('.rring')){ const r=document.createElement('div'); r.className='rring'; r.innerHTML=`<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" id="rr-fg"/></svg>`; rb.insertBefore(r,rb.firstChild);
  const sk=rb.querySelector('[data-act=rest-skip]'); if(sk) sk.textContent='Überspringen'; }
function ringTick(){ const fg=$('#rr-fg'); if(!fg) return; const left=Math.max(0,(REST.end-Date.now())/1000); const C=2*Math.PI*19; fg.style.strokeDasharray=C; fg.style.strokeDashoffset=C*(1-(REST.total?left/REST.total:0)); }
const tr0=window.tickRest; window.tickRest=function(){ const r=tr0.apply(this,arguments); ringTick(); return r; };
// Abschluss: Übersicht bzw. Nachtragen
const wf0=A['w-finish'];
A['w-finish']=(...a)=>{ const A0=S.active; if(!A0) return wf0(...a); if(!A0.past) stopRestKeep(A0); const r=wf0(...a); const ok=$('#fin-ok'); if(!ok) return r;
  const sh=ok.closest('.sheet');
  if(A0.past){ const h=sh.querySelector('.sheet-h h2'); if(h) h.textContent='Training nachtragen'; const fd=$('#fin-date'); if(fd){ fd.value=A0.pastDate||fd.value; const lab=fd.closest('label'); if(lab) lab.style.display='none'; }
    const s3=sh.querySelector('.stats3 .stat'); if(s3) s3.remove(); const fm=$('#fin-min'); if(fm){ const lab=fm.closest('label'); if(lab){ lab.querySelector('small').textContent='Wie lange hat es insgesamt gedauert?'; lab.parentElement.style.gridTemplateColumns='1fr'; } }
    sh.querySelector('.stats3')?.insertAdjacentHTML('beforebegin',`<p class="pd-sel" style="margin:0 0 12px">${A0.pastDate?dLabel(A0.pastDate):''}</p>`); }
  else { const t=timing(A0), tot=t.total, rest=Math.min(tot,A0.restMs||0), work=Math.max(0,tot-rest); const ex=Object.keys(t.exT).map(i=>({n:EX[A0.ex[i].eid].n,ms:t.exT[i]})).sort((a,b)=>b.ms-a.ms); const mx=Math.max(1,...ex.map(e=>e.ms));
    sh.querySelector('.stats3')?.insertAdjacentHTML('afterend',`<div class="wt-sum"><div class="wt-sum3"><div><b class="num">${mmss(tot/1000)}</b><small>Gesamt</small></div><div><b class="num">${mmss(work/1000)}</b><small>Training</small></div><div><b class="num">${mmss(rest/1000)}</b><small>Pause</small></div></div>
      ${ex.length?`<div class="wt-bars">${ex.map(e=>`<div class="wt-bar"><span>${esc(e.n)}</span><i><em style="width:${Math.max(4,e.ms/mx*100)}%"></em></i><b class="num">${mmss(e.ms/1000)}</b></div>`).join('')}</div>`:''}</div>`); }
  return r; };
function stopRestKeep(A0){ if(REST.st){ A0.restMs=(A0.restMs||0)+Math.max(0,Math.min(Date.now(),REST.end)-REST.st); REST.st=Date.now(); } }

/* ================= Einstellungen: Design 1 ================= */
const GL=['Profil','App','Mehr'];
const pm0=window.pfMainHtml;
window.pfMainHtml=function(){ let n=0; return pm0.apply(this,arguments).replace(/<div class="pf-grp">/g,()=>`<p class="pf-gl">${GL[n++]||''}</p><div class="pf-grp">`); };
const pp0=window.pfPageHtml;
window.pfPageHtml=function(k){ let h=pp0.apply(this,arguments); if(k==='konto'&&ACC) h=h.replace('<button class="pf-out"',`<div class="pf-grp"><button class="pf-row" data-act="v2-pw"><span class="pf-l">Passwort ändern</span><i class="pf-ch">${I.chevR}</i></button></div><button class="pf-out"`); return h; };
})();
