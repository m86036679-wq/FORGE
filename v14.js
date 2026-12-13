/* v14: Cardio mit Distanz/Tempo/Steigung, bessere Rückseite der Muskelkarte, schnellere Übungssuche, Bauchpresse */
(function(){
const st=document.createElement('style'); st.textContent=
'.v14-cx{display:grid;grid-template-columns:1fr 1fr;gap:10px}.v14-f{background:rgba(255,255,255,.05);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}'+
'.v14-f small{font-size:12.5px;color:var(--tx3)}.v14-f input{width:100%;box-sizing:border-box;height:44px;border-radius:12px;border:0;background:rgba(255,255,255,.08);color:var(--tx);font:inherit;font-size:22px;font-weight:700;text-align:center}'+
'.v14-sm{display:flex;align-items:center;gap:6px}.v14-sm button{width:40px;height:44px;border-radius:12px;background:rgba(255,255,255,.08);color:var(--tx);font-size:20px;flex:none}.v14-sm b{flex:1;text-align:center;font-size:20px}'+
'.v14-pace{grid-column:1/-1;text-align:center;font-size:15px;color:var(--tx3)}.v14-pace b{color:#FF8A7C;font-size:17px}'+
'.v14-sec{font-size:12.5px;font-weight:700;letter-spacing:.5px;color:var(--tx3);margin:14px 4px 6px}.v14-done{color:#FF8A7C!important}'+
'.v12-name small{display:block}.v14-top{display:flex;gap:8px;align-items:center;justify-content:space-between}.v14-fin{height:40px;padding:0 16px;border-radius:12px;background:#FF6B59;color:#14213D;font-weight:700}';
document.head.appendChild(st);

/* ---------- Bauchpresse ---------- */
if(!EX.abpress){ EX.abpress={id:'abpress',n:'Bauchpresse (Maschine)',g:'Core',t:'w',met:3.8,spr:2,rom:0.25,bwf:0}; META.abpress=[['ma'],'core']; }

/* ---------- Muskelkarte: Rückseite neu gezeichnet ---------- */
Object.assign(MBACK,{
 traps:['M100,38L106,44Q124,50 142,59Q128,64 118,72Q109,84 100,100Z'],
 rdelt:['M142,59Q154,59 158,72Q159,84 152,92Q146,86 141,74Q139,64 142,59Z'],
 rhomb:['M101,80Q110,76 120,80Q122,90 117,99Q109,100 101,98Z'],
 lats:['M121,82Q134,78 141,94Q141,110 135,126Q127,144 114,156Q109,140 111,124Q114,102 121,82Z'],
 lback:['M101,102Q107,102 109,108L112,150Q108,158 101,160Z'],
 triceps:['M144,92Q154,91 158,101Q160,114 156,125Q149,125 146,113Q143,102 144,92Z'],
 forearm:['M148,129Q157,128 162,135Q166,153 165,172L155,174Q151,152 148,129Z'],
 glutes:['M101,160Q114,153 128,158Q137,166 136,181Q134,195 120,199Q106,199 101,190Z'],
 hams:['M103,203Q112,201 116,205Q118,226 114,245Q106,245 104,230Z','M118,202Q130,199 133,214Q134,232 128,247Q120,247 118,232Z'],
 calves:['M105,258Q114,254 117,262Q118,280 113,293Q106,289 105,270Z','M118,258Q128,256 130,266Q130,283 123,295Q118,291 118,276Z']});

/* ---------- Cardio: Distanz, Steigung, Ø Tempo ---------- */
const INC=new Set(['run','walk']);
const f1=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
const paceTxt=(km,min)=>{ if(!(km>0&&min>0)) return ''; const kmh=km/(min/60), p=min/km, pm=Math.floor(p), ps=Math.round((p-pm)*60);
  return `Ø <b>${f1(kmh)} km/h</b> · ${pm}:${String(ps===60?0:ps).padStart(2,'0')} min/km`; };
const pl0=window.prevLabel;
window.prevLabel=function(ex,s){ const r=pl0.apply(this,arguments); if(ex&&ex.t==='cardio'&&s&&s.km) return r+' · '+f1(+s.km)+' km'+(s.inc?' · '+f1(+s.inc)+' %':''); return r; };
function curPos(){ const f=document.querySelector('#v-gym .v12-foot [data-i]'); if(!f||!S.active) return null; const i=+f.dataset.i, e=S.active.ex[i]; if(!e) return null; return {i,e,j:e.sets.findIndex(s=>!s.done)}; }
function prevOf(e,k){ const p=prevSets(e.eid); return p&&p[0]&&p[0][k]!=null?+p[0][k]:null; }
function cardioHtml(e,j,dm){ const s=e.sets[j], km=s.km!=null&&s.km!==''?+s.km:'', inc=s.inc!=null?+s.inc:(prevOf(e,'inc')||0), min=s.min!=null&&s.min!==''?+s.min:dm;
  const pk=prevOf(e,'km');
  return `<div class="v14-cx"><label class="v14-f"><small>Distanz (km)</small><input class="v14-km" type="number" inputmode="decimal" step="0.01" min="0" placeholder="${pk?f1(pk):'z. B. 5,0'}" value="${km===''?'':km}" aria-label="Distanz in Kilometern"></label>
  ${INC.has(e.eid)?`<div class="v14-f"><small>Steigung (%)</small><div class="v14-sm"><button data-act="v14-inc" data-d="-0.5" aria-label="Steigung weniger">−</button><b class="num">${f1(inc)}</b><button data-act="v14-inc" data-d="0.5" aria-label="Steigung mehr">+</button></div></div>`:`<div class="v14-f"><small>Tipp</small><span style="font-size:13px;color:var(--tx3)">Distanz steht am Ende auf dem Gerät</span></div>`}
  <div class="v14-pace">${paceTxt(km||0,min||0)||'Trag die Distanz ein, dann siehst du dein Ø Tempo'}</div></div>`; }
const ra0=window.renderActive;
window.renderActive=function(){ const r=ra0.apply(this,arguments); try{ decorate(); }catch(_){} return r; };
function decorate(){ const p=curPos(); if(!p) return; const {e,j}=p, ex=EX[e.eid];
  document.querySelectorAll('#v-gym .v12-chips button[data-j]').forEach(b=>{ const s=e.sets[+b.dataset.j]; if(ex.t==='cardio'&&s&&s.done&&s.km&&!b.dataset.v14){ b.dataset.v14=1; b.insertAdjacentText('beforeend',' · '+f1(+s.km)+' km'); } });
  if(ex.t!=='cardio'||j<0) return; const card=document.querySelector('#v-gym .v12-card'); if(!card||card.querySelector('.v14-cx')) return;
  const tools=card.querySelector('.v12-tools'); const box=document.createElement('div'); const sb=card.querySelector('.v12-st b'); box.innerHTML=cardioHtml(e,j,sb?parseFloat(sb.textContent)||0:0); card.insertBefore(box.firstChild,tools||null); }
document.addEventListener('input',ev=>{ const t=ev.target; if(!t.classList||!t.classList.contains('v14-km')) return; const p=curPos(); if(!p||p.j<0) return; const s=p.e.sets[p.j];
  const v=parseFloat(String(t.value).replace(',','.')); s.km=isFinite(v)&&v>0?Math.round(v*100)/100:null; touch('profile');
  const min=s.min!=null&&s.min!==''?+s.min:(document.querySelector('.v12-card .v12-st b')?parseFloat(document.querySelector('.v12-card .v12-st b').textContent):0);
  const pc=document.querySelector('.v14-pace'); if(pc) pc.innerHTML=paceTxt(s.km||0,min)||'Trag die Distanz ein, dann siehst du dein Ø Tempo'; });
A['v14-inc']=el=>{ const p=curPos(); if(!p||p.j<0) return; const s=p.e.sets[p.j]; const cur=s.inc!=null?+s.inc:(prevOf(p.e,'inc')||0); s.inc=Math.max(0,Math.min(25,cur+ +el.dataset.d)); touch('profile'); renderActive(); };

/* ---------- Übung wählen: Zuletzt zuerst, nach Muskelgruppen, Suche mit Synonymen, mehrere auf einmal ---------- */
const SYN={run:'laufband joggen rennen treadmill',walk:'laufband spazieren steigung',bike:'fahrrad ergometer spinning rad',rower:'rudern ruder',elliptical:'crosstrainer ellipse',stairs:'stepper treppe',
 abpress:'bauch bauchpresse crunch maschine sixpack',crunch:'bauch sixpack',plank:'bauch unterarmstutz',legraise:'bauch beinheben',twist:'bauch',
 bench:'bankdrucken brust langhantel',chestpress:'brust maschine',curl:'bizeps arme',tripush:'trizeps kabel',skull:'trizeps'};
const GSYN={bauch:'Core',abs:'Core',core:'Core',bizeps:'Arme',trizeps:'Arme',arm:'Arme',brust:'Brust',rucken:'Rücken',lat:'Rücken',bein:'Beine',po:'Beine',gesass:'Beine',schulter:'Schultern',cardio:'Cardio',ausdauer:'Cardio'};
function recent(){ const m={}; try{ allWorkouts().slice(0,60).forEach((w,wi)=>(w.ex||[]).forEach(x=>{ const r=m[x.eid]||(m[x.eid]={n:0,at:wi}); r.n++; })); }catch(_){} return m; }
let ADDED=[];
const op0=window.openExPicker; window.openExPicker=function(mode){ ADDED=[]; return op0.apply(this,arguments); };
function listHtml(){ const q=norm(PICK.q||'').trim(), words=q.split(/\s+/).filter(Boolean), R=recent();
  const match=e=>{ if(PICK.g!=='Alle'&&e.g!==PICK.g) return false; if(!words.length) return true; const hay=norm(e.n+' '+e.g+' '+(SYN[e.id]||''));
    return words.every(w=>hay.includes(w)||Object.keys(GSYN).some(k=>w.length>=3&&k.startsWith(w)&&GSYN[k]===e.g)); };
  const list=Object.values(EX).filter(match), score=e=>R[e.id]?(1000-R[e.id].at*10+R[e.id].n):0;
  if(!words.length&&PICK.g==='Alle'){ let b=''; const rec=list.filter(e=>R[e.id]).sort((a,c)=>score(c)-score(a)).slice(0,8);
    if(rec.length) b+=`<div class="v14-sec">ZULETZT GEMACHT</div>`+pickList(rec);
    allGroups().forEach(g=>{ const l=list.filter(e=>e.g===g); if(l.length) b+=`<div class="v14-sec">${esc(g).toUpperCase()}</div>`+pickList(l); }); return b; }
  list.sort((a,c)=>score(c)-score(a));
  return list.length?pickList(list):`<p class="muted" style="text-align:center;padding:20px 0">Nichts gefunden. Erstell sie dir unten als eigene Übung.</p>`; }
function mark(){ if(PICK.mode==='ed'||!S.active) return; document.querySelectorAll('#pk-list [data-act="pk-add"]').forEach(b=>{ if(S.active.ex.some(x=>x.eid===b.dataset.id)){ const r=b.querySelector('.r'); if(r){ r.textContent='✓'; r.classList.add('v14-done'); } } }); }
window.drawPicker=function(){ const sh=$('#sheet-root .sheet'); if(!sh) return; const active=PICK.mode!=='ed';
  const fin=active&&ADDED.length?`<button class="v14-fin" data-act="v14-fin">Fertig (${ADDED.length})</button>`:`<button class="x" data-act="close-sheet" aria-label="Schließen">${I.x}</button>`;
  sh.innerHTML=`<div class="grab"></div><div class="sheet-h v14-top"><h2>Übung wählen</h2>${fin}</div>
  <div class="search">${I.search}<input class="inp" id="pk-q" placeholder="Suchen: z. B. Bauch, Laufband, Bank …" value="${esc(PICK.q||'')}" data-in="pk-q" autocomplete="off" enterkeyhint="search"></div>
  <div class="chips" style="margin:12px 0 4px">${['Alle',...allGroups()].map(g=>`<button class="chip ${PICK.g===g?'on-lime':''}" data-act="pk-g" data-g="${g}">${g}</button>`).join('')}</div>
  <div class="list foodlist" id="pk-list">${listHtml()}</div>
  <button class="btn ghost block" style="margin:12px 0 4px;height:44px" data-act="cx-new">${I.plus} Eigene Übung erstellen</button>`; mark(); };
IN['pk-q']=el=>{ PICK.q=el.value; const l=$('#pk-list'); if(l){ l.innerHTML=listHtml(); mark(); } };
const add0=A['pk-add'];
A['pk-add']=el=>{ if(PICK.mode==='ed'||!S.active) return add0(el); const eid=el.dataset.id;
  S.active.ex.push({eid,sets:newSets(eid)}); ADDED.push(S.active.ex.length-1); touch('profile'); try{ navigator.vibrate&&navigator.vibrate(8); }catch(_){}
  toast('+ '+EX[eid].n); const sh=$('#sheet-root .sheet'), y=sh?sh.scrollTop:0; const h=sh&&sh.querySelector('.sheet-h'); if(h){ const fb=h.querySelector('.v14-fin,.x'); if(fb) fb.outerHTML=`<button class="v14-fin" data-act="v14-fin">Fertig (${ADDED.length})</button>`; } mark(); if(sh) sh.scrollTop=y; };
A['v14-fin']=()=>closeSheet();
const cs0=window.closeSheet; window.closeSheet=function(){ const r=cs0.apply(this,arguments); if(ADDED.length&&S.active){ const f=ADDED[0]; ADDED=[]; if(A['v12-ex']) A['v12-ex']({dataset:{i:f}}); else renderActive(); } return r; };
})();
