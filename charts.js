/* Interaktive Balkendiagramme: Antippen hebt den Balken hervor, Rest tritt zurück, Details klappen auf */
(function(){
const UNIT={'#FF6B59':['kcal','Ø pro Tag'],'#4C9BE8':['g Protein','Ø pro Tag'],'#B48CFF':['g Zucker','Ø pro Tag'],'#14213D':['Trainings','in dieser Woche']};
let CID=0; const META={};
const orig=window.barsSvg;
if(typeof orig==='function') window.barsSvg=function(vals,labels,color,target,o={}){
  const id='ic'+(++CID); META[id]={vals,labels,color,target,unit:(UNIT[color]||['',''])};
  let s=orig(vals,labels,color,target,o);
  let i=0; s=s.replace(/<rect ([^>]*class="gbar")/g,(m,a)=>`<rect data-i="${i++}" ${a}`);
  s=s.replace('<svg ','<svg data-ichart="'+id+'" ');
  return `<div class="ichart">${s}<div class="ich-info" hidden></div></div>`; };
const fmtN=v=>typeof fmt==='function'?fmt(v):String(Math.round(v));
function info(id,i){ const M=META[id]; if(!M) return ''; const v=M.vals[i], p=i>0?M.vals[i-1]:null, [u,sub]=M.unit, max=Math.max(...M.vals), nz=M.vals.filter(x=>x>0);
  const avg=nz.length?nz.reduce((a,b)=>a+b,0)/nz.length:0; const rows=[];
  if(M.target){ const d=Math.round(v-M.target); rows.push(['Ziel',fmtN(M.target)+' '+u,d===0?'genau getroffen':(d>0?'+':'−')+fmtN(Math.abs(d))+' '+(d>0?'drüber':'drunter')]); }
  if(p!=null&&p>0) { const ch=Math.round((v-p)/p*100); rows.push(['Vorwoche',fmtN(p)+' '+u,(ch>=0?'+':'−')+Math.abs(ch)+' %']); }
  if(avg) rows.push(['Durchschnitt',fmtN(avg)+' '+u, v>=avg?'über Schnitt':'unter Schnitt']);
  const tag=v===max&&v>0?'<span class="ich-tag">Bester Wert</span>':'';
  let lab=String(M.labels[i]||''); if(!lab){ for(let j=i;j>=0;j--){ const m=String(M.labels[j]||'').match(/^(\d+)\.(\d+)\.$/); if(m){ const now=new Date(); const d=new Date(now.getFullYear(),+m[2]-1,+m[1]); if(d>now) d.setFullYear(d.getFullYear()-1); d.setDate(d.getDate()+7*(i-j)); lab=d.getDate()+'.'+(d.getMonth()+1)+'.'; break; } } }
  if(/^\d+\.\d+\.$/.test(lab)) lab='Woche ab '+lab;
  return `<div class="ich-h"><div><small>${esc(lab)}${lab?' · ':''}${sub}</small><b>${fmtN(v)} <span>${u}</span></b></div>${tag}</div>${rows.map(r=>`<div class="ich-r"><span>${r[0]}</span><span>${r[1]}</span><em>${r[2]}</em></div>`).join('')}`; }
function select(svg,i){ const box=svg.closest('.ichart'), pan=box&&box.querySelector('.ich-info'); const cur=svg.dataset.sel;
  svg.querySelectorAll('rect.gbar').forEach(r=>r.classList.remove('sel','dim'));
  if(cur===String(i)){ delete svg.dataset.sel; svg.classList.remove('has-sel'); if(pan){ pan.hidden=true; pan.innerHTML=''; } return; }
  svg.dataset.sel=i; svg.classList.add('has-sel'); svg.querySelectorAll('rect.gbar').forEach(r=>r.classList.add(r.dataset.i===String(i)?'sel':'dim'));
  if(pan){ pan.innerHTML=info(svg.dataset.ichart,+i); pan.hidden=false; } }
document.addEventListener('click',e=>{ const svg=e.target.closest&&e.target.closest('svg[data-ichart]'); if(!svg) return; e.stopPropagation();
  const r=svg.getBoundingClientRect(), bars=[...svg.querySelectorAll('rect.gbar')]; if(!bars.length) return;
  const x=e.clientX; let best=0,bd=1e9; bars.forEach((b,k)=>{ const bb=b.getBoundingClientRect(); const c=bb.left+bb.width/2; const d=Math.abs(c-x); if(d<bd){bd=d;best=k;} });
  select(svg,bars[best].dataset.i); },true);

/* Startseite: Woche – Verbrannt / Gegessen, Balken antippen = Tagesdetails */
let WMODE='burn', WSEL=null;
const origHome=window.renderHome;
if(typeof origHome==='function') window.renderHome=function(){ const out=origHome.apply(this,arguments); try{ weekCard(); }catch(e){ console.error(e); } return out; };
function days7(){ const a=[]; for(let i=6;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); a.push(dkey(d)); } return a; }
function weekCard(){ const old=document.querySelector('#v-home .h-week'); if(!old) return;
  const WDN=['So','Mo','Di','Mi','Do','Fr','Sa'], WDL=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'], t=today(), days=days7();
  const burn=WMODE==='burn';
  const v=days.map(k=>Math.round(burn?sum(getDay(k).workouts||[],w=>+w.kcal||0):sum(getDay(k).food||[],entryK)));
  const TG=targets(); const goal=burn?0:(TG.kcal||0); const tot=v.reduce((a,b)=>a+b,0), logged=v.filter(x=>x>0);
  const mx=Math.max(...v,goal,1)*1.05, BH=96;
  const headR=burn?(()=>{ const n=days.reduce((a,k)=>a+(getDay(k).workouts||[]).length,0); return n?n+' Training'+(n>1?'s':''):'Noch kein Training'; })():(logged.length?'Ø '+fmt(tot/logged.length)+' kcal':'Noch nichts eingetragen');
  let det='';
  if(WSEL!=null){ const k=days[WSEL], d=getDay(k), dn=WDL[parseKey(k).getDay()];
    if(burn){ const ws=d.workouts||[];
      det=`<div class="wk-det"><div class="ich-h"><div><small>${dn}${k===t?' · heute':''}</small><b>${fmt(v[WSEL])} <span>kcal verbrannt</span></b></div></div>${ws.length?ws.map(w=>`<div class="ich-r"><span>${esc(w.name||'Training')}</span><span>${Math.max(1,Math.round((w.dur||0)/60))} min · ${(w.ex||[]).length} Übung${(w.ex||[]).length===1?'':'en'}</span><em>${fmt(w.kcal||0)} kcal</em></div>`).join(''):'<div class="ich-r"><span>Ruhetag</span><span></span><em>–</em></div>'}<div class="ich-r"><span>Gegessen</span><span>${fmt(sum(d.food||[],entryK))} kcal</span><em>Bilanz ${fmt(sum(d.food||[],entryK)-v[WSEL])}</em></div></div>`; }
    else { const f=d.food||[], P=Math.round(sum(f,entryP)), C=Math.round(sum(f,x=>typeof entryC==='function'?entryC(x):0)), Z=Math.round(sum(f,entryZ)); const diff=Math.round(v[WSEL]-goal);
      det=`<div class="wk-det"><div class="ich-h"><div><small>${dn}${k===t?' · heute':''}</small><b>${fmt(v[WSEL])} <span>kcal gegessen</span></b></div><span class="ich-tag">${goal?(diff>0?'+':'−')+fmt(Math.abs(diff))+' zum Ziel':''}</span></div><div class="ich-r"><span>Protein</span><span>${P} g</span><em>${TG.protein?Math.round(P/TG.protein*100)+' % vom Ziel':''}</em></div><div class="ich-r"><span>Zucker</span><span>${Z} g</span><em></em></div><div class="ich-r"><span>Einträge</span><span>${f.length}</span><em><button class="link" data-act="wk-open" data-k="${k}">Tag öffnen</button></em></div></div>`; } }
  const html=`<div class="card h-week ih-week"><div class="between"><span class="w">Diese Woche</span><span class="lab">${headR}</span></div>
   <div class="wk-seg"><button class="${burn?'on':''}" data-act="wk-mode" data-m="burn">Verbrannt</button><button class="${burn?'':'on'}" data-act="wk-mode" data-m="eat">Gegessen</button></div>
   <div class="wb-tot"><span class="kc">${fmt(burn?tot:(logged.length?tot/logged.length:0))}</span><span class="lab">${burn?'kcal durch Training':'kcal Ø pro Tag'}</span></div>
   <div class="cols${WSEL!=null?' has-sel':''}" style="position:relative">${goal?`<i class="wk-goal" style="bottom:${(goal/mx*BH+22).toFixed(0)}px"></i>`:''}${days.map((k,i)=>{ const h=v[i]?Math.max(10,v[i]/mx*BH):5, td=k===t, cl=(v[i]?'on':'')+(td?' today':'')+(WSEL===i?' sel':WSEL!=null?' dim':''); return `<button class="col" data-act="wk-sel" data-i="${i}" aria-label="${WDL[parseKey(k).getDay()]}: ${fmt(v[i])} kcal"><span class="bx" style="height:${BH+16}px">${v[i]?`<em class="wb-v">${fmt(v[i])}</em>`:''}<span class="${cl}" style="height:${h.toFixed(0)}px"></span></span><small class="${td?'today':''}">${WDN[parseKey(k).getDay()]}</small></button>`; }).join('')}</div>${det}</div>`;
  old.outerHTML=html; }
Object.assign(A,{
  'wk-mode':el=>{ WMODE=el.dataset.m; WSEL=null; weekCard(); },
  'wk-sel':el=>{ const i=+el.dataset.i; WSEL=WSEL===i?null:i; weekCard(); },
  'wk-open':el=>{ if(typeof FOOD_DAY!=='undefined') FOOD_DAY=el.dataset.k; go('food'); }
});
})();
