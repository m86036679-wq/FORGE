/* v16: Speichern absichern – Safari-Hinweis, Speicher-Warnung, Tag-Hinweis, Nachfrage nach Scan */
(function(){
const st=document.createElement('style'); st.textContent=
'.v16-bn{margin:0 0 14px;padding:12px 14px;border-radius:16px;font-size:13.5px;line-height:1.45;display:flex;gap:10px;align-items:flex-start;background:rgba(255,107,89,.12);color:var(--tx);border:1px solid rgba(255,107,89,.35)}'+
'.v16-bn b{display:block;font-size:14.5px;margin-bottom:2px}.v16-bn.err{background:rgba(229,72,77,.16);border-color:rgba(229,72,77,.6)}.v16-bn button{margin-left:auto;flex:none;width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,.08);color:var(--tx);font-size:16px}'+
'.v16-cf h2{margin:0 0 6px;font-size:20px}.v16-cf p{margin:0 0 14px;font-size:14px;color:var(--tx3)}.v16-cf button{display:block;width:100%;height:52px;border-radius:16px;font-size:16px;font-weight:700;margin-top:10px}'+
'.v16-y{background:#FF6B59;color:#14213D}.v16-n{background:rgba(255,255,255,.08);color:var(--tx)}';
document.head.appendChild(st);
const LS=(()=>{ try{ return localStorage; }catch(_){ return null; } })();
const flag=(k,v)=>{ try{ if(v===undefined) return LS&&LS.getItem(k); LS.setItem(k,v); }catch(_){ return null; } };
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const mobile=()=>/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&!document.documentElement.classList.contains('desk'));

/* 2) Kann überhaupt gespeichert werden? */
let STORE_OK=true;
function probe(){ try{ LS.setItem('forge.probe',String(Date.now())); LS.removeItem('forge.probe'); STORE_OK=true; }catch(_){ STORE_OK=false; } return STORE_OK; }
probe();
try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{}); }catch(_){}
const sl0=window.saveLocal; let warned=false;
window.saveLocal=function(){ const r=sl0.apply(this,arguments); try{ const v=LS&&LS.getItem(LS_KEY); if(!v) throw 0; STORE_OK=true; }catch(_){ STORE_OK=false; if(!warned){ warned=true; toast('Achtung: Speichern klappt hier nicht – Daten könnten verloren gehen'); } banner(); } return r; };

/* 1)+2) Hinweis oben auf der Startseite */
function banner(){ const app=$('#app main'); if(!app) return; let b=document.getElementById('v16-bn');
  let html='';
  if(!STORE_OK) html=`<div class="v16-bn err" id="v16-bn"><div><b>Speichern ist hier nicht möglich</b>Vermutlich privates Surfen oder voller Speicher. Einträge gehen beim Schließen verloren. Öffne FORGE normal in Safari oder über die App am Homescreen.</div></div>`;
  else if(!standalone()&&mobile()&&!flag('forge.v16safari')) html=`<div class="v16-bn" id="v16-bn"><div><b>Du nutzt FORGE im Browser</b>Hier gespeicherte Daten sind getrennt von der App am Homescreen. Am besten immer nur eins nutzen – oder dich unter Profil › Konto anmelden, dann ist überall alles gleich. Zur App: Teilen › „Zum Home-Bildschirm“.</div><button data-act="v16-x" aria-label="Hinweis schließen">×</button></div>`;
  if(!html){ if(b) b.remove(); return; }
  if(b){ b.outerHTML=html; } else app.insertAdjacentHTML('beforebegin',html); }
A['v16-x']=()=>{ flag('forge.v16safari','1'); const b=document.getElementById('v16-bn'); if(b) b.remove(); };
setTimeout(banner,600);

/* 3) Gespeichert, aber nicht für heute? Sag es deutlich */
const dayTxt=k=>{ try{ const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}); }catch(_){ return k; } };
let PENDING=0, ADDING=false, PREV=null;
const add0=A['fs-add'];
A['fs-add']=el=>{ const day=typeof FOOD_DAY!=='undefined'?FOOD_DAY:today(), edit=FS&&FS.editId, rc=FS&&FS.rc, before=(getDay(day).food||[]).length;
  ADDING=true; let r; try{ r=add0(el); } finally{ ADDING=false; }
  const after=(getDay(day).food||[]).length; if(after>before||edit) PENDING=0;
  if(!rc&&!edit&&after>before&&day!==today()) setTimeout(()=>toast(`Achtung: Das landet am ${dayTxt(day)}, nicht heute`),30);
  if(!STORE_OK) setTimeout(()=>toast('Achtung: Speichern klappt hier nicht'),40);
  return r; };
['v3-bk-put','fs-back'].forEach(k=>{ const f=A[k]; if(typeof f==='function') A[k]=el=>{ if(k==='v3-bk-put') PENDING=0; return f(el); }; });

/* 4) Nach dem Scannen weggewischt, ohne einzutragen? Kurz nachfragen */
const sh0=window.scanHit; window.scanHit=function(){ PENDING=Date.now(); PREV=FS&&FS.sel; return sh0.apply(this,arguments); };
const cs0=window.closeSheet;
window.closeSheet=function(){ const f=FS&&FS.sel, pend=PENDING&&Date.now()-PENDING<15*60e3&&!ADDING&&f&&f!==PREV&&!FS.editId&&!FS.rc;
  const snap=pend?{f:{...f},g:+FS.g||100,meal:FS.meal,day:typeof FOOD_DAY!=='undefined'?FOOD_DAY:today()}:null;
  PENDING=0; const r=cs0.apply(this,arguments);
  if(snap&&f.n){ window.__v16=snap; setTimeout(()=>{ const ml={b:'Frühstück',l:'Mittagessen',d:'Abendessen',s:'Snacks'}[snap.meal]||'Essen';
    openSheet(`<div class="v16-cf"><h2>${esc(snap.f.n)} eintragen?</h2><p>Du hast das Produkt gescannt, aber noch nicht gespeichert.</p><button class="v16-y" data-act="v16-save">Ja, ${fmt(snap.g)} g zu ${ml}</button><button class="v16-n" data-act="v16-no">Nein, verwerfen</button></div>`); },380); }
  return r; };
A['v16-no']=()=>{ window.__v16=null; closeSheet(); };
A['v16-save']=()=>{ const s=window.__v16; window.__v16=null; if(!s) return closeSheet(); const f=s.f, d=ensureDay(s.day);
  d.food.push({id:rid(),n:f.n,g:s.g,k:f.k,p:f.p,c:f.c,f:f.f,z:zOf(f),meal:s.meal}); touch('d'+s.day); closeSheet(); try{ renderFood(); renderHome(); }catch(_){}
  toast(`${f.n} · ${fmt(f.k*s.g/100)} kcal`+(s.day!==today()?` · ${dayTxt(s.day)}`:'')); };
})();
