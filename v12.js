/* v12: Training im Fokus (Design A), Satz-Art, Trainings-Extras mit Schaltern, Hell-Modus */
(function(){
const D={focus:true,ask:true,mode:'same',step:2.5,drop:20,rate:false,plates:false,warm:false,note:false,superset:false,smartRest:false,swipe:false,pr:false,voice:false,light:false};
const X=()=>{ const p=S.profile; p.x12={...D,...(p.x12||{})}; return p.x12; };
const r25=v=>Math.max(0,Math.round(v/2.5)*2.5);
const svg=(d,s=20,w=2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CHK='<path d="M5 12.5l4.5 4.5L19 7.5"/>';
let CI=0, LAST=null, LASTEX=null;

/* ---------- Hell-Modus ---------- */
function theme(){ document.documentElement.classList.toggle('v12-light',!!X().light); }

/* ---------- Werte & Satz-Art ---------- */
const isW=ex=>ex.t==='w'||ex.t==='bw';
const workIdx=(e,j)=>e.sets.slice(0,j).filter(s=>!s.w).length;
function inc(e){ const ex=EX[e.eid]; const pat=META[e.eid]&&META[e.eid][1]; return ex.t==='bw'?2.5:(typeof LOWER!=='undefined'&&LOWER.has(pat))?5:2.5; }
function sugKg(e){ const ex=EX[e.eid], sug=overload(e), prev=prevSets(e.eid);
  if(sug&&sug.kg!=null) return +sug.kg; if(prev&&prev[0]&&prev[0].kg!=null) return +prev[0].kg; return ex.t==='bw'?0:20; }
function modeKg(e,j){ const s=e.sets[j], ex=EX[e.eid]; if(!s) return 0;
  const first=e.sets.find(x=>!x.w), base0=first&&first.kg!=null&&first!==s?+first.kg:sugKg(e);
  if(s.w){ const wi=e.sets.slice(0,j+1).filter(x=>x.w).length; return r25(base0*(wi===1?.5:.75)); }
  const wj=workIdx(e,j); const m=(S.active&&S.active.mode)||X().mode; let v=base0;
  if(wj>0){ if(m==='up') v=base0+(+X().step||2.5)*wj; else if(m==='drop') v=r25(base0*Math.pow(1-(+X().drop||20)/100,wj)); }
  const pv=[...e.sets.slice(0,j)].reverse().find(x=>!x.w&&x.done); if(X().rate&&pv&&pv.rpe&&pv.rpe!=='ok'){ v+=pv.rpe==='easy'?inc(e):-inc(e); }
  return ex.t==='bw'?Math.max(0,v):r25(v); }
function repsVal(e,j){ const s=e.sets[j]; if(s.w) return s.wi===2?5:10; const sug=overload(e), prev=prevSets(e.eid), p=prev&&(prev[workIdx(e,j)]||prev[prev.length-1]);
  return (sug&&sug.reps)||(p&&p.reps)||10; }
function val(e,j,f){ const s=e.sets[j], ex=EX[e.eid]; if(s[f]!=null&&s[f]!=='') return +s[f];
  if(f==='kg') return modeKg(e,j); if(f==='reps') return s.w&&e.sets.slice(0,j+1).filter(x=>x.w).length===2?5:repsVal(e,j);
  const prev=prevSets(e.eid), p=prev&&(prev[j]||prev[prev.length-1]); if(f==='sec') return (p&&p.sec)||(e.target&&e.target.lo)||45; if(f==='min') return (p&&p.min)||(e.target&&e.target.lo)||20; return 0; }

/* Satz-Art auch in der Listen-Ansicht: leeres Gewicht wird beim Abhaken nach Satz-Art gefüllt */
const sd0=A['set-done'];
A['set-done']=el=>{ const i=+el.dataset.i, j=+el.dataset.j, a=S.active, e=a&&a.ex[i], s=e&&e.sets[j]; if(!s) return sd0(el);
  const ex=EX[e.eid], was=s.done; let best=0;
  if(!was&&isW(ex)){ if(s.kg==null||s.kg==='') s.kg=val(e,j,'kg'); if(s.reps==null||s.reps==='') s.reps=val(e,j,'reps');
    if(X().pr&&!s.w){ try{ best=Math.max(0,...sessionsOf(e.eid).map(x=>x.e1||0)); }catch(_){ best=0; } } }
  if(!was&&ex.t==='time'&&(s.sec==null||s.sec==='')) s.sec=val(e,j,'sec');
  if(!was&&ex.t==='cardio'&&(s.min==null||s.min==='')) s.min=val(e,j,'min');
  LASTEX=e; const r=sd0(el); LASTEX=null;
  if(!was&&s.done){ LAST={i,j}; if(X().pr&&!s.w&&best>0&&e1rm(+s.kg,+s.reps)>best+.01) celebrate(EX[e.eid].n,s); }
  return r; };

/* Pause je nach Übung */
const sr0=window.startRest;
window.startRest=function(sec){ if(sec==null&&X().smartRest&&LASTEX){ const pat=META[LASTEX.eid]&&META[LASTEX.eid][1]; sec=COMPOUND.has(pat)?150:75; } return sr0.call(this,sec); };

/* Rekord */
function celebrate(n,s){ try{ navigator.vibrate&&navigator.vibrate([30,40,30,40,90]); }catch(_){}
  const d=document.createElement('div'); d.className='v12-pr'; d.innerHTML=`<div><span>${svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/>',34)}</span><b>Neuer Rekord!</b><small>${esc(n)} · ${kgFmt(+s.kg)} kg × ${s.reps}</small></div>`;
  document.body.appendChild(d); setTimeout(()=>d.classList.add('out'),2200); setTimeout(()=>d.remove(),2700); }

/* ---------- Start: Satz-Art wählen ---------- */
const sw0=window.startWorkout;
window.startWorkout=function(){ const had=!!S.active; const r=sw0.apply(this,arguments); const a=S.active;
  if(!had&&a){ a.mode=X().mode; CI=0; if(X().ask&&a.ex.length&&!a.past) setTimeout(askMode,60); } return r; };
const MODES=[['same','Gleich','Jeder Satz mit demselben Gewicht','<path d="M4 9h16M4 15h16"/>'],['up','Steigend','Jeder Satz etwas schwerer','<path d="M4 18l6-6 4 4 6-8"/><path d="M15 8h5v5"/>'],['drop','Drop-Sätze','Nach jedem Satz leichter weiter','<path d="M4 6l6 6 4-4 6 8"/><path d="M15 16h5v-5"/>']];
function askMode(){ const m=(S.active&&S.active.mode)||X().mode, st=+X().step||2.5, dr=+X().drop||20;
  openSheet(`<div class="v12-ask"><h2>Wie trainierst du heute?</h2><p class="muted">Danach trägt die App die Gewichte für die nächsten Sätze selbst ein.</p>
  ${MODES.map(([k,l,s,ic])=>`<button class="v12-opt ${k===m?'on':''}" data-act="v12-mode" data-m="${k}"><span class="v12-oi">${svg(ic,22)}</span><span><b>${l}</b><small>${k==='up'?`+${kgFmt(st)} kg pro Satz`:k==='drop'?`−${dr} % pro Satz`:s}</small></span>${k===m?`<span class="v12-ok">${svg(CHK,18,2.6)}</span>`:''}</button>`).join('')}
  <p class="v12-sm">Vorauswahl und Schritte änderst du unter Einstellungen › Training.</p></div>`); }
A['v12-mode']=el=>{ if(S.active){ S.active.mode=el.dataset.m; touch('profile'); } closeSheet(); renderActive(); };

/* ---------- Fokus-Ansicht ---------- */
const useFocus=()=>X().focus&&S.active&&!S.active.past&&!S.active.v12list;
function partner(i){ const a=S.active; if(a.ex[i]&&a.ex[i].ss&&a.ex[i+1]) return i+1; if(i>0&&a.ex[i-1]&&a.ex[i-1].ss) return i-1; return -1; }
function curSet(e){ const j=e.sets.findIndex(s=>!s.done); return j; }
function fixCI(){ const a=S.active; if(CI>=a.ex.length) CI=Math.max(0,a.ex.length-1); }
function focusHtml(){ const a=S.active, x=X(); fixCI();
  const head=`<div class="v12-top"><span class="tag lime"><span class="pulse"></span>${esc(a.name)}</span><b class="num" id="wtimer">${mmss((Date.now()-a.start)/1000)}</b><span class="v12-tb"><button data-act="v12-list" aria-label="Als Liste anzeigen">${svg('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',18)}</button><button data-act="w-finish" class="v12-end">Beenden</button></span></div>`;
  if(!a.ex.length) return head+`<div class="card v12-empty"><b>Füge deine erste Übung hinzu</b><p class="muted">Danach trägst du hier Satz für Satz ein.</p><button class="btn lime" data-act="ex-pick">${I.plus} Übung wählen</button><button class="link red" data-act="w-cancel">Training verwerfen</button></div>`;
  const e=a.ex[CI], ex=EX[e.eid], j=curSet(e), all=e.sets.length, doneAll=a.ex.every(z=>z.sets.length&&z.sets.every(s=>s.done));
  const prog=`<div class="v12-prog">${a.ex.map((z,i)=>{ const d=z.sets.length&&z.sets.every(s=>s.done); return `<button data-act="v12-ex" data-i="${i}" aria-label="${esc(EX[z.eid].n)}" class="${i===CI?'cur':d?'done':''}"></button>`; }).join('')}</div>`;
  const nwork=e.sets.filter(s=>!s.w).length;
  const chips=`<div class="v12-chips">${e.sets.map((s,k)=>{ const lab=s.done?(isW(ex)?`${svg(CHK,14,2.8)} ${kgFmt(+s.kg||0)}×${s.reps}`:ex.t==='time'?`${svg(CHK,14,2.8)} ${s.sec}s`:`${svg(CHK,14,2.8)} ${s.min}′`):s.w?'Aufw.':'Satz '+(workIdx(e,k)+1);
    return `<button data-act="v12-set" data-j="${k}" class="${s.done?'done':k===j?'cur':''} ${s.w?'w':''}">${lab}</button>`; }).join('')}<button data-act="set-add" data-i="${CI}" class="add" aria-label="Satz hinzufügen">+</button></div>`;
  const pv=prevSets(e.eid), pp=pv&&j>=0&&(pv[workIdx(e,j)]||pv[pv.length-1]);
  const stepper=(f,lab,d)=>{ const v=val(e,j,f); return `<div class="v12-st"><button data-act="v12-step" data-f="${f}" data-d="-${d}" aria-label="${lab} weniger">−</button><div><b class="num">${f==='kg'?kgFmt(v):v}</b><small>${lab}</small></div><button data-act="v12-step" data-f="${f}" data-d="${d}" aria-label="${lab} mehr">+</button></div>`; };
  let card='';
  if(j<0){ const nxt=a.ex.findIndex((z,i)=>i!==CI&&z.sets.some(s=>!s.done));
    card=`<div class="card v12-card v12-fin">${svg(CHK,30,2.6)}<b>${esc(ex.n)} geschafft</b><small>${e.sets.filter(s=>s.done&&!s.w).length} Sätze</small></div>`;
    return head+prog+name(e,ex)+chips+card+rateHtml()+`<div class="v12-sp"></div>`+(nxt>=0?`<button class="v12-go" data-act="v12-ex" data-i="${nxt}">Nächste Übung: ${esc(EX[a.ex[nxt].eid].n)}</button>`:`<button class="v12-go" data-act="w-finish">${svg(CHK,22,2.6)} Training beenden</button>`)+foot(e); }
  const s=e.sets[j];
  const lastTxt=pp?`Letztes Mal ${prevLabel(ex,pp)}`:'Erstes Mal';
  let body='';
  if(isW(ex)) body=stepper('kg',ex.t==='bw'?'kg extra':'kg',ex.t==='bw'?2.5:inc(e))+'<div class="v12-hr"></div>'+stepper('reps','Wiederholungen',1);
  else if(ex.t==='time') body=stepper('sec','Sekunden',5); else body=stepper('min','Minuten',1);
  const tools=[];
  if(x.plates&&ex.t==='w'&&META[e.eid]&&META[e.eid][0].includes('lh')) tools.push(`<button data-act="v12-plates">${svg('<rect x="3" y="7" width="3" height="10" rx="1"/><rect x="18" y="7" width="3" height="10" rx="1"/><path d="M6 12h12"/>',16)} ${plateTxt(val(e,j,'kg'))}</button>`);
  if(x.voice&&SR) tools.push(`<button data-act="v12-voice" aria-label="Werte ansagen">${svg('<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',16)} Ansagen</button>`);
  if(x.warm&&ex.t==='w'&&!e.sets.some(z=>z.w||z.done)) tools.push(`<button data-act="v12-warm">${svg('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 3 2-.5-2-.5-4.5 0-7z"/>',16)} 2 Aufwärmsätze</button>`);
  card=`<div class="card v12-card"><div class="v12-ch"><b>${s.w?'Aufwärmsatz':`Satz ${workIdx(e,j)+1} von ${nwork}`}</b><small>${s.w?'zählt nicht für Rekorde':lastTxt}</small></div>${body}${tools.length?`<div class="v12-tools">${tools.join('')}</div>`:''}</div>`;
  return head+prog+name(e,ex)+chips+card+rateHtml()+`<div class="v12-sp"></div><button class="v12-go" data-act="v12-done">${svg(CHK,22,2.6)} ${s.w?'Aufwärmsatz geschafft':'Satz geschafft'}</button>`+foot(e);
}
function name(e,ex){ const a=S.active, x=X(), p=partner(CI);
  const note=x.note?`<input class="v12-note" data-eid="${e.eid}" placeholder="Notiz zur Maschine, z. B. Sitz 4" value="${esc((S.profile.exNotes||{})[e.eid]||'')}" aria-label="Notiz zur Maschine">`:'';
  const ss=x.superset&&a.ex.length>1?(p>=0?`<button class="v12-ss on" data-act="v12-ss">Supersatz mit ${esc(EX[a.ex[p].eid].n)} ×</button>`:CI<a.ex.length-1&&partner(CI+1)<0?`<button class="v12-ss" data-act="v12-ss">+ Supersatz mit ${esc(EX[a.ex[CI+1].eid].n)}</button>`:''):'';
  return `<div class="v12-name"><small>Übung ${CI+1} von ${a.ex.length}${e.target&&ex.t!=='cardio'?` · Ziel ${e.target.sets}×${e.target.lo}–${e.target.hi}`:''}</small><button data-act="ex-stats" data-id="${e.eid}"><h2>${esc(ex.n)}</h2></button>${note}${ss}</div>`; }
function rateHtml(){ if(!X().rate||!LAST) return ''; const a=S.active, e=a.ex[LAST.i], s=e&&e.sets[LAST.j]; if(!s||!s.done||s.w||s.rpe||!isW(EX[e.eid])) return '';
  return `<div class="v12-rate"><span>Wie war der Satz?</span>${[['easy','Leicht'],['ok','Okay'],['hard','Hart']].map(([k,l])=>`<button data-act="v12-rate" data-r="${k}">${l}</button>`).join('')}</div>`; }
function foot(e){ return `<div class="v12-foot"><button data-act="ex-pick">+ Übung</button><button data-act="ex-del" data-i="${CI}">Übung entfernen</button><button data-act="w-cancel" class="red">Verwerfen</button></div>`; }
function plateTxt(kg){ const bar=20; let side=Math.max(0,(kg-bar)/2); if(!side) return 'Nur Stange'; const out=[]; [25,20,15,10,5,2.5,1.25].forEach(p=>{ while(side>=p-1e-6){ out.push(p); side-=p; } }); return out.map(kgFmt).join(' + ')+' pro Seite'; }

const ra0=window.renderActive;
window.renderActive=function(){ if(!S.active||!useFocus()) return ra0.apply(this,arguments);
  const v=$('#v-gym'); if(!v) return; v.innerHTML=`<div class="v12">${focusHtml()}</div>`;
  try{ updateActive(); }catch(_){} startTicker(); };

const cur=()=>{ const a=S.active; fixCI(); const e=a.ex[CI]; return {a,e,j:e?curSet(e):-1}; };
A['v12-step']=el=>{ const {e,j}=cur(); if(!e||j<0) return; const f=el.dataset.f, s=e.sets[j]; let v=val(e,j,f)+ +el.dataset.d; v=Math.max(0,f==='kg'?Math.round(v*100)/100:Math.round(v)); s[f]=v; touch('profile'); renderActive(); try{ navigator.vibrate&&navigator.vibrate(6); }catch(_){} };
A['v12-done']=()=>{ const {a,e,j}=cur(); if(!e||j<0) return; const b=document.createElement('button'); b.dataset.i=CI; b.dataset.j=j; A['set-done'](b); if(!e.sets[j].done) return;
  const p=partner(CI); if(p>=0&&a.ex[p].sets.some(s=>!s.done)){ if(p>CI||e.sets.every(s=>s.done)||true){ const first=a.ex[CI].ss; if(first) try{ stopRest(); }catch(_){} CI=p; } }
  else if(e.sets.every(s=>s.done)){ const n=a.ex.findIndex((z,i)=>i>CI&&z.sets.some(s=>!s.done)); if(n>=0) CI=n; }
  renderActive(); };
A['v12-ex']=el=>{ CI=+el.dataset.i; renderActive(); window.scrollTo({top:0}); };
A['v12-set']=el=>{ const {e}=cur(); const k=+el.dataset.j, s=e.sets[k]; if(s.done){ const b=document.createElement('button'); b.dataset.i=CI; b.dataset.j=k; A['set-done'](b); }
  else { /* gewählten Satz nach vorne holen */ const j=curSet(e); if(j>=0&&k!==j){ const [m]=e.sets.splice(k,1); e.sets.splice(j,0,m); touch('profile'); } } renderActive(); };
A['v12-list']=()=>{ if(S.active){ S.active.v12list=1; touch('profile'); renderActive(); } };
A['v12-focus']=()=>{ if(S.active){ delete S.active.v12list; touch('profile'); renderActive(); } };
A['v12-rate']=el=>{ if(!LAST) return; const s=S.active.ex[LAST.i].sets[LAST.j]; s.rpe=el.dataset.r; touch('profile'); renderActive(); };
A['v12-plates']=()=>{ const {e,j}=cur(); openPlates(val(e,j,'kg')); };
A['v12-warm']=()=>{ const {e}=cur(); const fi=e.sets.findIndex(s=>!s.w); const base=fi>=0?modeKg(e,fi):sugKg(e);
  e.sets.unshift({kg:r25(base*.5),reps:10,sec:null,done:false,w:true},{kg:r25(base*.75),reps:5,sec:null,done:false,w:true}); touch('profile'); renderActive(); };
A['v12-ss']=()=>{ const a=S.active, p=partner(CI); if(p>=0){ const f=Math.min(CI,p); delete a.ex[f].ss; } else a.ex[CI].ss=true; touch('profile'); renderActive(); };
document.addEventListener('change',ev=>{ const t=ev.target; if(t&&t.classList&&t.classList.contains('v12-note')){ S.profile.exNotes={...(S.profile.exNotes||{}),[t.dataset.eid]:t.value.trim().slice(0,80)}; touch('profile'); } });

/* Listen-Ansicht: Knopf zurück zur Fokus-Ansicht */
const ra1=window.renderActive;
window.renderActive=function(){ const r=ra1.apply(this,arguments); if(S.active&&X().focus&&!S.active.past&&S.active.v12list){ const h=$('#v-gym .wk-head'); if(h&&!h.querySelector('.v12-back')){ const b=document.createElement('button'); b.className='v12-back'; b.dataset.act='v12-focus'; b.innerHTML=svg('<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 12h6"/>',16)+'Fokus-Ansicht'; h.appendChild(b); } } return r; };

/* Wischen zwischen Übungen */
let tx=0,ty=0,tt=0;
document.addEventListener('touchstart',ev=>{ if(!ev.target.closest||!ev.target.closest('.v12')) return; const t=ev.touches[0]; tx=t.clientX; ty=t.clientY; tt=Date.now(); },{passive:true});
document.addEventListener('touchend',ev=>{ if(!X().swipe||!tt||!S.active||!ev.target.closest||!ev.target.closest('.v12')) return; const t=ev.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty; tt=0;
  if(Math.abs(dx)>70&&Math.abs(dy)<45){ const n=CI+(dx<0?1:-1); if(n>=0&&n<S.active.ex.length){ CI=n; renderActive(); } } },{passive:true});

/* Sprache */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
A['v12-voice']=el=>{ if(!SR) return toast('Spracheingabe geht hier nicht'); const {e,j}=cur(); if(!e||j<0) return;
  const r=new SR(); r.lang='de-DE'; r.interimResults=false; r.maxAlternatives=1; el.classList.add('on'); toast('Sag z. B. „60 Kilo, 8 Wiederholungen“');
  r.onresult=ev=>{ const txt=ev.results[0][0].transcript.toLowerCase().replace(/(\d),(\d)/g,'$1.$2'); const n=(txt.match(/\d+(\.\d+)?/g)||[]).map(Number); const s=e.sets[j];
    if(isW(EX[e.eid])){ if(n.length>=2){ s.kg=n[0]; s.reps=Math.round(n[1]); } else if(n.length===1){ if(/kilo|kg/.test(txt)) s.kg=n[0]; else s.reps=Math.round(n[0]); } }
    else if(n.length){ s[EX[e.eid].t==='time'?'sec':'min']=Math.round(n[0]); }
    if(!n.length) toast('Nicht verstanden – nochmal versuchen'); touch('profile'); renderActive(); };
  r.onerror=()=>{ el.classList.remove('on'); toast('Spracheingabe nicht möglich'); }; r.onend=()=>el.classList.remove('on'); try{ r.start(); }catch(_){ el.classList.remove('on'); } };

/* ---------- Einstellungen › Training und › App ---------- */
const tg=(k,on)=>`<button class="sp-tog ${on?'on':''}" role="switch" aria-checked="${on}" data-act="v12-t" data-k="${k}"><i></i></button>`;
const it=(l,r,sub)=>`<div class="sp-item"><div class="sp-il"><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>${r}</div>`;
const seg=(k,opts,v)=>`<div class="v12-seg">${opts.map(([o,l])=>`<button class="${o===v?'on':''}" data-act="v12-seg" data-k="${k}" data-v="${o}">${l}</button>`).join('')}</div>`;
const stp=(k,v,d,u)=>`<span class="v12-num"><button data-act="v12-num" data-k="${k}" data-d="-${d}" aria-label="weniger">−</button><b class="num">${kgFmt(v)}${u}</b><button data-act="v12-num" data-k="${k}" data-d="${d}" aria-label="mehr">+</button></span>`;
function trainHtml(){ const x=X();
  return `<p class="sp-gl">Ansicht im Training</p><div class="sp-grp pad">${it('Fokus-Ansicht',tg('focus',x.focus),'Ein Satz groß in der Mitte statt Tabelle')}</div>
  <p class="sp-gl">Satz-Art</p><div class="sp-grp pad">${it('Beim Start fragen',tg('ask',x.ask),'Gleich, steigend oder Drop-Sätze')}
  <div class="sp-item v12-col"><div class="sp-il"><span>Vorauswahl</span></div>${seg('mode',[['same','Gleich'],['up','Steigend'],['drop','Drop']],x.mode)}</div>
  ${it('Steigend um',stp('step',+x.step,1.25,' kg'),'pro Satz')}${it('Drop um',stp('drop',+x.drop,5,' %'),'pro Satz leichter')}</div>
  <p class="sp-gl">Extras im Training</p><div class="sp-grp pad">
  ${it('Satz bewerten',tg('rate',x.rate),'Leicht / okay / hart – passt den nächsten Satz an')}
  ${it('Scheiben-Rechner',tg('plates',x.plates),'Zeigt die Scheiben pro Seite bei der Langhantel')}
  ${it('Aufwärmsätze vorschlagen',tg('warm',x.warm),'2 leichte Sätze vor dem ersten')}
  ${it('Notiz zur Maschine',tg('note',x.note),'Sitzhöhe, Griff usw. – steht beim nächsten Mal da')}
  ${it('Supersätze',tg('superset',x.superset),'Zwei Übungen abwechselnd')}
  ${it('Pause passend zur Übung',tg('smartRest',x.smartRest),'Grundübungen 2:30, Isolation 1:15')}
  ${it('Wischen zwischen Übungen',tg('swipe',x.swipe),'Nach links oder rechts wischen')}
  ${it('Rekord-Moment',tg('pr',x.pr),'Kurze Animation bei neuem Bestwert')}
  ${it('Werte ansagen',tg('voice',x.voice),SR?'„60 Kilo, 8 Wiederholungen“':'Geht auf diesem Gerät nicht')}</div>`; }
function appHtml(){ return `<p class="sp-gl">Aussehen</p><div class="sp-grp pad">${it('Heller Modus',tg('light',X().light),'Helles Design, z. B. draußen in der Sonne')}</div>`; }
function hook(){ const s=$('#setp'); if(!s) return; const h1=s.querySelector('.sp-pg .sp-top h1'), body=s.querySelector('.sp-pg .sp-body'); if(!h1||!body) return;
  const want=h1.textContent==='Training'?'t':h1.textContent==='App'?'a':''; if(!want) return;
  let box=body.querySelector('.v12-set'); if(box&&box.dataset.w===want) return; if(box) box.remove();
  box=document.createElement('div'); box.className='v12-set'; box.dataset.w=want; box.innerHTML=want==='t'?trainHtml():appHtml(); body.insertBefore(box,want==='t'?body.firstChild:body.firstChild); }
new MutationObserver(hook).observe(document.body,{childList:true,subtree:true});
function repaint(){ const b=document.querySelector('#setp .v12-set'); if(b) b.innerHTML=b.dataset.w==='t'?trainHtml():appHtml(); }
A['v12-t']=el=>{ const x=X(), k=el.dataset.k; x[k]=!x[k]; touch('profile'); repaint(); if(k==='light') theme(); };
A['v12-seg']=el=>{ X()[el.dataset.k]=el.dataset.v; touch('profile'); repaint(); };
A['v12-num']=el=>{ const x=X(), k=el.dataset.k; x[k]=Math.max(k==='drop'?5:1.25,Math.min(k==='drop'?50:20,(+x[k]||0)+ +el.dataset.d)); touch('profile'); repaint(); };

theme(); setTimeout(theme,800);
const ra2=window.renderAll; if(typeof ra2==='function') window.renderAll=function(){ theme(); return ra2.apply(this,arguments); };
})();
