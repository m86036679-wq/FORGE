/* v10: ruhigere Seitenwechsel + frei konfigurierbare Startseite */
(function(){
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Seitenwechsel: erst sanft ausblenden, dann weich einblenden ---------- */
const go0=window.go; let busy=0, ready=0; setTimeout(()=>ready=1,1500);
window.go=function(v){ if(!ready||typeof VIEW!=='undefined'&&v===VIEW||RM()) return go0.apply(this,arguments);
  const m=document.querySelector('#app main'); if(!m) return go0.apply(this,arguments);
  const me=++busy; m.classList.add('v10-out');
  setTimeout(()=>{ if(me!==busy) return; go0(v); m.classList.remove('v10-out'); },170); };

/* ---------- Startseite: Bausteine ---------- */
const svg=(d,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const B={
  goal:{l:'Ziel & Gewicht',sel:'.g-card',ic:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>'},
  hero:{l:'Kalorien übrig',sel:'.hero',ic:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 3 2-.5-2-.5-4.5 0-7z"/>'},
  train:{l:'Training heute',sel:'.h-train',home:'train',ic:'<rect x="3.5" y="7" width="3.5" height="10" rx="1.2"/><rect x="17" y="7" width="3.5" height="10" rx="1.2"/><path d="M7 12h10"/>'},
  week:{l:'Diese Woche',sel:'.h-week',home:'week',ic:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>'},
  streak:{l:'Serien & Abzeichen',sel:'.fx-streak',ic:'<path d="M8.5 3h7l-2 6.5h-3z"/><circle cx="12" cy="14.5" r="5"/>'},
  donut:{l:'Makro-Verteilung',sel:'.card.donut',home:'donut',ic:'<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 5"/>'},
  links:{l:'Tagesfazit & Statistik',sel:'.h-links',home:'links',ic:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'},
  weight:{l:'Körpergewicht',sel:'.bodycard',home:'weight',ic:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9a4 4 0 0 1 6 0l-2 3"/>'},
  protein:{l:'Protein heute',half:1,ic:'<path d="M7 17c-2-2-2-6 1-9s7-3 9-1-1 4-3 5-3 3-3 5-2 2-4 0z"/>'},
  water:{l:'Wasser heute',half:1,ic:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'},
  last:{l:'Letztes Training',half:1,ic:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'},
  avg:{l:'Ø Kalorien 7 Tage',half:1,ic:'<path d="M4 17l5-5 4 3 7-8"/>'}
};
const DEF=['goal','hero','train','week','streak','donut','links','weight','protein','water','last','avg'];
const DEF_OFF=['protein','water','last','avg'];
function cfg(){ const p=S.profile; let L=Array.isArray(p.homeL)?p.homeL.filter(k=>B[k]):[]; DEF.forEach(k=>{ if(!L.includes(k)) L.push(k); });
  let off=Array.isArray(p.homeOff)?p.homeOff.filter(k=>B[k]):null;
  if(!off){ const h=p.home||{}; off=DEF_OFF.concat(Object.keys(B).filter(k=>B[k].home&&h[B[k].home]===false)); }
  return {L,off}; }
function save(L,off){ const p=S.profile; p.homeL=L; p.homeOff=off; p.home={...(p.home||{})};
  Object.keys(B).forEach(k=>{ if(B[k].home) p.home[B[k].home]=!off.includes(k); }); touch('profile'); }

function half(k){ const T=targets(), d=getDay(today());
  const tile=(ic,lab,big,sub,pct,extra='')=>`<div class="card v10-t" data-v10="${k}"><div class="v10-th"><span class="v10-ic">${svg(ic,15)}</span><span class="lab">${lab}</span>${extra}</div><b class="v10-big num">${big}</b><small class="v10-sub">${sub}</small>${pct!=null?`<span class="tbar"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></span>`:''}</div>`;
  if(k==='protein'){ const P=sum(d.food,entryP); return tile(B.protein.ic,'Protein',fmt(P)+'<small> g</small>','von '+fmt(T.protein)+' g',P/T.protein*100); }
  if(k==='water'){ const g=+S.profile.waterGoal||2500, w=d.water||0; return tile(B.water.ic,'Wasser',fmt(w)+'<small> ml</small>','von '+fmt(g)+' ml',w/g*100,`<button class="v10-add" data-act="v10-water" aria-label="250 ml Wasser hinzufügen">${svg('<path d="M12 5v14M5 12h14"/>',16)}</button>`); }
  if(k==='last'){ const w=allWorkouts()[0]; if(!w) return tile(B.last.ic,'Letztes Training','–','Noch kein Training',null);
    const days=Math.round((new Date(dkey(new Date()))-new Date(dkey(new Date(w.start||Date.now()))))/864e5);
    return tile(B.last.ic,'Letztes Training',esc(w.name||'Training'),(days<=0?'heute':days===1?'gestern':'vor '+days+' Tagen')+(w.dur?' · '+Math.round(w.dur/60)+' min':''),null); }
  if(k==='avg'){ const now=new Date(), v=[...Array(7)].map((_,i)=>sum(getDay(dkey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-i))).food,entryK)).filter(x=>x>0);
    const a=v.length?sum(v,x=>x)/v.length:0; return tile(B.avg.ic,'Ø Kalorien',a?fmt(a):'–',a?'Ziel '+fmt(T.kcal)+' · '+v.length+' Tage':'Noch keine Einträge',a?a/T.kcal*100:null); }
  return ''; }
A['v10-water']=()=>{ const k=today(), d=ensureDay(k); d.water=(d.water||0)+250; touch('d'+k); renderAll(); toast('+250 ml Wasser'); };

const rh0=window.renderHome;
window.renderHome=function(){ const out=rh0.apply(this,arguments); try{ arrange(); }catch(e){ console.error(e); } return out; };
function arrange(){ const h=$('#v-home'); if(!h) return; const {L,off}=cfg(); const els={};
  Object.keys(B).forEach(k=>{ if(B[k].sel){ const e=h.querySelector(':scope > '+B[k].sel); if(e){ els[k]=e; e.remove(); } } });
  h.querySelectorAll(':scope > .v10-row,:scope > .v10-t,:scope > .v10-cfg').forEach(e=>e.remove());
  const frag=document.createDocumentFragment(); let row=null;
  L.forEach(k=>{ if(off.includes(k)) return; let e=els[k];
    if(!e&&B[k].half){ const t=document.createElement('div'); t.innerHTML=half(k); e=t.firstElementChild; }
    if(!e) return;
    if(B[k].half){ if(row&&row.children.length<2){ row.appendChild(e); return; } row=document.createElement('div'); row.className='v10-row'; row.appendChild(e); frag.appendChild(row); return; }
    row=null; frag.appendChild(e); });
  frag.querySelectorAll&&[...frag.children].forEach(r=>{ if(r.classList.contains('v10-row')&&r.children.length===1) r.classList.add('one'); });
  const btn=document.createElement('button'); btn.className='v10-cfg'; btn.dataset.act='v10-edit'; btn.innerHTML=svg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',16)+'Startseite anpassen';
  frag.appendChild(btn); h.appendChild(frag); }
A['v10-edit']=()=>openProfile('home');

/* ---------- Editor in Einstellungen › Startseite ---------- */
const grip=svg('<circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/>',18);
function edHtml(){ const {L,off}=cfg();
  return `<div class="v10-ed"><p class="sp-gl">Reihenfolge & Anzeige</p><div class="sp-grp v10-list">${L.map(k=>`<div class="v10-r${off.includes(k)?' off':''}" data-k="${k}"><span class="v10-g" aria-label="Verschieben">${grip}</span><span class="sp-ic">${svg(B[k].ic,16)}</span><span class="v10-l">${B[k].l}${B[k].half?'<small>Kleine Kachel</small>':''}</span><button class="sp-tog ${off.includes(k)?'':'on'}" role="switch" aria-checked="${!off.includes(k)}" data-act="v10-tg" data-k="${k}"><i></i></button></div>`).join('')}</div>
  <p class="sp-hint">Punkte links gedrückt halten und an den Platz ziehen. Zwei kleine Kacheln hintereinander stehen nebeneinander.</p>
  <p class="sp-gl">Sonstiges</p><div class="sp-grp pad"><div class="sp-item" style="border:0"><div class="sp-il"><span>Hinweis „Über dich“</span></div><button class="sp-tog ${S.profile.moreHide?'':'on'}" role="switch" data-act="v10-more"><i></i></button></div></div>
  <button class="sp-act" data-act="v10-reset">Standard wiederherstellen</button></div>`; }
function paint(){ const b=document.querySelector('#setp .v10-host'); if(b){ const y=$('#setp').scrollTop; b.innerHTML=edHtml(); $('#setp').scrollTop=y; } }
function hook(){ const s=$('#setp'); if(!s) return;
  s.querySelectorAll('[data-act="v3-set-go"][data-p="home"] .sp-v').forEach(v=>{ const {off}=cfg(); const t=(DEF.length-off.length)+' von '+DEF.length; if(v.textContent!==t) v.textContent=t; });
  const h1=s.querySelector('.sp-pg .sp-top h1'); const body=s.querySelector('.sp-pg .sp-body');
  if(h1&&body&&h1.textContent==='Startseite'&&!body.classList.contains('v10-host')){ body.classList.add('v10-host'); body.innerHTML=edHtml(); } }
new MutationObserver(hook).observe(document.body,{childList:true,subtree:true});
const upd=(L,off)=>{ save(L,off); paint(); try{ renderHome(); }catch(e){} };
A['v10-tg']=el=>{ const {L,off}=cfg(), k=el.dataset.k; upd(L,off.includes(k)?off.filter(x=>x!==k):off.concat(k)); };
A['v10-mv']=el=>{ const {L,off}=cfg(), k=el.dataset.k, i=L.indexOf(k), j=i+ +el.dataset.d; if(j<0||j>=L.length) return; L.splice(i,1); L.splice(j,0,k); upd(L,off); };
A['v10-more']=()=>{ S.profile.moreHide=S.profile.moreHide?0:1; touch('profile'); paint(); try{ renderHome(); }catch(e){} };
A['v10-reset']=()=>{ upd(DEF.slice(),DEF_OFF.slice()); toast('Startseite zurückgesetzt'); };

/* Ziehen am Griff */
let D=null;
document.addEventListener('pointerdown',e=>{ const g=e.target.closest&&e.target.closest('.v10-g'); if(!g) return; const r=g.closest('.v10-r'), list=r&&r.parentElement; if(!list) return;
  e.preventDefault(); const rect=r.getBoundingClientRect(); D={r,list,y0:e.clientY,top:rect.top,h:rect.height,id:e.pointerId}; r.classList.add('drag'); try{ g.setPointerCapture(e.pointerId); }catch(_){}
  if(navigator.vibrate) try{ navigator.vibrate(8); }catch(_){} },{passive:false});
document.addEventListener('pointermove',e=>{ if(!D||e.pointerId!==D.id) return; e.preventDefault(); const dy=e.clientY-D.y0; D.r.style.transform=`translateY(${dy}px)`;
  const mid=D.top+dy+D.h/2; const rows=[...D.list.children].filter(x=>x!==D.r);
  let before=null; for(const x of rows){ const b=x.getBoundingClientRect(); if(mid<b.top+b.height/2){ before=x; break; } }
  const cur=D.r.nextElementSibling===before||(!before&&!D.r.nextElementSibling); if(!cur){ const t0=D.r.getBoundingClientRect().top; D.list.insertBefore(D.r,before); const t1=D.r.getBoundingClientRect().top; D.y0+=t1-t0; D.top+=t1-t0; D.r.style.transform=`translateY(${e.clientY-D.y0}px)`; } },{passive:false});
const end=e=>{ if(!D||e.pointerId!==D.id) return; const {r,list}=D; D=null; r.classList.remove('drag'); r.style.transform='';
  const L=[...list.children].map(x=>x.dataset.k); upd(L,cfg().off); };
document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end);
})();
