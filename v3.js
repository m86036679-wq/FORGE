/* v3: Einstellungen als eigene Seite, Gewichtsziel-Fokus, Coach auf der Startseite,
   mehrere Essen auf einmal, KI-Aufgaben auf Modelle verteilt, Fragen „Über dich“ */
(function(){
const P=()=>S.profile;
const sv=(d,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
let RT=null; const later=()=>{ clearTimeout(RT); RT=setTimeout(()=>{ try{ renderAll(); }catch(e){} },250); };
const setP=(k,v)=>{ P()[k]=v; touch('profile'); later(); };
const more=()=>P().more||(P().more={});

/* ================= 30 · KI-Aufgaben auf Modelle verteilen ================= */
let TASK='food';
const PREF={ coach:['openai/gpt-oss-120b','llama-3.3-70b-versatile','qwen/qwen3.8-27b','openai/gpt-oss-20b'],
  food:['openai/gpt-oss-20b','qwen/qwen3.8-27b','llama-3.1-8b-instant','openai/gpt-oss-120b'] };
const pick0=window.aiPickModels;
window.aiPickModels=function(vision){ const L=pick0.apply(this,arguments); if(vision) return L; const pr=PREF[TASK]||[]; return [...pr.filter(m=>L.includes(m)),...L.filter(m=>!pr.includes(m))].slice(0,5); };
const gj0=window.groqJSON;
window.groqJSON=function(content,vision){ const s=String(typeof content==='string'?content:JSON.stringify(content||''));
  TASK=vision?'photo':/FORGE-Coach/.test(s)?'coach':'food';
  if(TASK==='coach'&&typeof content==='string'){ const p=P(); const len=p.coachLen==='long'?'ausführlicher (bis 8 Sätze oder Stichpunkte)':'kurz (maximal 4 Sätze oder 4 Stichpunkte)';
    content=content.replace('kurz (maximal 4 Sätze oder 4 Stichpunkte)',len).replace('Antworte immer auf Deutsch,','Antworte immer auf Deutsch, im Ton '+(p.coachTone==='sach'?'sachlich und direkt':'locker und motivierend')+','); }
  return gj0.call(this,content,vision); };
// Coach kennt die Zusatzinfos
const cc0=window.coachCtx;
window.coachCtx=function(){ const o=cc0.apply(this,arguments); const m=more(); const L={diet:'ernaehrungsweise',sleep:'schlaf',place:'trainingsort',dur:'zeit_pro_training_min',focus:'hauptfokus',limits:'einschraenkungen',dislike:'mag_nicht_essen'};
  const x={}; Object.keys(L).forEach(k=>{ if(m[k]) x[L[k]]=m[k]; }); if(Object.keys(x).length) o.profil.mehr=x; const g=goalInfo(); if(g) o.gewichtsziel={trend_kg:g.trend,tempo_kg_woche:g.rate,soll_kg_woche:g.soll,noch_kg:g.left}; return o; };

/* ================= 35 · Gewichtsziel ================= */
const SOLL={cut:-0.5,maintain:0,bulk:0.25};
function goalInfo(){ const p=P(); const w=trendOf(weights()); if(!w.length) return null; const last=w[w.length-1];
  const lim=parseKey(last.d); lim.setDate(lim.getDate()-21); const lk=dkey(lim); const pts=w.filter(x=>x.d>=lk);
  let rate=null; if(pts.length>=3){ const t0=+parseKey(pts[0].d); const xs=pts.map(x=>(+parseKey(x.d)-t0)/864e5), ys=pts.map(x=>x.t); const mx=xs.reduce((a,b)=>a+b)/xs.length, my=ys.reduce((a,b)=>a+b)/ys.length;
    const num=xs.reduce((a,x,i)=>a+(x-mx)*(ys[i]-my),0), den=xs.reduce((a,x)=>a+(x-mx)**2,0); if(den>0&&xs[xs.length-1]>=6) rate=num/den*7; }
  const soll=p.pace!=null&&p.pace!==''&&isFinite(+p.pace)?+p.pace:SOLL[p.goal]??0;
  const target=+p.goalKg>0?+p.goalKg:null; const left=target!=null?target-last.t:null;
  let eta=null; if(left!=null&&rate&&Math.sign(rate)===Math.sign(left)&&Math.abs(left)>0.2){ const wk=left/rate; if(wk<104){ const d=new Date(); d.setDate(d.getDate()+Math.round(wk*7)); eta=d; } }
  const span=(+parseKey(last.d)-+parseKey(w[0].d))/864e5;
  return {w,last,trend:r1(last.t),rate:rate==null?null:Math.round(rate*100)/100,soll,target,left:left==null?null:r1(left),eta,span,n:w.length}; }
function weekId(){ const d=new Date(); const j=new Date(d.getFullYear(),0,1); return d.getFullYear()+'-'+Math.ceil(((d-j)/864e5+j.getDay()+1)/7); }
function suggestion(g){ const p=P(); if(p.adapt||!g||g.rate==null||g.span<14||g.n<6||p.adjSeen===weekId()) return 0;
  if(p.goal==='maintain'){ const c=+p.goalKg>0?+p.goalKg:g.trend; if(Math.abs(g.trend-c)<1) return 0; }
  const diff=g.rate-g.soll; if(Math.abs(diff)<0.15) return 0; let k=-Math.round(diff*7700/7/50)*50; k=Math.max(-300,Math.min(300,k)); return Math.abs(k)>=100?k:0; }
const tg0=window.targets;
window.targets=function(p=S.profile){ const t=tg0.apply(this,arguments); const a=+((p||{}).kcalAdj)||0; if(a&&!(p||{}).adapt){ t.kcal=Math.max(1200,t.kcal+a); t.carbs=Math.max(0,Math.round((t.kcal-t.protein*4-t.fat*9)/4)); } return t; };
function spark(g){ const pts=g.w.slice(-40); if(pts.length<2) return ''; const W=300,H=70; const vals=pts.flatMap(x=>[x.kg,x.t]); if(g.target!=null&&Math.abs(g.target-g.trend)<6) vals.push(g.target);
  const lo=Math.min(...vals)-.3, hi=Math.max(...vals)+.3; const X=i=>4+i*(W-8)/(pts.length-1), Y=v=>H-4-(v-lo)/(hi-lo)*(H-8);
  const line=pts.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x.t).toFixed(1)).join(' ');
  const dots=pts.map((x,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(x.kg).toFixed(1)}" r="2" class="gd"/>`).join('');
  const tl=g.target!=null&&g.target>=lo&&g.target<=hi?`<line x1="0" x2="${W}" y1="${Y(g.target).toFixed(1)}" y2="${Y(g.target).toFixed(1)}" class="gt"/>`:'';
  const band=P().goal==='maintain'?(()=>{ const c=g.target??g.trend; const a=Y(Math.min(hi,c+1)), b=Y(Math.max(lo,c-1)); return `<rect x="0" width="${W}" y="${a.toFixed(1)}" height="${Math.max(0,b-a).toFixed(1)}" class="gb"/>`; })():'';
  return `<svg class="g-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Gewichtstrend">${band}${tl}${dots}<path d="${line}" class="gl"/></svg>`; }
const fmtD=d=>d.toLocaleDateString('de-DE',{day:'numeric',month:'short'});
const sgn=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('de-DE',{maximumFractionDigits:2});
function goalCard(){ const p=P(), g=goalInfo(); const lab={cut:'Abnehmen',maintain:'Gewicht halten',bulk:'Muskelaufbau'}[p.goal]||'Ziel';
  const weighed=(S.body.w||[]).some(x=>x.d===today());
  const rem=p.weighRem!==false&&!weighed&&new Date().getHours()<14?`<button class="g-rem" data-act="w-log">${sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',16)} Heute noch nicht gewogen – am besten morgens</button>`:'';
  if(!g||g.n<2) return `<div class="card g-card"><div class="g-h"><span class="lab">${lab}</span><button class="link" data-act="v3-set-open" data-p="goal">Ziel ändern</button></div><p class="g-empty">Wiege dich ein paar Mal pro Woche. Ab zwei Messungen siehst du hier deinen Trend und wann du dein Ziel erreichst.</p><button class="btn ghost block" data-act="w-log">Gewicht eintragen</button>${rem}</div>`;
  let main='', sub=''; const r=g.rate;
  if(p.goal==='maintain'){ const c=g.target??g.trend, inb=Math.abs(g.trend-c)<1; main=inb?'Im Zielbereich':'Außerhalb ±1 kg'; sub=`Ziel ${r1(c).toLocaleString('de-DE')} kg ± 1 kg`; }
  else if(g.left!=null){ main=Math.abs(g.left)<0.3?'Ziel erreicht':`noch ${Math.abs(g.left).toLocaleString('de-DE')} kg`; sub=`Ziel ${g.target.toLocaleString('de-DE')} kg${g.eta?' · voraussichtlich '+fmtD(g.eta):''}`; }
  else { main=r==null?'Trend folgt':`${sgn(r)} kg/Woche`; sub='Kein Zielgewicht gesetzt'; }
  const pace=r==null?`<span>Tempo ab 1 Woche Daten</span>`:`<span>Tempo <b>${sgn(r)}</b> kg/Wo.</span><span>Soll <b>${sgn(g.soll)}</b> kg/Wo.</span>`;
  const k=suggestion(g);
  const sug=k?`<div class="g-sug"><p><b>Vorschlag: ${k>0?'+':'−'}${Math.abs(k)} kcal pro Tag</b><br>${k<0?'Du kommst langsamer voran als geplant.':'Du bist schneller als geplant – etwas mehr essen schützt Muskeln und Energie.'}</p><div class="grid2"><button class="btn ghost" data-act="v3-adj-no">Nicht jetzt</button><button class="btn coral" data-act="v3-adj" data-k="${k}">Übernehmen</button></div></div>`:'';
  let tip=''; if(p.goal==='bulk'&&r!=null&&r>0.5) tip='Du nimmst schneller zu als nötig. Über 0,5 kg pro Woche ist meist mehr Fett als Muskel.';
  else if(p.goal==='cut'&&r!=null&&r<-(g.trend*0.01)) tip='Sehr schnelles Abnehmen kostet Muskeln. Etwas mehr essen oder langsamer machen.';
  else if(p.goal==='cut') tip='Krafttraining und genug Protein schützen beim Abnehmen deine Muskeln.';
  else if(p.goal==='bulk') tip='Viel Protein und steigende Gewichte im Training machen aus Überschuss Muskeln.';
  return `<div class="card g-card"><div class="g-h"><span class="lab">${lab}</span><button class="link" data-act="v3-set-open" data-p="goal">Ziel ändern</button></div>
    <div class="g-top"><div><b class="g-main">${main}</b><small>${sub}</small></div><div class="g-now"><b class="num">${g.trend.toLocaleString('de-DE')}</b><small>kg Trend</small></div></div>
    ${spark(g)}<div class="g-pace">${pace}</div>${p.adapt?`<p class="g-note">Kalorien passen sich automatisch an deinen Verlauf an.</p>`:''}${sug}${tip?`<p class="g-note">${tip}</p>`:''}${rem}</div>`; }
Object.assign(A,{
 'v3-adj':el=>{ const k=+el.dataset.k; const p=P(); p.kcalAdj=Math.max(-600,Math.min(600,(+p.kcalAdj||0)+k)); p.adjSeen=weekId(); touch('profile'); renderAll(); toast(`Tagesziel jetzt ${fmt(targets().kcal)} kcal`); },
 'v3-adj-no':()=>{ P().adjSeen=weekId(); touch('profile'); renderAll(); }
});

/* ================= 31 · Coach auf der Startseite + 33 · Über dich ================= */
const rh0=window.renderHome;
window.renderHome=function(){ const out=rh0.apply(this,arguments); try{ const h=$('#v-home'); if(!h) return out;
  const old=h.querySelector('.co-ban'); if(old) old.remove();
  const box=document.createElement('div'); box.innerHTML=(AI_OK?`<div class="card co-home"><div class="co-h">${sv('<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',18)}<b>Coach</b><small>kennt deine Ziele und Daten</small></div>
    <form class="co-hbar" data-v3="co"><input class="inp" id="co-home" placeholder="Frag deinen Coach …" autocomplete="off" enterkeyhint="send" maxlength="500" aria-label="Frage an den Coach"><button type="submit" aria-label="Senden">${I.send}</button></form>
    <div class="co-hchips">${COACH_Q.map(q=>`<button class="chip" data-act="v3-coq" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`:'')+goalCard()+moreCard();
  const hey=h.querySelector('.h-hey'); const ref=hey?hey.nextSibling:h.firstChild; [...box.children].forEach(c=>h.insertBefore(c,ref)); }catch(e){ console.error(e); } return out; };
function askCoach(q){ q=(q||'').trim(); if(!q) return; openCoach(); setTimeout(()=>coachAsk(q),60); }
document.addEventListener('submit',e=>{ const f=e.target; if(f&&f.dataset&&f.dataset.v3==='co'){ e.preventDefault(); const i=f.querySelector('input'); const q=i.value; i.value=''; askCoach(q); } });
A['v3-coq']=el=>askCoach(el.dataset.q);
function moreCard(){ const m=more(); const n=Object.keys(m).filter(k=>m[k]).length; if(n>=4||P().moreHide) return '';
  return `<div class="card mo-card"><div><b>Erzähl mir mehr über dich</b><small>7 kurze Fragen, damit Coach und Pläne besser passen</small></div><div class="mo-btns"><button class="btn coral" data-act="v3-set-open" data-p="more">Los</button><button class="link" data-act="v3-more-hide" aria-label="Ausblenden">Später</button></div></div>`; }
A['v3-more-hide']=()=>{ setP('moreHide',1); };

/* ================= 32 · Mehrere Essen auf einmal ================= */
const MG=[[/m(ü|ue)sli|haferflocken|porridge|cornflakes|brötchen|broetchen|toast|marmelade|croissant|joghurt|quark|ei(er)?\b|rührei|kaffee|honig|nutella|smoothie/i,'b'],[/schoko|riegel|chips|keks|gummi|eis\b|kuchen|nüsse|nuss|snack|apfel|banane|obst|proteinriegel|popcorn/i,'s']];
const guess=n=>{ for(const [re,m] of MG) if(re.test(n)) return m; return null; };
const mealSel=(cur,attr)=>`<select class="meal-sel" ${attr} aria-label="Mahlzeit">${MEALS.map(m=>`<option value="${m[0]}" ${m[0]===cur?'selected':''}>${esc(m[1])}</option>`).join('')}</select>`;
const df0=window.drawFoodSheet;
window.drawFoodSheet=function(){ const out=df0.apply(this,arguments); try{ if(!FS) return out; const sh=$('#sheet-root .sheet'); if(!sh) return out; const B=FS.basket||[];
  if(FS.sel&&!FS.editId&&!FS.rc){ const add=sh.querySelector('[data-act="fs-add"]'); if(add&&!sh.querySelector('[data-act="v3-bk-put"]')){ const b=document.createElement('button'); b.className='btn ghost block'; b.style.marginTop='8px'; b.dataset.act='v3-bk-put'; b.innerHTML=`${I.plus} Merken und weiteres Essen wählen${B.length?` (${B.length} gemerkt)`:''}`; add.after(b); if(B.length) add.innerHTML=`${I.plus} Hinzufügen und alle ${B.length+1} speichern`; } }
  if(!FS.sel&&B.length&&!FS.shake&&!(FS.rc&&FS.rpick)){ const seg=sh.querySelector('.seg'); const card=document.createElement('div'); card.className='bk-card';
    card.innerHTML=`<div class="bk-h"><b>Gemerkt (${B.length})</b><small>${fmt(sum(B,x=>x.k*x.g/100))} kcal</small></div>${B.map((x,i)=>`<div class="bk-row"><span class="bk-n"><b>${esc(x.n)}</b><small>${fmt(x.g)} g · ${fmt(x.k*x.g/100)} kcal</small></span>${mealSel(x.meal,`data-v3bk="${i}"`)}<button class="bk-x" data-act="v3-bk-del" data-i="${i}" aria-label="Entfernen">${I.x}</button></div>`).join('')}<button class="btn coral block" data-act="v3-bk-save">Alle ${B.length} speichern</button>`;
    if(seg) seg.after(card); }
  if(FS.ai&&FS.ai.items&&FS.ai.items.length>1){ sh.querySelectorAll('.ai-item').forEach((row,i)=>{ const it=FS.ai.items[i]; if(!it||row.querySelector('.meal-sel')) return; if(!it.meal) it.meal=guess(it.name)||FS.meal; row.insertAdjacentHTML('beforeend',mealSel(it.meal,`data-v3ai="${i}"`)); });
    const chips=sh.querySelector('[data-act="ai-add"]'); const mc=chips&&chips.previousElementSibling; if(mc&&mc.classList.contains('chips')) mc.querySelectorAll('.chip').forEach(c=>c.dataset.v3all='1'); if(chips) chips.innerHTML=`${I.plus} Ausgewählte hinzufügen`; }
 }catch(e){ console.error(e); } return out; };
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains('meal-sel')||!FS) return;
  if(t.dataset.v3bk!=null){ const x=(FS.basket||[])[+t.dataset.v3bk]; if(x) x.meal=t.value; }
  if(t.dataset.v3ai!=null){ const x=FS.ai&&FS.ai.items[+t.dataset.v3ai]; if(x) x.meal=t.value; } });
const fm0=A['fs-meal']; A['fs-meal']=el=>{ const r=fm0(el); if(FS&&FS.ai&&FS.ai.items&&el.dataset.v3all){ FS.ai.items.forEach(x=>x.meal=FS.meal); drawFoodSheet(); } return r; };
const cur=()=>{ const f=FS.sel, g=+FS.g; return g>0?{n:f.n,g,k:f.k,p:f.p,c:f.c,f:f.f,z:zOf(f),meal:FS.meal}:null; };
A['v3-bk-put']=()=>{ const x=cur(); if(!x){ bad($('#fs-g')); return; } (FS.basket=FS.basket||[]).push(x); FS.sel=null; FS.q=''; drawFoodSheet(); toast(`${x.n} gemerkt`); };
A['v3-bk-del']=el=>{ FS.basket.splice(+el.dataset.i,1); drawFoodSheet(); };
function saveBasket(extra){ const L=[...(FS.basket||[]),...(extra?[extra]:[])]; if(!L.length) return; const d=ensureDay(FOOD_DAY); L.forEach(x=>d.food.push({id:rid(),...x})); touch('d'+FOOD_DAY); const t=sum(L,x=>x.k*x.g/100); FS.basket=[]; closeSheet(); renderFood(); toast(`${L.length} Einträge · ${fmt(t)} kcal`); }
A['v3-bk-save']=()=>saveBasket();
const fa0=A['fs-add']; A['fs-add']=el=>{ if(FS&&FS.basket&&FS.basket.length&&FS.sel&&!FS.editId&&!FS.rc){ const x=cur(); if(!x){ bad($('#fs-g')); return; } return saveBasket(x); } return fa0(el); };
const aa0=A['ai-add']; A['ai-add']=el=>{ if(!(FS&&FS.ai&&FS.ai.items&&FS.ai.items.some(x=>x.meal))) return aa0(el); const items=FS.ai.items.filter(x=>x.on&&x.grams>0); if(!items.length){ toast('Nichts ausgewählt'); return; }
  const d=ensureDay(FOOD_DAY); items.forEach(x=>d.food.push({id:rid(),n:x.name,g:r0(x.grams),k:x.kcal/x.grams*100,p:x.protein/x.grams*100,c:x.carbs/x.grams*100,f:x.fat/x.grams*100,z:(x.sugar||0)/x.grams*100,meal:x.meal||FS.meal,ai:true}));
  touch('d'+FOOD_DAY); const t=sum(items,x=>x.kcal); closeSheet(); renderFood(); toast(`${items.length} Einträge · ${fmt(t)} kcal`); };

/* ================= Mahlzeiten umbenennen / ausblenden ================= */
const MDEF=MEALS.map(m=>m[1]);
function applyMeals(){ const nm=P().mealNames||{}; MEALS.forEach((m,i)=>{ m[1]=(nm[m[0]]||'').trim()||MDEF[i]; }); }
applyMeals();
const rf0=window.renderFood;
window.renderFood=function(){ applyMeals(); const out=rf0.apply(this,arguments); try{ const off=P().mealsOff||[]; if(off.length){ const cards=document.querySelectorAll('#v-food .card.mealc'); MEALS.forEach((m,i)=>{ const c=cards[i]; if(c&&off.includes(m[0])&&!c.querySelector('[data-act="meal-toggle"]')) c.style.display='none'; }); } }catch(e){} return out; };

/* ================= Training: Display an, Ton & Haptik ================= */
let WL=null;
async function wake(on){ try{ if(on&&!WL&&'wakeLock' in navigator){ WL=await navigator.wakeLock.request('screen'); WL.addEventListener('release',()=>{ WL=null; }); } else if(!on&&WL){ await WL.release(); WL=null; } }catch(e){} }
const rg0=window.renderGym; window.renderGym=function(){ const out=rg0.apply(this,arguments); wake(!!(S.active&&!S.active.past&&P().wake!==false)); return out; };
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&S.active&&!S.active.past&&P().wake!==false) wake(true); });
try{ const vib=navigator.vibrate&&navigator.vibrate.bind(navigator); navigator.vibrate=function(){ if(P().haptic===false||!vib) return false; return vib.apply(navigator,arguments); }; }catch(e){}
function beep(){ try{ const C=new (window.AudioContext||window.webkitAudioContext)(); [0,.22].forEach(t=>{ const o=C.createOscillator(), g=C.createGain(); o.frequency.value=880; g.gain.setValueAtTime(.0001,C.currentTime+t); g.gain.exponentialRampToValueAtTime(.3,C.currentTime+t+.02); g.gain.exponentialRampToValueAtTime(.0001,C.currentTime+t+.18); o.connect(g).connect(C.destination); o.start(C.currentTime+t); o.stop(C.currentTime+t+.2); }); setTimeout(()=>C.close(),900); }catch(e){} }
const tr0=window.tickRest; window.tickRest=function(){ if(REST.total&&REST.end-Date.now()<=0&&P().restSound) beep(); return tr0.apply(this,arguments); };
const ra0=window.renderActive; window.renderActive=function(){ const out=ra0.apply(this,arguments); if(P().warmTip===false){ const h=document.querySelector('#v-gym .wk-head + .hint, #v-gym p.hint'); if(h&&/Aufwärmsatz/.test(h.textContent)) h.remove(); } return out; };

/* ================= 34 · Einstellungen als eigene Seite ================= */
const IC={ goal:PFI.goal, body:PFI.body, more:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><path d="M12 17h.01"/>', food:PFI.food, train:PFI.train, home:PFI.home, notif:PFI.notif, ai:PFI.ai, app:'<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M10 18.5h4"/>', data:PFI.data, legal:PFI.legal, konto:PFI.konto, tut:PFI.tut||'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/>', ach:PFI.ach||'<circle cx="12" cy="14.5" r="5"/><path d="M8.5 3h7l-2 6.5h-3z"/>' };
const tile=(k,hot)=>`<span class="sp-ic${hot?' hot':''}">${sv(IC[k]||IC.app,17)}</span>`;
const PAGES={
 goal:{t:'Ziel & Gewicht',v:()=>({cut:'Abnehmen',maintain:'Halten',bulk:'Aufbau'})[P().goal]||''},
 body:{t:'Körperdaten',v:()=>P().weight?String(P().weight).replace('.',',')+' kg':''},
 more:{t:'Über dich',v:()=>{ const n=Object.keys(more()).filter(k=>more()[k]).length; return n?n+' von 7':'Neu'; }},
 food:{t:'Ernährung',v:()=>fmt(targets().kcal)+' kcal'},
 train:{t:'Training',v:()=>(P().trainDays||3)+' Tage'},
 home:{t:'Startseite',v:()=>{ const h=P().home||{}; return ['donut','week','train','links','weight'].filter(k=>h[k]!==false).length+' von 5'; }},
 notif:{t:'Mitteilungen',v:()=>('Notification' in window&&Notification.permission==='granted')?'Aktiv':'Aus'},
 ai:{t:'Coach & KI',v:()=>PROXY_OK?(groqKey()?'Eigener Schlüssel':aiLeft()+' frei'):groqKey()?'Eigener Schlüssel':'Aus'},
 app:{t:'App',v:()=>''},
 konto:{t:'Konto & Sync',v:()=>ACC?ACC.n:'Nicht angemeldet'},
 data:{t:'Daten & Backup',v:()=>''},
 tut:{t:'Tutorial',v:()=>''}, ach:{t:'Erfolge',v:()=>''}, legal:{t:'Rechtliches',v:()=>''} };
const GROUPS=[['Du',['goal','body','more']],['Ernährung & Training',['food','train']],['App',['home','notif','ai','app']],['Konto',['konto','data']],['Mehr',['tut','ach','legal']]];
// Suchindex: Seite → Stichworte
const KEYS={goal:'ziel zielgewicht tempo abnehmen halten zunehmen aufbau muskel kalorien automatisch anpassen wiegen erinnerung',body:'name geschlecht alter größe gewicht alltag aktivität',more:'ernährungsweise vegetarisch vegan schlaf trainingsort zeit fokus verletzung einschränkung essen mag nicht',
 food:'protein fett zucker wasser mahlzeiten frühstück mittag abend snack umbenennen ausblenden makros',train:'tage pro woche erfahrung anfänger pause satzpause display bildschirm ton vibration aufwärm',home:'startseite karten donut woche gewicht',notif:'mitteilungen benachrichtigung fazit push',ai:'coach ki ton länge schlüssel limit groq',app:'haptik vibration wochenstart montag sonntag',konto:'konto sync passwort abmelden',data:'backup export löschen daten',legal:'impressum datenschutz rechtliches',tut:'tutorial anleitung',ach:'erfolge abzeichen'};
let SP={stack:[],q:''};
function root(){ let r=$('#setp'); if(!r){ r=document.createElement('div'); r.id='setp'; r.setAttribute('role','dialog'); r.setAttribute('aria-modal','true'); r.setAttribute('aria-label','Einstellungen'); (document.getElementById('screen')||document.body).appendChild(r); } return r; }
function row(k){ const p=PAGES[k]; return `<button class="sp-row" data-act="v3-set-go" data-p="${k}">${tile(k,k==='konto')}<span class="sp-l">${p.t}</span><span class="sp-v">${esc(p.v())}</span><i class="sp-ch">${I.chevR}</i></button>`; }
function mainHtml(){ const nm=ACC?ACC.n:(P().name||'FORGE'); const q=SP.q.trim().toLowerCase();
  const list=q?Object.keys(PAGES).filter(k=>(PAGES[k].t+' '+(KEYS[k]||'')).toLowerCase().includes(q)):null;
  return `<header class="sp-top"><button class="sp-back" data-act="v3-set-close" aria-label="Schließen">${I.chevL}</button><h1>Einstellungen</h1></header>
  <label class="sp-search">${sv('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',17)}<input id="sp-q" type="search" placeholder="Einstellung suchen" value="${esc(SP.q)}" autocomplete="off" aria-label="Einstellung suchen"></label>
  ${list?(list.length?`<div class="sp-grp">${list.map(row).join('')}</div>`:`<p class="sp-none">Nichts gefunden.</p>`):`
  <button class="sp-head" data-act="v3-set-go" data-p="konto"><span class="sp-av">${esc(nm.charAt(0).toUpperCase())}</span><span class="sp-ht"><b>${esc(nm)}</b><small>${ACC?(ACC.last?'Synchronisiert '+agoTxt(ACC.last):'Angemeldet'):'Ohne Konto · nur auf diesem Gerät'}</small></span><i class="sp-ch">${I.chevR}</i></button>
  <div class="sp-sum"><div><b class="num">${fmt(targets().kcal)}</b><small>kcal/Tag</small></div><div><b class="num">${targets().protein} g</b><small>Protein</small></div><div><b class="num">${P().trainDays||3}×</b><small>Training/Wo.</small></div></div>
  ${GROUPS.map(([g,ks])=>`<p class="sp-gl">${g}</p><div class="sp-grp">${ks.map(row).join('')}</div>`).join('')}`}`; }
// Bausteine
const seg=(k,opts,cur,sub)=>`<div class="sp-seg" role="group">${opts.map(([v,l])=>`<button class="${String(cur)===String(v)?'on':''}" data-act="v3-s" data-k="${k}" data-v="${v}" ${sub?`data-sub="${sub}"`:''}>${l}</button>`).join('')}</div>`;
const item=(l,ctl,hint)=>`<div class="sp-item"><div class="sp-il"><span>${l}</span>${hint?`<small>${hint}</small>`:''}</div>${ctl}</div>`;
const itemB=(l,ctl,hint)=>`<div class="sp-item col"><div class="sp-il"><span>${l}</span>${hint?`<small>${hint}</small>`:''}</div>${ctl}</div>`;
const tog=(k,on,sub)=>`<button class="sp-tog ${on?'on':''}" role="switch" aria-checked="${on}" data-act="v3-t" data-k="${k}" ${sub?`data-sub="${sub}"`:''}><i></i></button>`;
const step=(k,v,st,min,max,unit,fmtv,sub)=>`<div class="sp-step"><button data-act="v3-n" data-k="${k}" data-d="${-st}" data-min="${min}" data-max="${max}" ${sub?`data-sub="${sub}"`:''} aria-label="Weniger">−</button><b class="num">${v==null||v===''?'Auto':(fmtv?fmtv(v):String(v).replace('.',','))}<small>${unit}</small></b><button data-act="v3-n" data-k="${k}" data-d="${st}" data-min="${min}" data-max="${max}" ${sub?`data-sub="${sub}"`:''} aria-label="Mehr">+</button></div>`;
const txt=(k,v,ph,sub)=>`<input class="inp sp-txt" data-v3t="${k}" ${sub?`data-sub="${sub}"`:''} value="${esc(v||'')}" placeholder="${ph}" maxlength="120">`;
const grp=(h,inner)=>`${h?`<p class="sp-gl">${h}</p>`:''}<div class="sp-grp pad">${inner}</div>`;
function pageHtml(k){ const p=P(), T=targets(), m=more(); let b='';
  if(k==='goal'){ const g=goalInfo();
    b=grp('Ziel',itemB('Was willst du?',seg('goal',[['cut','Abnehmen'],['maintain','Halten'],['bulk','Aufbau']],p.goal))
      +item(p.goal==='maintain'?'Gewicht halten bei':'Zielgewicht',step('goalKg',+p.goalKg>0?+p.goalKg:null,0.5,30,300,' kg'),p.goal==='maintain'?'Bereich ±1 kg':'')
      +(p.goal!=='maintain'?itemB('Tempo pro Woche',seg('pace',(p.goal==='cut'?[['-0.25','−0,25'],['-0.5','−0,5'],['-0.75','−0,75'],['-1','−1']]:[['0.15','+0,15'],['0.25','+0,25'],['0.4','+0,4'],['0.5','+0,5']]).map(([v,l])=>[v,l+' kg']),p.pace==null?String(SOLL[p.goal]):String(p.pace)),p.goal==='cut'?'Empfohlen: 0,5 kg':'Empfohlen: 0,25 kg'):''))
     +grp('Kalorien',item('Tagesziel',`<b class="sp-val num">${fmt(T.kcal)} kcal</b>`,'Grundumsatz '+fmt(T.bmr)+' · Alltag '+fmt(T.tdee))
      +item('Automatisch anpassen',tog('adapt',!!p.adapt),'Nutzt deinen echten Gewichtsverlauf statt Formel')
      +(!p.adapt&&+p.kcalAdj?item('Manuelle Korrektur',`<span class="sp-val">${p.kcalAdj>0?'+':'−'}${Math.abs(p.kcalAdj)} kcal <button class="link" data-act="v3-s" data-k="kcalAdj" data-v="0">Zurücksetzen</button></span>`):''))
     +grp('Wiegen',item('Erinnerung auf der Startseite',tog('weighRem',p.weighRem!==false),'Wenn du morgens noch nicht gewogen hast')
      +`<button class="sp-act" data-act="w-log">Gewicht jetzt eintragen</button>`)
     +(g&&g.n>=2?`<p class="sp-hint">Trend ${g.trend.toLocaleString('de-DE')} kg${g.rate!=null?' · '+sgn(g.rate)+' kg pro Woche':''}${g.eta?' · Ziel voraussichtlich '+fmtD(g.eta):''}</p>`:''); }
  else if(k==='body'){ b=grp('',itemB('Name',txt('name',p.name,'Dein Name'))+item('Geschlecht',seg('sex',[['m','Männlich'],['f','Weiblich']],p.sex))
      +item('Alter',step('age',p.age,1,12,100,' J.'))+item('Größe',step('height',p.height,1,120,230,' cm'))+item('Gewicht heute',step('weight',p.weight,0.1,30,300,' kg',v=>(+v).toFixed(1).replace('.',',')),'Wird als Messung für heute gespeichert'))
     +grp('Alltag ohne Training',ACT.map(a=>`<button class="sp-opt ${a[0]==p.activity?'on':''}" data-act="v3-s" data-k="activity" data-v="${a[0]}"><b>${a[1]}</b><small>${a[2]}</small></button>`).join('')); }
  else if(k==='more'){ b=`<p class="sp-hint top">Optional. Damit passen Coach, Tipps und Pläne besser zu dir.</p>`
     +grp('Ernährung',itemB('Ernährungsweise',seg('diet',[['alles','Alles'],['vegetarisch','Vegetarisch'],['vegan','Vegan'],['pescetarisch','Fisch']],m.diet,'more'))+itemB('Was isst du nicht gern?',txt('dislike',m.dislike,'z. B. Pilze, Fisch','more')))
     +grp('Alltag',itemB('Schlaf pro Nacht',seg('sleep',[['<6','< 6 h'],['6-7','6–7 h'],['7-8','7–8 h'],['8+','8+ h']],m.sleep,'more')))
     +grp('Training',itemB('Wo trainierst du?',seg('place',[['gym','Studio'],['home','Zuhause'],['beides','Beides']],m.place,'more'))+itemB('Zeit pro Training',seg('dur',[['30','30'],['45','45'],['60','60'],['90','90+']].map(([v,l])=>[v,l+' min']),m.dur,'more'))
      +itemB('Was ist dir am wichtigsten?',seg('focus',[['kraft','Kraft'],['muskeln','Muskeln'],['ausdauer','Ausdauer'],['gesundheit','Gesundheit']],m.focus,'more'))+itemB('Verletzungen oder Einschränkungen',txt('limits',m.limits,'z. B. Knie, Schulter, Rücken','more'))); }
  else if(k==='food'){ const off=p.mealsOff||[], nm=p.mealNames||{};
    b=grp('Tagesziele',item('Kalorien',`<b class="sp-val num">${fmt(T.kcal)}</b>`,'Änderst du unter Ziel & Gewicht')
      +item('Protein',step('protKg',+p.protKg>0?+p.protKg:null,0.1,1.2,2.5,' g/kg',v=>(+v).toFixed(1).replace('.',',')),'= '+T.protein+' g am Tag · leer = automatisch')
      +item('Fett',step('fatPct',+p.fatPct||28,1,20,40,' %'),'= '+T.fat+' g · Rest Kohlenhydrate '+T.carbs+' g')
      +item('Zucker max.',step('sugarMax',+p.sugarMax||null,5,10,150,' g'),'leer = 10 % der Kalorien')+item('Wasser',step('waterGoal',p.waterGoal||2500,250,1000,5000,' ml')))
     +grp('Mahlzeiten',MEALS.map((mm,i)=>`<div class="sp-item"><input class="inp sp-txt sm" data-v3meal="${mm[0]}" value="${esc(nm[mm[0]]||'')}" placeholder="${esc(MDEF[i])}" maxlength="20" aria-label="Name für ${esc(MDEF[i])}">${tog(mm[0],!off.includes(mm[0]),'meal')}</div>`).join('')+`<p class="sp-hint in">Namen ändern oder leere Mahlzeiten ausblenden.</p>`); }
  else if(k==='train'){ b=grp('Plan',itemB('Trainingstage pro Woche',seg('trainDays',[1,2,3,4,5,6].map(n=>[n,n]),+p.trainDays||3))+itemB('Erfahrung',seg('level',[['low','Anfänger'],['mid','Fortgeschritten'],['pro','Profi']],p.level||'mid'),'Steuert, wie viel Hilfe die App im Training zeigt'))
     +grp('Während des Trainings',item('Satzpause',step('rest',p.rest||90,15,15,600,' s',v=>v>=60?Math.floor(v/60)+':'+String(v%60).padStart(2,'0'):v))+item('Ton bei Pausenende',tog('restSound',!!p.restSound))
      +item('Display bleibt an',tog('wake',p.wake!==false),'Bildschirm geht während des Trainings nicht aus')+item('Aufwärm-Tipp anzeigen',tog('warmTip',p.warmTip!==false))); }
  else if(k==='home'){ const h=p.home||{}; const HS=[['donut','Makro-Donut'],['week','Kalorien der Woche'],['train','Training'],['links','Tagesfazit & Statistik'],['weight','Körpergewicht']];
    b=grp('Karten auf der Startseite',HS.map(([kk,l])=>item(l,tog(kk,h[kk]!==false,'home'))).join('')+item('Hinweis „Über dich“',tog('moreHide',!p.moreHide))); }
  else if(k==='notif'){ b=`<div class="sp-legacy">${pushBlock()}</div><p class="sp-hint">Das Tagesfazit kommt abends als Mitteilung. Funktioniert nur in der App vom Homescreen. Die Wiege-Erinnerung erscheint auf der Startseite.</p>`; }
  else if(k==='ai'){ const own=groqKey();
    b=grp('Coach',itemB('Tonfall',seg('coachTone',[['locker','Locker'],['sach','Sachlich']],p.coachTone||'locker'))+itemB('Antworten',seg('coachLen',[['short','Kurz'],['long','Ausführlich']],p.coachLen||'short')))
     +grp('KI-Nutzung',item('Heute übrig',`<b class="sp-val num">${own?'∞':aiLeft()+' / '+AI_LIMIT}</b>`,own?'Eigener Schlüssel, ohne Tageslimit':'Coach und Essen-Schätzung zusammen'))
     +`<button class="sp-act" data-act="v3-ai-key">${own?'Eigenen KI-Schlüssel ändern':'Eigenen KI-Schlüssel eintragen'}</button>`; }
  else if(k==='app'){ b=grp('',item('Vibration',tog('haptic',p.haptic!==false))+itemB('Woche beginnt am',seg('weekStart',[['mon','Montag'],['sun','Sonntag']],p.weekStart||'mon')))+`<p class="sp-hint">FORGE · Version 3</p>`; }
  else if(k==='konto'){ b=ACC?grp('',item('Angemeldet als',`<b class="sp-val">${esc(ACC.n)}</b>`)+item('Zuletzt synchronisiert',`<span class="sp-val">${ACC.last?agoTxt(ACC.last):'noch nicht'}</span>`))
      +`<button class="sp-act" data-act="acc-sync">Jetzt synchronisieren</button><button class="sp-act" data-act="v2-pw">Passwort ändern</button><button class="sp-act red" data-act="acc-out">Abmelden</button><p class="sp-hint">Deine Daten werden auf dem Gerät verschlüsselt, bevor sie gespeichert werden.</p>`
     :`<p class="sp-hint top">Mit Konto sind deine Daten auf jedem Gerät da und verschlüsselt gesichert.</p><button class="sp-act" data-act="v3-login">Anmelden oder Konto erstellen</button>`; }
  else if(k==='data'){ b=`<button class="sp-act" data-act="bk-export">Backup als Datei sichern</button><label class="sp-act">Backup laden<input type="file" accept="application/json,.json" id="v3-bk" hidden></label><p class="sp-hint">Das Backup enthält alle deine Daten.</p><button class="sp-act red" data-act="wipe">Alle Daten auf diesem Gerät löschen</button>`; }
  else if(k==='legal'){ const h=pfPageHtml('legal'); const mm=h.match(/<div class="pf-body">([\s\S]*)<\/div>/); b=`<div class="sp-legal">${mm?mm[1]:''}</div>`; }
  return `<header class="sp-top"><button class="sp-back" data-act="v3-set-back" aria-label="Zurück">${I.chevL}</button><h1>${PAGES[k].t}</h1></header><div class="sp-body">${b}</div>`; }
function draw(dir){ const r=root(); const k=SP.stack[SP.stack.length-1]; const keep=r.scrollTop; r.innerHTML=`<div class="sp-pg ${dir||''}">${k?pageHtml(k):mainHtml()}</div>`; r.scrollTop=dir?0:keep;
  const q=$('#sp-q'); if(q) q.addEventListener('input',()=>{ SP.q=q.value; const pos=q.selectionStart; draw(); const n=$('#sp-q'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} } });
  const bk=$('#v3-bk'); if(bk) bk.onchange=ev=>{ const f=ev.target.files[0]; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ try{ const o=JSON.parse(rd.result); if(!o||!o.days||!o.profile) throw 0; confirmSheet('Backup laden?','Deine aktuellen Daten werden durch das Backup ersetzt.','Laden',()=>{ S={...S,...o,profile:{...DEF_PROFILE,...o.profile}}; const now=Date.now(); S.meta={profile:now}; Object.keys(S.days).forEach(x=>S.meta['d'+x]=now); Object.keys(S.meta).forEach(x=>touch(x)); renderAll(); draw(); toast('Backup geladen'); },false); }catch(e){ toast('Datei ist kein FORGE-Backup'); } }; rd.readAsText(f); }; }
function openSet(k){ SP={stack:k&&PAGES[k]?[k]:[],q:''}; const r=root(); draw(); requestAnimationFrame(()=>r.classList.add('on')); document.documentElement.classList.add('sp-open'); }
function closeSet(){ const r=$('#setp'); if(!r) return; r.classList.remove('on'); document.documentElement.classList.remove('sp-open'); setTimeout(()=>{ if(!r.classList.contains('on')) r.innerHTML=''; },320); try{ renderAll(); }catch(e){} }
const MAPK={konto:'konto',body:'body',goal:'goal',food:'food',train:'train',home:'home',notif:'notif',ai:'ai',data:'data',legal:'legal'};
const sw0=window.showWelcome; window.showWelcome=function(){ closeSet(); return sw0.apply(this,arguments); };
window.openProfile=function(start){ closeSheet(); setTimeout(()=>openSet(MAPK[start]||null),start?0:0); };
const num=v=>v===''||v==null?null:+v;
Object.assign(A,{
 'v3-set-open':el=>openSet(el.dataset.p),
 'v3-set-close':()=>closeSet(),
 'v3-set-go':el=>{ const k=el.dataset.p; if(k==='tut'){ closeSet(); setTimeout(()=>A['pf-go']({dataset:{p:'tut'}}),300); return; } if(k==='ach'){ A['pf-go']({dataset:{p:'ach'}}); return; } SP.stack.push(k); draw('fwd'); },
 'v3-set-back':()=>{ if(SP.stack.length){ SP.stack.pop(); draw('back'); } else closeSet(); },
 'v3-s':el=>{ const k=el.dataset.k, sub=el.dataset.sub; let v=el.dataset.v;
   if(sub==='more'){ const m=more(); m[k]=m[k]===v?'':v; touch('profile'); draw(); later(); return; }
   if(['trainDays','activity','kcalAdj'].includes(k)) v=+v; if(k==='pace') v=+v;
   if(k==='goal'){ const p=P(); p.goal=v; p.pace=null; p.adjSeen=''; touch('profile'); draw(); later(); return; }
   setP(k,v); draw(); },
 'v3-t':el=>{ const k=el.dataset.k, sub=el.dataset.sub, p=P();
   if(sub==='home'){ p.home={...(p.home||{})}; p.home[k]=p.home[k]===false; touch('profile'); }
   else if(sub==='meal'){ const off=new Set(p.mealsOff||[]); off.has(k)?off.delete(k):off.add(k); p.mealsOff=[...off]; touch('profile'); }
   else if(k==='moreHide'){ p.moreHide=p.moreHide?0:1; touch('profile'); }
   else { const defOn=['weighRem','wake','warmTip','haptic'].includes(k); const curv=defOn?p[k]!==false:!!p[k]; p[k]=!curv; if(k==='adapt'&&p.adapt) p.kcalAdj=0; touch('profile'); }
   later(); draw(); },
 'v3-n':el=>{ const k=el.dataset.k, d=+el.dataset.d, mn=+el.dataset.min, mx=+el.dataset.max, p=P(); const defs={goalKg:p.weight||75,protKg:p.goal==='cut'?2:p.goal==='bulk'?1.8:1.6,sugarMax:50};
   let v=num(p[k]); if(v==null||(k==='goalKg'&&!(v>0))||(k==='protKg'&&!(v>0))||(k==='sugarMax'&&!(v>0))) v=defs[k]??mn; else v=v+d; v=Math.round(Math.max(mn,Math.min(mx,v))*100)/100;
   if(k==='weight'){ logWeight(v); later(); draw(); return; } setP(k,v); draw(); },
 'v3-ai-key':()=>openSheet(`<div class="sheet-h"><h2>Eigener KI-Schlüssel</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${I.x}</button></div>
   <div class="field"><label for="v3-key">Schlüssel von console.groq.com</label><input class="inp" id="v3-key" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="gsk_…" value="${esc(groqKey())}"></div>
   <p class="hint" style="margin:-4px 0 14px">Optional. Bleibt nur auf diesem Gerät. Mit eigenem Schlüssel gibt es kein Tageslimit. Leer lassen = App-KI nutzen.</p><button class="btn coral block" data-act="v3-ai-save">Speichern</button>`),
 'v3-ai-save':()=>{ const v=($('#v3-key').value||'').trim(); if(v&&!/^gsk_[A-Za-z0-9]{20,}$/.test(v)){ bad($('#v3-key')); toast('Das sieht nicht nach einem Groq-Schlüssel aus'); return; } try{ v?localStorage.setItem('forge.groq',v):localStorage.removeItem('forge.groq'); }catch(e){} AI_OK=!!SAMPLE||!!groqKey()||PROXY_OK; closeSheet(); draw(); toast(v?'Schlüssel gespeichert':'Schlüssel entfernt'); },
 'v3-login':()=>{ closeSet(); setTimeout(()=>showWelcome(),320); }
});
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.dataset) return;
  if(t.dataset.v3t){ const k=t.dataset.v3t, v=t.value.trim().slice(0,120); if(t.dataset.sub==='more'){ more()[k]=v; touch('profile'); } else setP(k,v); }
  if(t.dataset.v3meal){ const p=P(); p.mealNames={...(p.mealNames||{}),[t.dataset.v3meal]:t.value.trim().slice(0,20)}; touch('profile'); applyMeals(); later(); } });
// Wischen vom linken Rand = zurück
(function(){ let sx=null, sy=0; document.addEventListener('touchstart',e=>{ const r=$('#setp.on'); if(!r||!r.contains(e.target)) return; const t=e.touches[0]; sx=t.clientX<28?t.clientX:null; sy=t.clientY; },{passive:true});
  document.addEventListener('touchend',e=>{ if(sx==null) return; const t=e.changedTouches[0]; if(t.clientX-sx>70&&Math.abs(t.clientY-sy)<60) A['v3-set-back'](); sx=null; },{passive:true}); })();
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('#setp.on')&&!$('#sheet-root.open')) A['v3-set-back'](); });
})();
