/* v4: leere Seiten mit Hinweis, Wischen bei Einträgen, Ladeanzeige, Offline-Hinweis,
   mehr im Plus-Menü, neues animiertes Tutorial */
(function(){
const sv=(d,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const emptyCard=(ic,t,s,btns)=>`<div class="card v4-empty"><span class="v4-ei">${sv(ic,26)}</span><b>${t}</b><p>${s}</p><div class="v4-eb">${btns}</div></div>`;

/* ===== 21 · Leere Seiten ===== */
const rf0=window.renderFood;
window.renderFood=function(){ const out=rf0.apply(this,arguments); try{ const v=$('#v-food'); const d=getDay(FOOD_DAY); if(v&&!(d.food||[]).length&&!v.querySelector('.v4-empty')){
  const first=v.querySelector('.card.mealc'); const box=document.createElement('div'); box.innerHTML=emptyCard('<path d="M12 5v14M5 12h14"/>',FOOD_DAY===today()?'Noch nichts gegessen eingetragen':'An diesem Tag ist nichts eingetragen','Such ein Lebensmittel, scann einen Barcode oder beschreib dein Essen der KI.',`<button class="btn coral" data-act="food-add">Essen eintragen</button><button class="btn ghost" data-act="v4-scan">Scannen</button>`);
  if(first) first.parentNode.insertBefore(box.firstChild,first); else v.appendChild(box.firstChild); } }catch(e){} return out; };
const rg0=window.renderGym;
window.renderGym=function(){ const out=rg0.apply(this,arguments); try{ const v=$('#v-gym'); if(v&&!S.active&&!allWorkouts().length&&!v.querySelector('.v4-empty')){ const box=document.createElement('div');
  box.innerHTML=emptyCard('<rect x="3.5" y="8" width="3" height="8" rx="1"/><rect x="17.5" y="8" width="3" height="8" rx="1"/><path d="M6.5 12h11"/>','Noch kein Training','Starte ein freies Training oder eine Vorlage. Vergessen? Trag es einfach nachträglich ein.',`<button class="btn coral" data-act="w-start">Training starten</button><button class="btn ghost" data-act="w-past">Nachtragen</button>`);
  const anchor=v.children[1]||v.firstChild; v.insertBefore(box.firstChild,anchor); } }catch(e){} return out; };

/* ===== 23 · Wischen: links = löschen, rechts = bearbeiten ===== */
(function(){ let row=null, sx=0, sy=0, dx=0, lock=null, bg=null;
  document.addEventListener('touchstart',e=>{ const r=e.target.closest&&e.target.closest('#v-food .its .it[data-act="food-edit"]'); if(!r) return; row=r; sx=e.touches[0].clientX; sy=e.touches[0].clientY; dx=0; lock=null; },{passive:true});
  document.addEventListener('touchmove',e=>{ if(!row) return; const t=e.touches[0]; const mx=t.clientX-sx, my=t.clientY-sy;
    if(lock===null){ if(Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.3) lock='x'; else if(Math.abs(my)>10){ lock='y'; } }
    if(lock!=='x') return; dx=Math.max(-140,Math.min(110,mx));
    if(!bg){ bg=document.createElement('div'); bg.className='v4-swbg'; bg.innerHTML=`<span class="ed">${sv('<path d="M4 20h4L19 9l-4-4L4 16z"/>',16)} Bearbeiten</span><span class="del">Löschen ${sv('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',16)}</span>`; const p=row.parentNode; p.style.position='relative'; bg.style.top=row.offsetTop+'px'; bg.style.height=row.offsetHeight+'px'; p.insertBefore(bg,row); }
    bg.classList.toggle('l',dx<0); bg.classList.toggle('go',Math.abs(dx)>90); row.style.transition='none'; row.style.transform=`translateX(${dx}px)`; },{passive:true});
  document.addEventListener('touchend',()=>{ if(!row) return; const r=row, d=dx, b=bg; row=null; bg=null; r.style.transition='transform .2s';
    if(lock==='x'&&d<-90){ r.style.transform='translateX(-110%)'; const id=r.dataset.id, dk=FOOD_DAY; setTimeout(()=>{ if(b) b.remove(); undoable(['d'+dk],()=>{ const dd=ensureDay(dk); dd.food=dd.food.filter(x=>x.id!==id); },'Eintrag gelöscht'); },180); }
    else if(lock==='x'&&d>90){ r.style.transform=''; if(b) b.remove(); A['food-edit'](r); }
    else { r.style.transform=''; setTimeout(()=>{ if(b) b.remove(); },200); }
    if(lock==='x'){ const stop=ev=>{ ev.stopPropagation(); ev.preventDefault(); }; r.addEventListener('click',stop,{capture:true,once:true}); setTimeout(()=>r.removeEventListener('click',stop,{capture:true}),400); } },{passive:true});
})();

/* ===== 24 · Ladeanzeige ===== */
const skel=n=>`<div class="v4-skel" aria-hidden="true">${'<div class="v4-sk"><i></i><b></b><em></em></div>'.repeat(n)}</div>`;
const df0=window.drawFoodSheet;
window.drawFoodSheet=function(){ const out=df0.apply(this,arguments); try{ if(FS&&FS.busy&&FS.tab==='ai'){ const sh=$('#sheet-root .sheet'); const g=sh&&sh.querySelector('[data-act="ai-run"]'); const host=g&&g.closest('.grid2'); if(host&&!sh.querySelector('.v4-skel')) host.insertAdjacentHTML('afterend',`<p class="v4-wait">Die KI zerlegt dein Essen …</p>`+skel(3)); } }catch(e){} return out; };
const sl0=window.scanLookup;
if(typeof sl0==='function') window.scanLookup=function(){ try{ const sh=$('#sheet-root .sheet'); if(sh&&!sh.querySelector('.v4-skel')) sh.insertAdjacentHTML('beforeend',`<p class="v4-wait">Suche Produkt …</p>`+skel(2)); }catch(e){} return sl0.apply(this,arguments); };

/* ===== 26 · Offline-Hinweis ===== */
function net(){ let b=$('#v4-off'); if(navigator.onLine){ if(b){ b.classList.remove('on'); } return; } if(!b){ b=document.createElement('div'); b.id='v4-off'; b.setAttribute('role','status'); b.innerHTML=`${sv('<path d="M2 8.8a15 15 0 0 1 4.2-2.6M9.5 5.3A15 15 0 0 1 22 8.8M5 12.5a10 10 0 0 1 4-2.2M15 10.6a10 10 0 0 1 4 1.9M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/>',15)} Offline – wird später synchronisiert`; (document.getElementById('screen')||document.body).appendChild(b); } requestAnimationFrame(()=>b.classList.add('on')); }
addEventListener('online',()=>{ net(); if(ACC){ try{ accPush(); }catch(e){} } }); addEventListener('offline',net); net();

/* ===== 27 · Plus-Menü erweitert ===== */
const q0=A.quick;
A.quick=el=>{ const r=q0(el); try{ const qa=$('#sheet-root .qa'); if(qa&&!qa.querySelector('[data-act="v4-scan"]')){ const mk=(act,t,s,ic)=>`<button data-act="${act}"><span class="qi">${sv(ic,20)}</span><span class="qt"><b>${t}</b><small>${s}</small></span></button>`;
  const a=qa.querySelector('[data-act="food-add"]'); if(a) a.insertAdjacentHTML('afterend',mk('v4-scan','Barcode scannen','Produkt direkt mit der Kamera','<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M8 8v8M11 8v8M14 8v8M17 8v8"/>'));
  const w=qa.querySelector('[data-act="w-start"]'); if(w&&!S.active) w.insertAdjacentHTML('afterend',mk('w-past','Training nachtragen','Vergessenes Training mit Datum','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')); } }catch(e){} return r; };
A['v4-scan']=()=>{ const open=$('#sheet-root').classList.contains('open'); const go=()=>{ openFoodSheet(); setTimeout(()=>{ if(typeof openScanner==='function') openScanner(); },60); }; if(open){ closeSheet(); setTimeout(go,330); } else go(); };

/* ===== Neues Tutorial mit Animationen ===== */
const SL=[
 {t:'Willkommen bei FORGE',s:'Training, Ernährung und dein Gewichtsziel an einem Ort. In einer Minute weißt du, wo alles ist.',a:`<div class="ta-logo"><b>FORGE</b><i></i><i></i></div>`},
 {t:'Dein Ziel im Blick',s:'Die Ziel-Karte auf der Startseite zeigt deinen Gewichtstrend, wie viel noch fehlt und wann du ankommst. Läuft es zu langsam, schlägt FORGE neue Kalorien vor.',a:`<div class="ta-card"><div class="ta-row"><b>noch 4,5 kg</b><small>Trend 79,5</small></div><svg viewBox="0 0 200 60" class="ta-line"><path d="M4 14 C 40 18, 60 26, 90 30 S 150 44, 196 48"/><line x1="0" x2="200" y1="52" y2="52"/></svg><div class="ta-pill">Vorschlag: −150 kcal</div></div>`},
 {t:'Essen eintragen',s:'Tippe auf Plus. Such ein Lebensmittel, merk dir mehrere und gib jedem seine Mahlzeit, dann alles auf einmal speichern.',a:`<div class="ta-meals"><span class="ta-chip c1">Müsli</span><span class="ta-chip c2">Hähnchen</span><span class="ta-chip c3">Schoko</span><div class="ta-box b1">Frühstück</div><div class="ta-box b2">Mittag</div><div class="ta-box b3">Snack</div></div>`},
 {t:'Scannen oder beschreiben',s:'Halte die Kamera auf einen Barcode, oder schreib einfach „Döner und eine Cola“. Die KI rechnet Kalorien und Makros aus.',a:`<div class="ta-scan"><div class="ta-bars">${'<i></i>'.repeat(14)}</div><span class="ta-sl"></span><span class="ta-hit">✓</span></div>`},
 {t:'Dein Coach',s:'Ganz oben auf der Startseite. Er kennt deine Ziele, dein Essen und dein Training und antwortet in Sekunden.',a:`<div class="ta-chat"><span class="u">Was soll ich heute noch essen?</span><span class="dots"><i></i><i></i><i></i></span><span class="c">Noch 45 g Protein: Skyr mit Beeren passt perfekt.</span></div>`},
 {t:'Training mit Zeitgefühl',s:'Große Gesamtzeit, Zeit pro Übung und eine Pause als Ring. Hake Sätze ab, am Ende siehst du, wo deine Zeit hinging.',a:`<div class="ta-wk"><svg viewBox="0 0 80 80" class="ta-ring"><circle cx="40" cy="40" r="32" class="bg"/><circle cx="40" cy="40" r="32" class="fg"/></svg><div class="ta-sets"><span>60 kg × 8</span><span>60 kg × 8</span><span>62,5 kg × 6</span></div></div>`},
 {t:'Vergessen? Nachtragen.',s:'Wähle den Tag, trag Übungen, Gewicht und Wiederholungen ein und am Ende die Dauer. Fertig.',a:`<div class="ta-days">${['Mo','Di','Mi','Do','Fr','Sa','So'].map((d,i)=>`<span class="d${i}"><small>${d}</small><b>${i+3}</b></span>`).join('')}</div>`},
 {t:'Alles einstellbar',s:'Unten rechts öffnest du die Einstellungen: Ziel, Ernährung, Training, Coach und mehr. Dieses Tutorial findest du dort jederzeit wieder.',a:`<div class="ta-set"><div class="r r1"><i></i><span></span><em></em></div><div class="r r2"><i></i><span></span><u></u></div><div class="r r3"><i></i><span></span><em></em></div></div>`}];
let TS=0;
function tutHtml(){ const x=SL[TS], last=TS===SL.length-1;
  return `<div class="t4-card" role="dialog" aria-modal="true" aria-label="Tutorial"><div class="t4-top"><span>${TS+1} / ${SL.length}</span><button class="link" data-act="v4-tut-end">Überspringen</button></div>
  <div class="t4-ill" aria-hidden="true">${x.a}</div><h2>${x.t}</h2><p>${x.s}</p>
  <div class="t4-dots">${SL.map((_,k)=>`<i class="${k===TS?'on':''}"></i>`).join('')}</div>
  <div class="t4-nav">${TS?`<button class="btn ghost" data-act="v4-tut-prev">Zurück</button>`:'<span></span>'}<button class="btn coral" data-act="${last?'v4-tut-end':'v4-tut-next'}">${last?'Los geht’s':'Weiter'}</button></div></div>`; }
function draw(){ const o=$('#tut4'); if(o) o.innerHTML=tutHtml(); }
function show(){ TS=0; let o=$('#tut4'); if(!o){ o=document.createElement('div'); o.id='tut4'; (document.getElementById('screen')||document.body).appendChild(o);
    let sx=null; o.addEventListener('touchstart',e=>{ sx=e.touches[0].clientX; },{passive:true}); o.addEventListener('touchend',e=>{ if(sx==null) return; const d=e.changedTouches[0].clientX-sx; sx=null; if(Math.abs(d)>50){ if(d<0&&TS<SL.length-1) TS++; else if(d>0&&TS>0) TS--; draw(); } }); }
  draw(); requestAnimationFrame(()=>o.classList.add('on')); }
function end(){ const o=$('#tut4'); if(o){ o.classList.remove('on'); setTimeout(()=>o.remove(),250); } if(!S.profile.tutDone){ S.profile.tutDone=1; touch('profile'); } try{ localStorage.setItem('forge.tutDone','1'); }catch(e){} }
Object.assign(A,{'v4-tut-next':()=>{ TS=Math.min(SL.length-1,TS+1); draw(); },'v4-tut-prev':()=>{ TS=Math.max(0,TS-1); draw(); },'v4-tut-end':end});
window.forgeTutorial=show;
// Altes Tutorial ersetzen, egal von wo es geöffnet wird
new MutationObserver(()=>{ const old=document.getElementById('tut'); if(old){ old.remove(); show(); } }).observe(document.body,{childList:true,subtree:true});
})();
