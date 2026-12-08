/* Neue Funktionen: Serien & Abzeichen, Fotovergleich, Wochenplan & Einkaufsliste, Tutorial */
(function(){
const SVG=(p,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={
 flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.8 1.2 2.8 2.5 3-.5-2.5 0-5.5 0-8z"/>',
 dumb:'<rect x="3.5" y="8" width="3" height="8" rx="1"/><rect x="17.5" y="8" width="3" height="8" rx="1"/><path d="M6.5 12h11"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 prot:'<path d="M7 4h10l-1 16H8z"/><path d="M7.5 9h9"/>',
 medal:'<circle cx="12" cy="14.5" r="5"/><path d="M8.5 3h7l-2 6.5h-3z"/><path d="M12 12.5v4M10.5 13.5l1.5-1 0 0"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 cart:'<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
 cmp:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 4v16"/><path d="M9 10l-2 2 2 2M15 10l2 2-2 2"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
 book:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
 cam:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="12" cy="13.5" r="3.5"/><path d="M9 7l1.5-2.5h3L15 7"/>',
 body:'<circle cx="12" cy="5" r="2.2"/><path d="M12 8v7M7 10l5-2 5 2M9 21l3-6 3 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
 chartI:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
const ic=(k,s)=>SVG(IC[k],s);
const P=()=>S.profile||(S.profile={});
const allDays=()=>Object.keys(S.days||{}).sort();
const dk=(o=0)=>{ const d=new Date(); d.setDate(d.getDate()-o); return dkey(d); };
const wos=()=>allDays().flatMap(k=>(getDay(k).workouts||[]).map(w=>({...w,_d:k})));

/* ---------- Serien ---------- */
function streakDays(test){ let n=0, o=test(dk(0))?0:1; while(test(dk(o))){ n++; o++; if(n>999) break; } return n; }
function weekStreak(){ const wk=d=>{ const x=parseKey(d); const day=(x.getDay()+6)%7; x.setDate(x.getDate()-day); return dkey(x); };
  const weeks=new Set(wos().map(w=>wk(w._d))); let n=0; const d=new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7));
  if(!weeks.has(dkey(d))) d.setDate(d.getDate()-7); while(weeks.has(dkey(d))){ n++; d.setDate(d.getDate()-7); } return n; }
function streaks(){ const T=targets();
  return [
   {k:'train',ic:'dumb',n:weekStreak(),u:'Wochen',t:'Training',s:'Wochen am Stück mit Training'},
   {k:'log',ic:'pen',n:streakDays(k=>(getDay(k).food||[]).length>0),u:'Tage',t:'Eintragen',s:'Tage am Stück Essen eingetragen'},
   {k:'prot',ic:'prot',n:streakDays(k=>T.protein&&sum(getDay(k).food||[],entryP)>=T.protein*.9),u:'Tage',t:'Protein',s:'Tage am Stück ≥ 90 % Protein-Ziel'}]; }

/* ---------- Abzeichen ---------- */
function stats(){ const W=wos(); let maxKg=0, vol=0, early=0;
  W.forEach(w=>{ vol+=+w.vol||0; const h=new Date(w.start||0).getHours(); if(w.start&&h<8) early++; (w.ex||[]).forEach(e=>(e.sets||[]).forEach(s=>{ if(+s.kg>maxKg) maxKg=+s.kg; })); });
  const cali=(S.cali&&S.cali.d)||{}; let caliMax=0; Object.values(cali).forEach(d=>Object.values(d||{}).forEach(a=>{ const t=(a||[]).reduce((x,y)=>x+y,0); if(t>caliMax) caliMax=t; }));
  const st=streaks(); return {n:W.length,maxKg,vol,early,caliMax,rec:(S.recipes||[]).length,ph:Object.keys(S.photos||{}).length,log:st[1].n,prot:st[2].n,wk:st[0].n,
    logDays:allDays().filter(k=>(getDay(k).food||[]).length).length}; }
const BADGES=[
 ['first','Erster Schritt','Erstes Training gespeichert','dumb',x=>[x.n,1]],
 ['t10','Dranbleiber','10 Trainings',  'dumb',x=>[x.n,10]],
 ['t50','Stammgast','50 Trainings','dumb',x=>[x.n,50]],
 ['t100','Eisern','100 Trainings','medal',x=>[x.n,100]],
 ['kg100','Dreistellig','Ein Satz mit 100 kg','medal',x=>[x.maxKg,100]],
 ['vol','Tonnenschwer','50.000 kg Gesamtvolumen','chartI',x=>[x.vol,50000]],
 ['wk4','Konstant','4 Wochen am Stück trainiert','flame',x=>[x.wk,4]],
 ['log7','Buchhalter','7 Tage am Stück eingetragen','pen',x=>[x.log,7]],
 ['log30','Disziplin','30 Tage am Stück eingetragen','pen',x=>[x.log,30]],
 ['prot7','Protein-Profi','7 Tage Protein-Ziel erreicht','prot',x=>[x.prot,7]],
 ['early','Früher Vogel','Training vor 8 Uhr','star',x=>[x.early,1]],
 ['cali','Körpergewicht','100 Wiederholungen an einem Tag (Calisthenics)','body',x=>[x.caliMax,100]],
 ['chef','Koch','Erstes eigenes Rezept','book',x=>[x.rec,1]],
 ['photo','Vorher–Nachher','Erstes Fortschrittsfoto','cam',x=>[x.ph,1]]];
function badges(){ const x=stats(); return BADGES.map(([id,t,s,i,f])=>{ const [v,g]=f(x); return {id,t,s,i,v:Math.min(v,g),g,ok:v>=g}; }); }
function checkNewBadges(){ let seen={}; try{ seen=JSON.parse(localStorage.getItem('forge.badges')||'{}'); }catch(e){}
  const first=!Object.keys(seen).length; const nb=badges().filter(b=>b.ok&&!seen[b.id]); nb.forEach(b=>seen[b.id]=Date.now());
  try{ localStorage.setItem('forge.badges',JSON.stringify(seen)); }catch(e){}
  if(nb.length&&!first) toast('Abzeichen freigeschaltet: '+nb[0].t); }

function streakCard(){ const st=streaks(), bs=badges(), got=bs.filter(b=>b.ok).length, next=bs.filter(b=>!b.ok).sort((a,b)=>b.v/b.g-a.v/a.g)[0];
  return `<div class="card fx-streak"><div class="between"><span class="w" style="font-weight:500">Serien</span><button class="link" data-act="fx-badges">${got} / ${bs.length} Abzeichen</button></div>
   <div class="fx-st">${st.map(s=>`<div class="fx-s${s.n?' on':''}"><span class="fx-si">${ic(s.n?'flame':s.ic,18)}</span><b>${s.n}</b><small>${s.t}</small></div>`).join('')}</div>
   ${next?`<button class="fx-next" data-act="fx-badges"><span class="fx-bi">${ic(next.i,18)}</span><span class="fx-nt"><b>Nächstes: ${next.t}</b><small>${next.s} · ${fmt(next.v)} / ${fmt(next.g)}</small><span class="rl-bar"><i style="width:${Math.round(next.v/next.g*100)}%"></i></span></span></button>`:''}</div>`; }
function badgesSheet(){ const bs=badges(), st=streaks();
  openSheet(`<div class="sheet-h"><h2>Erfolge</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${ic('x')}</button></div>
   <div class="fx-st" style="margin-bottom:14px">${st.map(s=>`<div class="fx-s${s.n?' on':''}"><span class="fx-si">${ic(s.n?'flame':s.ic,18)}</span><b>${s.n} <span>${s.u}</span></b><small>${s.s}</small></div>`).join('')}</div>
   <div class="fx-bg">${bs.map(b=>`<div class="fx-b${b.ok?' ok':''}"><span class="fx-bi">${ic(b.ok?b.i:b.i,22)}</span><b>${b.t}</b><small>${b.s}</small>${b.ok?'<em>Geschafft</em>':`<span class="rl-bar"><i style="width:${Math.round(b.v/b.g*100)}%"></i></span><em class="dim">${fmt(b.v)} / ${fmt(b.g)}</em>`}</div>`).join('')}</div>`); }

/* ---------- Fotovergleich ---------- */
let CMP=null;
function photosSorted(){ return Object.entries(S.photos||{}).sort((a,b)=>a[1].d<b[1].d?-1:1); }
function wAt(d){ const w=(typeof weights==='function'?weights():[]).filter(x=>x.d<=d); return w.length?w[w.length-1].kg:null; }
function cmpSheet(){ const ph=photosSorted(); if(ph.length<2){ toast('Du brauchst mindestens 2 Fotos'); return; }
  if(!CMP) CMP={a:ph[0][0],b:ph[ph.length-1][0],x:50};
  const A=S.photos[CMP.a], B=S.photos[CMP.b]; if(!A||!B){ CMP=null; return cmpSheet(); }
  const dd=Math.round((parseKey(B.d)-parseKey(A.d))/864e5), wa=wAt(A.d), wb=wAt(B.d);
  const dl=d=>{ const x=parseKey(d); return x.getDate()+'.'+(x.getMonth()+1)+'.'+String(x.getFullYear()).slice(2); };
  const opt=(sel)=>ph.map(([id,p])=>`<option value="${id}"${id===sel?' selected':''}>${dl(p.d)}</option>`).join('');
  openSheet(`<div class="sheet-h"><h2>Vergleich</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${ic('x')}</button></div>
   <div class="grid2"><div class="field"><label for="cmp-a">Vorher</label><select class="inp" id="cmp-a" data-in="cmp-a">${opt(CMP.a)}</select></div><div class="field"><label for="cmp-b">Nachher</label><select class="inp" id="cmp-b" data-in="cmp-b">${opt(CMP.b)}</select></div></div>
   <div class="cmp-box" id="cmp-box"><img src="${B.img}" alt="Nachher"><img src="${A.img}" alt="Vorher" class="cmp-top" style="clip-path:inset(0 ${100-CMP.x}% 0 0)"><i class="cmp-line" style="left:${CMP.x}%"><span>${ic('cmp',18)}</span></i><span class="cmp-l">Vorher</span><span class="cmp-r">Nachher</span></div>
   <input type="range" min="0" max="100" value="${CMP.x}" class="cmp-range" data-in="cmp-x" aria-label="Vergleich verschieben">
   <div class="fx-st" style="margin-top:12px"><div class="fx-s on"><b>${dd}</b><small>Tage dazwischen</small></div><div class="fx-s on"><b>${wa!=null&&wb!=null?(wb-wa>0?'+':'')+String(Math.round((wb-wa)*10)/10).replace('.',','):'–'}</b><small>kg Gewicht</small></div><div class="fx-s on"><b>${ph.length}</b><small>Fotos gesamt</small></div></div>`); }
function cmpSet(x){ const box=$('#cmp-box'); if(!box) return; CMP.x=x; box.querySelector('.cmp-top').style.clipPath=`inset(0 ${100-x}% 0 0)`; box.querySelector('.cmp-line').style.left=x+'%'; }

/* ---------- Wochenplan & Einkaufsliste ---------- */
let MP_TAB='plan', MP_PICK=null;
const MP=()=>{ const p=P(); p.mplan=p.mplan||{}; return p.mplan; };
const SHOP=()=>{ const p=P(); p.shop=p.shop||{done:{},extra:[]}; p.shop.done=p.shop.done||{}; p.shop.extra=p.shop.extra||[]; return p.shop; };
const next7=()=>{ const a=[]; for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()+i); a.push(dkey(d)); } return a; };
const recById=id=>(S.recipes||[]).find(r=>r.id===id);
function shopItems(){ const agg={}; next7().forEach(k=>(MP()[k]||[]).forEach(e=>{ const r=recById(e.r); if(!r) return; const f=(e.por||1)/(r.por||1);
  (r.items||[]).forEach(it=>{ const key=String(it.n||'').trim(); if(!key) return; agg[key]=(agg[key]||0)+(+it.g||0)*f; }); }));
  const items=Object.entries(agg).sort((a,b)=>a[0].localeCompare(b[0],'de')).map(([n,g])=>({n,amt:g>=1000?String(Math.round(g/100)/10).replace('.',',')+' kg':Math.round(g)+' g'}));
  SHOP().extra.forEach(n=>items.push({n,amt:'',extra:1})); return items; }
function mpSheet(){ const WD=['So','Mo','Di','Mi','Do','Fr','Sa'], days=next7(), recs=S.recipes||[];
  const plan=days.map((k,i)=>{ const d=parseKey(k), es=MP()[k]||[]; return `<div class="mp-day"><div class="mp-dh"><b>${i===0?'Heute':i===1?'Morgen':WD[d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.'}</b><button class="mp-add" data-act="mp-pick" data-k="${k}" aria-label="Rezept hinzufügen">${ic('plus',16)}</button></div>
     ${es.length?es.map((e,j)=>{ const r=recById(e.r); return r?`<div class="mp-it"><span>${esc(r.n)}</span><span class="mp-por"><button data-act="mp-por" data-k="${k}" data-j="${j}" data-d="-1" aria-label="Weniger Portionen">−</button>${e.por||1} P.<button data-act="mp-por" data-k="${k}" data-j="${j}" data-d="1" aria-label="Mehr Portionen">+</button></span><button class="mp-x" data-act="mp-del" data-k="${k}" data-j="${j}" aria-label="Entfernen">${ic('x',14)}</button></div>`:''; }).join(''):'<div class="mp-empty">Noch nichts geplant</div>'}
     ${MP_PICK===k?`<div class="mp-pick">${recs.length?recs.map(r=>`<button class="chip" data-act="mp-addr" data-k="${k}" data-r="${r.id}">${esc(r.n)}</button>`).join(''):'<span class="hint">Leg zuerst unter Ernährung › + › Rezepte ein Rezept an.</span>'}</div>`:''}</div>`; }).join('');
  const items=shopItems(), done=SHOP().done, open=items.filter(x=>!done[x.n]).length;
  const shop=`<div class="sh-add"><input class="inp" id="sh-new" placeholder="Eigener Artikel, z. B. Milch" autocomplete="off"><button class="btn ghost" data-act="sh-add" aria-label="Hinzufügen">${ic('plus',18)}</button></div>
   ${items.length?`<div class="sh-list">${items.map(x=>`<button class="sh-it${done[x.n]?' done':''}" data-act="sh-tog" data-n="${esc(x.n)}"><span class="cbox${done[x.n]?' on':''}">${done[x.n]?ic('check',14):''}</span><span class="sh-n">${esc(x.n)}</span><span class="sh-a">${x.amt}</span></button>`).join('')}</div>
   <button class="link" data-act="sh-clear" style="margin-top:8px">Erledigte entfernen</button>`:'<p class="hint" style="margin-top:12px">Plane Rezepte für die nächsten 7 Tage, dann erscheinen alle Zutaten hier automatisch – zusammengerechnet.</p>'}`;
  openSheet(`<div class="sheet-h"><h2>Wochenplan</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${ic('x')}</button></div>
   <div class="seg" style="grid-template-columns:1fr 1fr"><button class="${MP_TAB==='plan'?'on':''}" data-act="mp-tab" data-t="plan">Essensplan</button><button class="${MP_TAB==='shop'?'on':''}" data-act="mp-tab" data-t="shop">Einkaufsliste${open?' · '+open:''}</button></div>
   ${MP_TAB==='plan'?plan:shop}`); }
function mpCard(){ const t=MP()[today()]||[], items=shopItems(), open=items.filter(x=>!SHOP().done[x.n]).length;
  return `<button class="card fx-mp" data-act="mp-open"><span class="fx-bi">${ic('cal',20)}</span><span class="fx-nt"><b>Wochenplan & Einkauf</b><small>${t.length?'Heute: '+esc(t.map(e=>(recById(e.r)||{}).n).filter(Boolean).join(', ')):'Rezepte für die Woche planen'}${open?' · '+open+' auf der Einkaufsliste':''}</small></span><i class="pf-ch">${typeof I!=='undefined'&&I.chevR?I.chevR:''}</i></button>`; }

/* ---------- Tutorial ---------- */
const TUT=[
 ['star','Willkommen bei FORGE','Training, Ernährung und Erholung an einem Ort. In einer Minute zeigen wir dir, wie du das Meiste rausholst.',''],
 ['chartI','Deine Startseite','Oben siehst du, wie viele Kalorien heute noch übrig sind. „Diese Woche“ zeigt verbrannte oder gegessene Kalorien – tipp auf einen Balken für Details.','Tipp: Unter Profil › Startseite blendest du Karten ein oder aus.'],
 ['plus','Essen eintragen','Der orange Plus-Knopf unten öffnet alles zum Eintragen: Datenbank-Suche, Barcode-Scanner, KI-Schätzung per Text oder Foto, eigene Lebensmittel und Rezepte.','Tipp: Mit „Gestern kopieren“ übernimmst du ganze Mahlzeiten.'],
 ['dumb','Training','Unter Gym startest du einen Plan oder ein freies Training. Gewicht und Wiederholungen eintragen, Satz abhaken – die Pause läuft automatisch.','Tipp: Vergessen? „Vergessenes Training nachtragen“ trägt es für gestern ein.'],
 ['body','Erholung','Die Muskelkarte zeigt, was noch ermüdet ist. Tipp eine Muskelgruppe in der Liste an, um sie am Körper zu sehen und wann sie wieder fit ist.',''],
 ['flame','Serien & Erfolge','Bleib dran: Serien für Training, Eintragen und Protein – und Abzeichen für deine Meilensteine.',''],
 ['cart','Planen & Einkaufen','Plane Rezepte für die Woche. FORGE rechnet alle Zutaten zu einer Einkaufsliste zusammen.',''],
 ['medal','Profil & Ziele','Unter Profil stellst du Körperdaten, Ziele und Kalorien ein. Mit einem Konto werden deine Daten verschlüsselt gesichert.','Dieses Tutorial findest du jederzeit unter Profil › Tutorial.']];
let TS=0;
function tutHtml(){ const [i,t,s,tip]=TUT[TS], last=TS===TUT.length-1;
  return `<div class="tut-card" role="dialog" aria-modal="true" aria-label="Tutorial"><div class="tut-top"><span class="tut-n">${TS+1} / ${TUT.length}</span><button class="link" data-act="tut-end">Überspringen</button></div>
   <div class="tut-ill"><span>${ic(i,44)}</span></div><h2>${t}</h2><p>${s}</p>${tip?`<div class="tut-tip">${tip}</div>`:''}
   <div class="tut-dots">${TUT.map((_,k)=>`<i class="${k===TS?'on':''}"></i>`).join('')}</div>
   <div class="tut-nav">${TS?`<button class="btn ghost" data-act="tut-prev">Zurück</button>`:'<span></span>'}<button class="btn coral" data-act="${last?'tut-end':'tut-next'}">${last?'Los geht’s':'Weiter'}</button></div></div>`; }
function showTut(){ TS=0; let o=$('#tut'); if(!o){ o=document.createElement('div'); o.id='tut'; (document.getElementById('screen')||document.body).appendChild(o);
  let sx=null; o.addEventListener('touchstart',e=>{ sx=e.touches[0].clientX; },{passive:true}); o.addEventListener('touchend',e=>{ if(sx==null) return; const dx=e.changedTouches[0].clientX-sx; sx=null; if(Math.abs(dx)>50){ if(dx<0&&TS<TUT.length-1) TS++; else if(dx>0&&TS>0) TS--; o.innerHTML=tutHtml(); } }); }
  o.innerHTML=tutHtml(); o.classList.add('on'); }
function endTut(){ const o=$('#tut'); if(o) o.remove(); try{ localStorage.setItem('forge.tutDone','1'); }catch(e){} }
const tutDone=()=>{ try{ return localStorage.getItem('forge.tutDone')==='1'; }catch(e){ return true; } };

/* ---------- Einhängen ---------- */
Object.assign(A,{
 'fx-badges':()=>badgesSheet(),
 'cmp-open':()=>{ CMP=null; cmpSheet(); },
 'mp-open':()=>{ MP_PICK=null; mpSheet(); },
 'mp-tab':el=>{ MP_TAB=el.dataset.t; mpSheet(); },
 'mp-pick':el=>{ MP_PICK=MP_PICK===el.dataset.k?null:el.dataset.k; mpSheet(); },
 'mp-addr':el=>{ const k=el.dataset.k, r=recById(el.dataset.r); const m=MP(); (m[k]=m[k]||[]).push({r:el.dataset.r,por:1}); MP_PICK=null; touch('profile'); mpSheet(); if(r) toast(`„${r.n}“ eingeplant`); },
 'mp-del':el=>{ const m=MP(), k=el.dataset.k; (m[k]||[]).splice(+el.dataset.j,1); if(!(m[k]||[]).length) delete m[k]; touch('profile'); mpSheet(); },
 'mp-por':el=>{ const e=(MP()[el.dataset.k]||[])[+el.dataset.j]; if(!e) return; e.por=Math.max(1,Math.min(20,(e.por||1)+(+el.dataset.d))); touch('profile'); mpSheet(); },
 'sh-tog':el=>{ const d=SHOP().done, n=el.dataset.n; if(d[n]) delete d[n]; else d[n]=1; touch('profile'); mpSheet(); },
 'sh-add':()=>{ const i=$('#sh-new'), v=(i&&i.value||'').trim(); if(!v){ i&&bad(i); return; } SHOP().extra.push(v.slice(0,60)); touch('profile'); mpSheet(); },
 'sh-clear':()=>{ const s=SHOP(); s.extra=s.extra.filter(n=>!s.done[n]); s.done={}; touch('profile'); mpSheet(); },
 'tut-next':()=>{ TS=Math.min(TUT.length-1,TS+1); const o=$('#tut'); if(o) o.innerHTML=tutHtml(); },
 'tut-prev':()=>{ TS=Math.max(0,TS-1); const o=$('#tut'); if(o) o.innerHTML=tutHtml(); },
 'tut-end':()=>endTut()
});
IN['cmp-a']=el=>{ CMP.a=el.value; cmpSheet(); }; IN['cmp-b']=el=>{ CMP.b=el.value; cmpSheet(); }; IN['cmp-x']=el=>cmpSet(+el.value);
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target&&e.target.id==='sh-new'){ e.preventDefault(); A['sh-add'](); } });
// Startseite: Serien-Karte
const rh=window.renderHome; if(typeof rh==='function') window.renderHome=function(){ const out=rh.apply(this,arguments); try{ const h=$('#v-home'); if(h&&allDays().length){ const wk=h.querySelector('.h-week'); const div=document.createElement('div'); div.innerHTML=streakCard(); const c=div.firstElementChild; if(wk) wk.after(c); else h.appendChild(c); } checkNewBadges(); }catch(e){ console.error(e); } return out; };
// Ernährung: Wochenplan-Karte
const rf=window.renderFood; if(typeof rf==='function') window.renderFood=function(){ const out=rf.apply(this,arguments); try{ const v=$('#v-food'); if(v){ const div=document.createElement('div'); div.innerHTML=mpCard(); v.appendChild(div.firstElementChild); } }catch(e){ console.error(e); } return out; };
// Körper-Sheet: Vergleichen-Knopf
const db=window.drawBody; if(typeof db==='function') window.drawBody=function(){ const out=db.apply(this,arguments); try{ const g=document.querySelector('#sheet-root .phgrid'); if(g&&Object.keys(S.photos||{}).length>=2&&!g.previousElementSibling?.classList?.contains('cmp-open-b')){ const b=document.createElement('button'); b.className='btn ghost block cmp-open-b'; b.dataset.act='cmp-open'; b.innerHTML=ic('cmp',18)+' Fotos vergleichen'; b.style.marginBottom='10px'; g.before(b); } }catch(e){} return out; };
// Profil: Tutorial-Eintrag
if(typeof PF_PAGES!=='undefined'){ PF_PAGES.tut={t:'Tutorial',val:()=>tutDone()?'':'Neu'}; PF_PAGES.ach={t:'Erfolge',val:()=>{ const b=badges(); return b.filter(x=>x.ok).length+' / '+b.length; }};
  if(typeof PF_GROUPS!=='undefined'){ PF_GROUPS[PF_GROUPS.length-1].unshift('ach'); PF_GROUPS[PF_GROUPS.length-1].unshift('tut'); }
  if(typeof PFI!=='undefined'){ PFI.tut=IC.book; PFI.ach=IC.medal; } }
const pg=A['pf-go']; A['pf-go']=el=>{ const p=el.dataset.p; if(p==='tut'){ closeSheet(); setTimeout(showTut,250); return; } if(p==='ach'){ badgesSheet(); return; } return pg(el); };
// Erstes Einloggen: Tutorial
const cw=window.closeWelcome; if(typeof cw==='function') window.closeWelcome=function(){ const out=cw.apply(this,arguments); if(!tutDone()) setTimeout(showTut,500); return out; };
setTimeout(()=>{ if(!tutDone()&&!$('#welcome')&&allDays().length===0) showTut(); },900);
})();
