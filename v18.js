/* v18: Ausführungs-Animation pro Bewegungsart mit arbeitenden Muskeln und Tipps */
(function(){
const st=document.createElement('style'); st.textContent=
'.v18{background:rgba(255,255,255,.04);border-radius:20px;padding:14px;margin:0 0 16px}.v18 svg{display:block;width:100%;height:auto}'+
'.v18-m{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 8px}.v18-m span{font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:99px;background:rgba(255,107,89,.14);color:#FF8A7C}.v18-m span.s{background:rgba(255,255,255,.07);color:var(--tx3)}'+
'.v18 ul{margin:0;padding-left:18px;font-size:14px;line-height:1.5;color:var(--tx2,var(--tx))}.v18 h3{margin:0 0 8px;font-size:15px}';
document.head.appendChild(st);
const L={t:50,ua:28,fa:26,th:40,sh:40};
const P={ /* root: f=Fuß fest, h=Hüfte fest; A/B: Winkel in Grad (0=nach unten, 90=nach vorn, 180=nach oben) */
 push_h:{r:'h',x:150,y:118,A:{t:-90,ua:178,fa:180,th:80,sh:0},B:{t:-90,ua:35,fa:170,th:80,sh:0},hot:['ua','fa'],bench:1,load:'bar',m:['Brust','Trizeps','vordere Schulter'],tip:['Schulterblätter zusammen und runter','Stange langsam zur unteren Brust','Füße fest am Boden, Po bleibt auf der Bank']},
 chest_iso:{r:'h',x:150,y:118,A:{t:-90,ua:178,fa:180,th:80,sh:0},B:{t:-90,ua:100,fa:115,th:80,sh:0},hot:['ua'],bench:1,load:'db',m:['Brust'],s:['vordere Schulter'],tip:['Arme leicht gebeugt lassen','Bewegung wie eine große Umarmung','Langsam öffnen, bis du die Dehnung spürst']},
 dip:{r:'h',x:120,y:96,A:{t:8,ua:2,fa:0,th:10,sh:-30,y:0},B:{t:22,ua:-62,fa:8,th:10,sh:-30,y:24},hot:['ua','fa'],m:['Trizeps','Brust'],s:['vordere Schulter'],tip:['Oberkörper leicht nach vorn','Runter, bis die Oberarme waagerecht sind','Schultern weg von den Ohren']},
 push_v:{r:'f',x:120,y:186,A:{t:0,ua:178,fa:180,th:0,sh:0},B:{t:0,ua:45,fa:168,th:0,sh:0},hot:['ua','fa'],load:'bar',m:['Schultern','Trizeps'],s:['oberer Rücken'],tip:['Bauch und Po fest, kein Hohlkreuz','Stange nah am Gesicht vorbei nach oben','Oben Arme fast ganz strecken']},
 side_delt:{r:'f',x:120,y:186,A:{t:0,ua:4,fa:6,th:0,sh:0},B:{t:0,ua:88,fa:92,th:0,sh:0},hot:['ua'],load:'db',m:['seitliche Schulter'],tip:['Arme leicht gebeugt, nur bis Schulterhöhe','Ellbogen führen die Bewegung','Langsam runter, nicht schwingen']},
 rear_delt:{r:'f',x:120,y:186,A:{t:60,ua:0,fa:0,th:12,sh:-8},B:{t:60,ua:-78,fa:-80,th:12,sh:-8},hot:['ua'],load:'db',m:['hintere Schulter'],s:['oberer Rücken'],tip:['Oberkörper vorgebeugt, Rücken gerade','Arme seitlich nach hinten-oben','Oben kurz halten']},
 pull_v:{r:'h',x:118,y:132,A:{t:-4,ua:176,fa:178,th:88,sh:2},B:{t:-10,ua:20,fa:160,th:88,sh:2},hot:['ua','t'],cable:[175,20],m:['Latissimus','Bizeps'],s:['hintere Schulter'],tip:['Brust raus, Schultern runterziehen','Stange zur oberen Brust ziehen','Oben ganz lang werden lassen']},
 pull_h:{r:'h',x:96,y:140,A:{t:-6,ua:88,fa:90,th:88,sh:60},B:{t:-14,ua:-35,fa:80,th:88,sh:60},hot:['ua','t'],cable:[200,108],m:['Rücken','Latissimus','Bizeps'],tip:['Rücken gerade, nicht nach hinten kippen','Ellbogen eng am Körper nach hinten','Schulterblätter am Ende zusammen']},
 squat:{r:'f',x:118,y:186,A:{t:0,ua:90,fa:90,th:0,sh:0},B:{t:38,ua:90,fa:90,th:96,sh:-28},hot:['th'],load:'db',m:['Beinstrecker','Po'],s:['Beinbeuger','unterer Rücken'],tip:['Knie zeigen in Richtung Zehen','Mindestens bis die Oberschenkel waagerecht sind','Fersen bleiben am Boden, Brust raus']},
 hinge:{r:'f',x:120,y:186,A:{t:0,ua:0,fa:0,th:0,sh:0},B:{t:72,ua:-4,fa:-4,th:22,sh:-6},hot:['th','t'],load:'bar',m:['Beinbeuger','Po','unterer Rücken'],tip:['Rücken bleibt gerade – nie rund','Hüfte nach hinten schieben','Stange nah an den Beinen führen']},
 lunge:{r:'f',x:140,y:186,A:{t:0,ua:0,fa:0,th:10,sh:0,th2:-12,sh2:-14},B:{t:4,ua:0,fa:0,th:88,sh:-4,th2:-16,sh2:-92},hot:['th'],load:'db',m:['Beinstrecker','Po'],s:['Beinbeuger'],tip:['Großer Schritt, Oberkörper aufrecht','Hinteres Knie fast bis zum Boden','Vorderes Knie bleibt über dem Fuß']},
 glute:{r:'f',x:150,y:186,A:{t:-72,ua:0,fa:0,th:-118,sh:-12},B:{t:-96,ua:0,fa:0,th:-96,sh:-12},hot:['th'],m:['Po'],s:['Beinbeuger'],tip:['Oben Po fest anspannen','Kinn leicht zur Brust','Nicht ins Hohlkreuz drücken']},
 quad_iso:{r:'h',x:110,y:140,A:{t:-6,ua:10,fa:60,th:90,sh:4},B:{t:-6,ua:10,fa:60,th:90,sh:86},hot:['th'],seat:1,m:['Beinstrecker'],tip:['Oben kurz halten','Langsam ablassen','Rücken an der Lehne']},
 ham_iso:{r:'h',x:110,y:140,A:{t:-6,ua:10,fa:60,th:90,sh:84},B:{t:-6,ua:10,fa:60,th:90,sh:-12},hot:['sh'],seat:1,m:['Beinbeuger'],tip:['Ganz durchbeugen','Langsam zurück','Hüfte bleibt unten']},
 calf:{r:'f',x:120,y:186,A:{t:0,ua:0,fa:0,th:0,sh:0,y:0},B:{t:0,ua:0,fa:0,th:0,sh:0,y:-12},hot:['sh'],m:['Waden'],tip:['Ganz hoch auf die Zehenspitzen','Oben kurz halten','Unten die Dehnung mitnehmen']},
 biceps:{r:'f',x:120,y:186,A:{t:0,ua:4,fa:4,th:0,sh:0},B:{t:0,ua:10,fa:158,th:0,sh:0},hot:['fa','ua'],load:'db',m:['Bizeps'],s:['Unterarme'],tip:['Ellbogen bleiben am Körper','Nicht mit dem Oberkörper schwingen','Langsam runter']},
 triceps:{r:'f',x:120,y:186,A:{t:6,ua:-6,fa:150,th:0,sh:0},B:{t:6,ua:-6,fa:2,th:0,sh:0},hot:['fa','ua'],cable:[140,30],m:['Trizeps'],tip:['Oberarme bleiben fest am Körper','Unten ganz strecken','Nur der Unterarm bewegt sich']},
 core:{r:'h',x:140,y:178,A:{t:-90,ua:-60,fa:-60,th:132,sh:-36},B:{t:-52,ua:-20,fa:-20,th:132,sh:-36},hot:['t'],floor:1,m:['Bauch'],tip:['Unterer Rücken bleibt am Boden','Ausatmen beim Hochrollen','Nicht am Kopf ziehen']},
 cardio:{r:'h',x:120,y:110,A:{t:10,ua:-35,fa:70,th:32,sh:-10,th2:-28,sh2:-75},B:{t:10,ua:40,fa:120,th:-28,sh:-75,th2:32,sh2:-10},hot:['th','sh'],m:['Beine','Herz-Kreislauf'],tip:['Gleichmäßiges Tempo','Locker atmen','Steigung erhöht die Belastung']}
};
const rad=d=>d*Math.PI/180, vec=(a,l)=>[Math.sin(rad(a))*l,Math.cos(rad(a))*l];
function pose(p,k){ const A=p.A,B=p.B, g=n=>{ const a=A[n]!=null?A[n]:0, b=B[n]!=null?B[n]:a; return a+(b-a)*k; };
  const t=g('t'),ua=g('ua'),fa=g('fa'),th=g('th'),sh=g('sh'),th2=A.th2!=null?g('th2'):th,sh2=A.sh2!=null?g('sh2'):sh,dy=g('y');
  let hip,knee,ank; const tv=vec(t,L.th), sv=vec(sh,L.sh);
  if(p.r==='f'){ ank=[p.x,p.y+dy]; knee=[ank[0]-sv[0],ank[1]-sv[1]]; hip=[knee[0]-tv[0],knee[1]-tv[1]]; }
  else { hip=[p.x,p.y+dy]; knee=[hip[0]+tv[0],hip[1]+tv[1]]; ank=[knee[0]+sv[0],knee[1]+sv[1]]; }
  const two=A.th2!=null; const k2=two?[hip[0]+vec(th2,L.th)[0],hip[1]+vec(th2,L.th)[1]]:knee, a2=two?[k2[0]+vec(sh2,L.sh)[0],k2[1]+vec(sh2,L.sh)[1]]:ank;
  const sho=[hip[0]+Math.sin(rad(t))*L.t,hip[1]-Math.cos(rad(t))*L.t], head=[hip[0]+Math.sin(rad(t))*(L.t+14),hip[1]-Math.cos(rad(t))*(L.t+14)];
  const el=[sho[0]+vec(ua,L.ua)[0],sho[1]+vec(ua,L.ua)[1]], ha=[el[0]+vec(fa,L.fa)[0],el[1]+vec(fa,L.fa)[1]];
  return {hip,knee,ank,k2,a2,sho,head,el,ha}; }
function cap(a,b,r1,r2){ const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, ux=dx/l, uy=dy/l, nx=-uy, ny=ux, f=v=>v.toFixed(1);
  return `M${f(a[0]+nx*r1)},${f(a[1]+ny*r1)}L${f(b[0]+nx*r2)},${f(b[1]+ny*r2)}A${r2},${r2} 0 0 0 ${f(b[0]-nx*r2)},${f(b[1]-ny*r2)}L${f(a[0]-nx*r1)},${f(a[1]-ny*r1)}A${r1},${r1} 0 0 0 ${f(a[0]+nx*r1)},${f(a[1]+ny*r1)}Z`; }
const LOAD={push_h:{chest:1,triceps:.7,delt:.6},chest_iso:{chest:1,delt:.5,biceps:.2},dip:{triceps:1,chest:.7,delt:.5},push_v:{delt:1,triceps:.7,chest:.25,abs:.3},
 side_delt:{delt:1,lats:.2,forearm:.2},rear_delt:{delt:.9,lats:.55,lowback:.3},pull_v:{lats:1,biceps:.7,forearm:.4,delt:.3},pull_h:{lats:1,biceps:.6,delt:.5,lowback:.3,forearm:.3},
 squat:{quads:1,glutes:.8,hams:.3,lowback:.4,abs:.3,calves:.2},hinge:{hams:1,glutes:.9,lowback:.8,forearm:.4,lats:.3},lunge:{quads:1,glutes:.8,hams:.4,calves:.25},glute:{glutes:1,hams:.5,lowback:.2},
 quad_iso:{quads:1},ham_iso:{hams:1,calves:.3},calf:{calves:1},biceps:{biceps:1,forearm:.5,delt:.15},triceps:{triceps:1,forearm:.2},core:{abs:1},cardio:{quads:.7,hams:.6,calves:.7,glutes:.5}};
const mix=(a,b,t)=>{ const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)); const A=h(a),B=h(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
function draw(p,k){ const q=pose(p,k), key=Object.keys(P).find(x=>P[x]===p), Ld=LOAD[key]||{};
  const ang=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI; /* 0=nach unten */
  const NEAR='#C3CCDD', FAR='#8A96B2';
  const lv=(m,leg)=>{ const v=Ld[m]||0; if(!v) return 0; let c=.22+.78*k; if(key==='cardio') c=leg===2?1-k:k; if(key==='calf'||key==='core'||key==='quad_iso'||key==='ham_iso'||key==='biceps'||key==='triceps') c=.15+.85*k; return v*c; };
  const col=(I,far)=>mix('#F4B4A8','#9E1B14',Math.min(1,I))+'';
  const musc=(a,b,r1,r2,side,m,far,from=0,to=1,leg)=>{ const I=lv(m,leg); if(I<.04) return ''; const d=ang(a,b), fr=[Math.cos(d*Math.PI/180),-Math.sin(d*Math.PI/180)].map(v=>v*side);
    const A=[a[0]+(b[0]-a[0])*from+fr[0]*r1*.42,a[1]+(b[1]-a[1])*from+fr[1]*r1*.42], B=[a[0]+(b[0]-a[0])*to+fr[0]*r2*.42,a[1]+(b[1]-a[1])*to+fr[1]*r2*.42];
    return `<path d="${cap(A,B,r1*.6,r2*.6)}" fill="${col(I)}" fill-opacity="${(far?.55:.35+.65*Math.min(1,I*1.2)).toFixed(2)}"/>`; };
  const dot=(c,r,m,far)=>{ const I=lv(m); if(I<.04) return ''; return `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${col(I)}" fill-opacity="${(far?.55:.35+.65*Math.min(1,I*1.2)).toFixed(2)}"/>`; };
  let s='<defs><linearGradient id="v18f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2C3C63" stop-opacity="0"/><stop offset="1" stop-color="#2C3C63" stop-opacity=".6"/></linearGradient><linearGradient id="v18l" x1="0" x2="1"><stop offset="0" stop-color="#F4B4A8"/><stop offset="1" stop-color="#9E1B14"/></linearGradient></defs>';
  s+='<rect x="0" y="150" width="240" height="40" fill="url(#v18f)"/><line x1="10" y1="190" x2="230" y2="190" stroke="#3A4A70" stroke-width="2"/>';
  if(p.bench) s+=`<rect x="66" y="${p.y+8}" width="118" height="9" rx="4.5" fill="#33446E"/><rect x="118" y="${p.y+17}" width="10" height="${186-p.y-17}" rx="3" fill="#2C3C63"/>`;
  if(p.seat) s+=`<rect x="78" y="${p.y+8}" width="54" height="9" rx="4.5" fill="#33446E"/><rect x="74" y="${p.y-62}" width="9" height="70" rx="4.5" fill="#33446E"/><rect x="100" y="${p.y+17}" width="8" height="${186-p.y-17}" rx="3" fill="#2C3C63"/>`;
  if(p.cable) s+=`<line x1="${q.ha[0].toFixed(1)}" y1="${q.ha[1].toFixed(1)}" x2="${p.cable[0]}" y2="${p.cable[1]}" stroke="#5A6B95" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="${p.cable[0]}" cy="${p.cable[1]}" r="3.5" fill="#5A6B95"/>`;
  const foot=(a,far)=>`<path d="${cap(a,[a[0]+13,a[1]+2],4.5,3.5)}" fill="${far?FAR:NEAR}"/>`;
  const two=p.A.th2!=null;
  const arm=(far)=>{ const w=far?.9:1; return `<path d="${cap(q.sho,q.el,6.5*w,5.5*w)}" fill="${far?FAR:NEAR}"/><path d="${cap(q.el,q.ha,5.5*w,4*w)}" fill="${far?FAR:NEAR}"/>`+musc(q.sho,q.el,6.5*w,5.5*w,1,'biceps',far,.15,.85)+musc(q.sho,q.el,6.5*w,5.5*w,-1,'triceps',far,.1,.85)+musc(q.el,q.ha,5.5*w,4*w,1,'forearm',far,.05,.6)+dot(q.sho,6.5*w,'delt',far); };
  const leg=(hip,kn,an,far,li)=>{ const w=far?.92:1; return `<path d="${cap(hip,kn,10*w,7*w)}" fill="${far?FAR:NEAR}"/><path d="${cap(kn,an,7*w,4.5*w)}" fill="${far?FAR:NEAR}"/>`+foot(an,far)+musc(hip,kn,10*w,7*w,1,'quads',far,.1,.9,li)+musc(hip,kn,10*w,7*w,-1,'hams',far,.12,.9,li)+musc(kn,an,7*w,4.5*w,-1,'calves',far,.08,.6,li); };
  s+=arm(1)+leg(q.hip,two?q.k2:q.knee,two?q.a2:q.ank,1,2);
  const neck=[q.sho[0]+(q.head[0]-q.sho[0])*.45,q.sho[1]+(q.head[1]-q.sho[1])*.45];
  s+=`<path d="${cap(q.hip,q.sho,11,13)}" fill="${NEAR}"/><path d="${cap(q.sho,neck,4.5,4.5)}" fill="${NEAR}"/><circle cx="${q.head[0].toFixed(1)}" cy="${q.head[1].toFixed(1)}" r="10.5" fill="${NEAR}"/>`;
  s+=musc(q.hip,q.sho,11,13,1,'chest',0,.55,.95)+musc(q.hip,q.sho,11,13,1,'abs',0,.08,.55)+musc(q.hip,q.sho,11,13,-1,'lats',0,.45,.95)+musc(q.hip,q.sho,11,13,-1,'lowback',0,.05,.45);
  const gl=(()=>{ const d=ang(q.hip,q.sho)*Math.PI/180; return [q.hip[0]-Math.cos(d)*7,q.hip[1]+Math.sin(d)*7]; })(); s+=dot(gl,8,'glutes',0);
  s+=leg(q.hip,q.knee,q.ank,0,1)+arm(0)+`<circle cx="${q.ha[0].toFixed(1)}" cy="${q.ha[1].toFixed(1)}" r="4.5" fill="${NEAR}"/>`;
  if(p.load==='bar') s+=`<rect x="${(q.ha[0]-3).toFixed(1)}" y="${(q.ha[1]-16).toFixed(1)}" width="6" height="32" rx="3" fill="#E8E4DA"/><rect x="${(q.ha[0]-5.5).toFixed(1)}" y="${(q.ha[1]-13).toFixed(1)}" width="11" height="6" rx="2" fill="#5A6B95"/><rect x="${(q.ha[0]-5.5).toFixed(1)}" y="${(q.ha[1]+7).toFixed(1)}" width="11" height="6" rx="2" fill="#5A6B95"/>`;
  if(p.load==='db') s+=`<rect x="${(q.ha[0]-9).toFixed(1)}" y="${(q.ha[1]-2.5).toFixed(1)}" width="18" height="5" rx="2.5" fill="#E8E4DA"/><rect x="${(q.ha[0]-11).toFixed(1)}" y="${(q.ha[1]-5.5).toFixed(1)}" width="5" height="11" rx="2" fill="#5A6B95"/><rect x="${(q.ha[0]+6).toFixed(1)}" y="${(q.ha[1]-5.5).toFixed(1)}" width="5" height="11" rx="2" fill="#5A6B95"/>`;
  s+='<text x="14" y="18" font-size="9" fill="#A3AEC4" font-family="system-ui">Belastung</text><rect x="62" y="11" width="60" height="7" rx="3.5" fill="url(#v18l)"/><text x="126" y="18" font-size="9" fill="#A3AEC4" font-family="system-ui">stark</text>';
  return s; }
function patOf(eid){ const m=META[eid]&&META[eid][1]; if(P[m]) return m; const ex=EX[eid]; if(ex&&ex.t==='cardio') return 'cardio'; if(ex&&ex.g==='Core') return 'core'; return null; }
let RAF=0;
function mount(box,key){ const p=P[key], svg=box.querySelector('svg'); cancelAnimationFrame(RAF);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches; const t0=performance.now(), per=key==='cardio'?900:2600;
  const frame=now=>{ if(!document.body.contains(svg)) return; const ph=((now-t0)%per)/per; const k=key==='cardio'?(1-Math.cos(ph*2*Math.PI))/2:(ph<.45?(1-Math.cos(ph/.45*Math.PI))/2:(1+Math.cos((ph-.45)/.55*Math.PI))/2);
    svg.innerHTML=draw(p,k); RAF=requestAnimationFrame(frame); };
  if(still){ svg.innerHTML=draw(p,1); return; } RAF=requestAnimationFrame(frame); }
function block(eid){ const key=patOf(eid); if(!key) return ''; const p=P[key];
  return `<div class="v18" data-k="${key}"><h3>So geht's</h3><svg viewBox="0 0 240 200" role="img" aria-label="Animation der Ausführung von ${esc(EX[eid].n)}"></svg>
  <div class="v18-m">${p.m.map(x=>`<span>${x}</span>`).join('')}${(p.s||[]).map(x=>`<span class="s">${x}</span>`).join('')}</div>
  <ul>${p.tip.map(x=>`<li>${x}</li>`).join('')}</ul></div>`; }
const os0=window.openExStats;
window.openExStats=function(id){ const r=os0.apply(this,arguments); setTimeout(()=>{ const sh=$('#sheet-root .sheet'); if(!sh||sh.querySelector('.v18')) return; const h=block(id); if(!h) return;
  const head=sh.querySelector('.sheet-h'); if(head) head.insertAdjacentHTML('afterend',h); else sh.insertAdjacentHTML('afterbegin',h); const b=sh.querySelector('.v18'); mount(b,b.dataset.k); },30); return r; };
window.__v18={P,draw};
})();
