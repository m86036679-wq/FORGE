/* v6: Freunde & Battles – Gruppen per Code, Rangliste, Battles pro Übung, Challenges */
(function(){
const KVB='https://kvs.ix.workers.dev/forge-sync-v1/';
const sv=(d,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.6 0 4.2 1.7 4.6 4.5"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',share:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'};
const P=()=>S.profile; const groups=()=>P().groups||(P().groups=[]);
const b64u=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0));
const rnd=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
const KEYS={}; async function gkey(g){ if(!KEYS[g.id]) KEYS[g.id]=await crypto.subtle.importKey('raw',ub64(g.k),{name:'AES-GCM'},false,['encrypt','decrypt']); return KEYS[g.id]; }
const idI=g=>'fg'+g.id+'i', idM=(g,m)=>'fg'+g.id+'m'+m;
async function put(id,obj,g){ return kvPut(id,await encJSON(await gkey(g),obj)); }
async function get(id,g){ const t=await kvGet(id); if(!t) return null; try{ return await decJSON(await gkey(g),t); }catch(e){ return null; } }
const myName=()=>(ACC&&ACC.n)||P().name||'Ich';

/* ---------- eigene Werte berechnen ---------- */
const e1=(kg,r)=>kg>0&&r>0?kg*(1+Math.min(r,15)/30):0;
const work=s=>(s||[]).filter(x=>!x.w&&(x.done!==false));
function myStats(){ const W=allWorkouts(), wk=weekKeys(), wkSet=new Set(wk); const lim=new Date(); lim.setDate(lim.getDate()-28); const l28=dkey(lim);
  const ex={}, days=new Set(); let vol=0, sets=0;
  W.slice().reverse().forEach(w=>{ const inWk=wkSet.has(w.day); if(inWk) days.add(w.day);
    (w.ex||[]).forEach(e=>{ const X=EX[e.eid]; if(!X||X.t==='cardio'||X.t==='time') return; const ss=work(e.sets); if(!ss.length) return;
      const o=ex[e.eid]||(ex[e.eid]={n:X.n,v:0,b:0,first:null,best4:0,dv:{}});
      let best=0, v=0; ss.forEach(s=>{ const kg=+s.kg||0, r=+s.reps||0; v+=(X.t==='bw'?Math.max(kg,0)+ (P().weight||75):kg)*r; best=Math.max(best,e1(X.t==='bw'?kg+(P().weight||75):kg,r)); });
      if(o.first==null) o.first=best; o.b=Math.max(o.b,best); if(w.day>=l28) o.best4=Math.max(o.best4,best);
      if(inWk){ o.v+=v; vol+=v; sets+=ss.length; }
      const lim2=new Date(); lim2.setDate(lim2.getDate()-14); if(w.day>=dkey(lim2)) o.dv[w.day]=(o.dv[w.day]||0)+Math.round(v); }); });
  Object.keys(ex).forEach(k=>{ const o=ex[k]; o.p=o.first>0&&o.best4>0?Math.round((o.best4/o.first-1)*1000)/10:0; o.v=Math.round(o.v); o.b=Math.round(o.b*10)/10; delete o.first; delete o.best4; });
  const ps=Object.values(ex).filter(o=>o.p!==0).map(o=>o.p); const prog=ps.length?Math.round(ps.reduce((a,b)=>a+b,0)/ps.length*10)/10:0;
  return {n:myName(),t:Date.now(),wk:wk[0],days:days.size,vol:Math.round(vol),sets,prog,streak:typeof streak==='function'?streak():0,ex}; }

/* ---------- Sync ---------- */
const CACHE={}; let PUB=0;
async function publish(g,force){ const me=myStats(); me.ch=(g.ch||[]).filter(c=>Date.now()-c.s<14*864e5); const sig=JSON.stringify([me.days,me.vol,me.sets,me.prog,me.n,me.ch.length,Object.keys(me.ex).length]);
  if(!force&&g.sig===sig&&Date.now()-(g.pub||0)<6*36e5) return; await put(idM(g,g.mid),me,g); g.sig=sig; g.pub=Date.now(); touch('profile'); }
async function load(g,force){ const c=CACHE[g.id]; if(!force&&c&&Date.now()-c.t<5*6e4) return c;
  let idx=await get(idI(g),g); const known=new Set([...(g.known||[]),g.mid]); if(idx&&Array.isArray(idx.m)) idx.m.forEach(x=>known.add(x));
  const list=[...known]; if(!idx||!idx.m||idx.m.length<list.length||idx.n!==g.n){ try{ await put(idI(g),{n:g.n,m:list},g); }catch(e){} }
  g.known=list; const docs=await Promise.all(list.map(m=>m===g.mid?Promise.resolve(myStats()):get(idM(g,m),g).catch(()=>null)));
  const mem=list.map((m,i)=>docs[i]?{...docs[i],id:m,me:m===g.mid}:null).filter(Boolean);
  const me=mem.find(x=>x.me); if(me) me.ch=g.ch||[];
  const out={t:Date.now(),mem}; CACHE[g.id]=out; return out; }
async function syncAll(){ for(const g of groups()){ try{ await publish(g); }catch(e){} } }
setTimeout(()=>{ if(groups().length) syncAll(); },4000);
const fw0=A['w-finish']; if(fw0) A['w-finish']=(...a)=>{ const r=fw0(...a); const ok=$('#fin-ok'); if(ok){ const h=ok.onclick; ok.onclick=(ev)=>{ const x=h&&h(ev); setTimeout(()=>{ groups().forEach(g=>{ g.sig=''; }); syncAll(); },800); return x; }; } return r; };

/* ---------- Gruppen anlegen / beitreten ---------- */
const code=g=>`${g.id}.${g.k}`;
function inviteText(g){ return `Komm in meine FORGE-Gruppe „${g.n}“ und lass uns battlen! Öffne FORGE › Freunde › Beitreten und gib diesen Code ein:\n${code(g)}\n\n${location.origin}/#join=${code(g)}`; }
async function createGroup(name){ const g={id:rnd(6),k:rnd(16),n:name.slice(0,30),mid:rnd(6),ch:[],known:[]}; groups().push(g); touch('profile'); try{ await put(idI(g),{n:g.n,m:[g.mid]},g); await publish(g,true); }catch(e){ toast('Keine Verbindung – Gruppe wird später geteilt'); } return g; }
async function joinGroup(c){ const m=String(c||'').trim().match(/([A-Za-z0-9_-]{8})\.([A-Za-z0-9_-]{22})/); if(!m) throw {msg:'Der Code stimmt nicht. Er sieht so aus: abcd1234.xxxxxxxxxxxxxxxxxxxxxx'};
  if(groups().some(g=>g.id===m[1])) throw {msg:'Du bist schon in dieser Gruppe.'};
  const g={id:m[1],k:m[2],n:'Gruppe',mid:rnd(6),ch:[],known:[]}; const idx=await get(idI(g),g); if(!idx) throw {msg:'Gruppe nicht gefunden. Prüf den Code oder deine Verbindung.'};
  g.n=String(idx.n||'Gruppe').slice(0,30); g.known=[...(idx.m||[]),g.mid]; groups().push(g); touch('profile');
  await put(idI(g),{n:g.n,m:g.known},g); await publish(g,true); return g; }

/* ---------- Seite ---------- */
let V={g:null,tab:'rank',metric:'days',eid:null,em:'v'};
function root(){ let r=$('#grp'); if(!r){ r=document.createElement('div'); r.id='grp'; r.setAttribute('role','dialog'); r.setAttribute('aria-modal','true'); r.setAttribute('aria-label','Freunde'); (document.getElementById('screen')||document.body).appendChild(r); } return r; }
const head=(t,back)=>`<header class="sp-top"><button class="sp-back" data-act="${back}" aria-label="Zurück">${I.chevL}</button><h1>${esc(t)}</h1></header>`;
const fmtV=v=>v>=10000?(Math.round(v/100)/10).toLocaleString('de-DE')+' t':fmt(v)+' kg';
const pct=v=>(v>0?'+':'')+String(v).replace('.',',')+' %';
function listHtml(){ const G=groups();
  return head('Freunde & Battles','v6-close')+`<p class="sp-hint top">Vergleiche dich mit Freunden: pro Übung, nach Trainingstagen oder nach Fortschritt. Gewicht und Essen bleiben privat.</p>
  ${G.length?`<div class="sp-grp">${G.map((g,i)=>`<button class="sp-row" data-act="v6-open" data-i="${i}"><span class="sp-ic hot">${sv(IC.users,17)}</span><span class="sp-l">${esc(g.n)}</span><span class="sp-v">${(g.known||[]).length||1} ${((g.known||[]).length||1)===1?'Person':'Personen'}</span><i class="sp-ch">${I.chevR}</i></button>`).join('')}</div>`:''}
  <p class="sp-gl">Neue Gruppe</p><div class="sp-grp pad"><div class="sp-item col"><div class="sp-il"><span>Gruppe erstellen</span><small>Du bekommst einen Code zum Teilen.</small></div><div class="v6-row"><input class="inp" id="v6-name" placeholder="z. B. Gym-Jungs" maxlength="30"><button class="btn coral" data-act="v6-create">Erstellen</button></div></div>
  <div class="sp-item col"><div class="sp-il"><span>Mit Code beitreten</span><small>Den Code bekommst du von einem Freund.</small></div><div class="v6-row"><input class="inp" id="v6-code" placeholder="Code einfügen" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn ghost" data-act="v6-join">Beitreten</button></div></div></div>`; }
function rankRows(mem,val,fmtv,unit){ const s=mem.slice().sort((a,b)=>val(b)-val(a)); const mx=Math.max(1,...s.map(val));
  return s.map((m,i)=>`<div class="v6-rk ${m.me?'me':''}"><span class="v6-no">${i===0&&val(m)>0?sv(IC.crown,16):i+1}</span><span class="v6-nm">${esc(m.n)}${m.me?' <small>(du)</small>':''}</span><span class="v6-bar"><i style="width:${Math.max(3,val(m)/mx*100)}%"></i></span><b class="num">${fmtv(val(m))}</b></div>`).join('')||'<p class="sp-hint">Noch keine Daten.</p>'; }
function shared(mem){ const cnt={}; mem.forEach(m=>Object.keys(m.ex||{}).forEach(k=>{ cnt[k]=(cnt[k]||0)+1; })); return Object.keys(cnt).filter(k=>cnt[k]>=2||mem.length===1).sort((a,b)=>cnt[b]-cnt[a]); }
const chVal=(m,c)=>{ const dv=((m.ex||{})[c.e]||{}).dv||{}; const s=dkey(new Date(c.s)); const e=dkey(new Date(c.s+7*864e5)); return Object.keys(dv).filter(d=>d>=s&&d<e).reduce((a,d)=>a+dv[d],0); };
function allCh(mem){ const L=[]; mem.forEach(m=>(m.ch||[]).forEach(c=>{ if(c.to&&mem.some(x=>x.id===c.to)) L.push({...c,from:m.id}); })); return L.sort((a,b)=>b.s-a.s); }
function groupHtml(D){ const g=V.g, mem=D.mem; const tabs=[['rank','Rangliste'],['ex','Übungen'],['ch','Challenges']];
  let b=`<div class="sp-seg v6-tabs">${tabs.map(([k,l])=>`<button class="${V.tab===k?'on':''}" data-act="v6-tab" data-t="${k}">${l}</button>`).join('')}</div>`;
  if(V.tab==='rank'){ const M=[['days','Trainings'],['vol','Volumen'],['prog','Fortschritt']];
    const f={days:[m=>m.wk===D.mem.find(x=>x.me).wk?m.days:0,v=>v+'×'],vol:[m=>m.wk===D.mem.find(x=>x.me).wk?m.vol:0,fmtV],prog:[m=>m.prog||0,pct]}[V.metric];
    b+=`<div class="sp-seg">${M.map(([k,l])=>`<button class="${V.metric===k?'on':''}" data-act="v6-metric" data-m="${k}">${l}</button>`).join('')}</div>
      <p class="sp-gl">${V.metric==='prog'?'Ø Steigerung deiner Übungen (letzte 4 Wochen ggü. Start)':'Diese Woche'}</p><div class="sp-grp pad">${rankRows(mem,f[0],f[1])}</div>`;
    if(mem.length<2) b+=`<div class="v6-inv"><b>Lade Freunde ein</b><p>Teil den Code, dann erscheinen sie hier.</p><button class="btn coral block" data-act="v6-share">${sv(IC.share,18)} Einladung teilen</button></div>`; }
  else if(V.tab==='ex'){ const L=shared(mem);
    if(!V.eid){ b+=L.length?`<p class="sp-gl">Übungen, die ihr beide macht</p><div class="sp-grp">${L.map(k=>{ const lead=mem.filter(m=>m.ex&&m.ex[k]).sort((a,c)=>c.ex[k].b-a.ex[k].b)[0]; return `<button class="sp-row" data-act="v6-ex" data-e="${k}"><span class="sp-l">${esc((EX[k]||{}).n||mem.find(m=>m.ex&&m.ex[k]).ex[k].n)}</span><span class="sp-v">${lead?(lead.me?'Du führst':esc(lead.n)+' führt'):''}</span><i class="sp-ch">${I.chevR}</i></button>`; }).join('')}</div>`
        :`<p class="sp-hint">Sobald ihr beide dieselbe Übung trainiert habt, könnt ihr sie hier vergleichen. Übungen, die nur einer macht, zählen nicht.</p>`; }
    else { const k=V.eid, M=[['v','Volumen'],['b','Stärke'],['p','Fortschritt']]; const has=mem.filter(m=>m.ex&&m.ex[k]);
      const f={v:[m=>m.wk===mem.find(x=>x.me).wk?m.ex[k].v:0,fmtV,'Volumen diese Woche (kg × Wdh.)'],b:[m=>m.ex[k].b,v=>String(v).replace('.',',')+' kg','Geschätztes Maximalgewicht (1 Wdh.)'],p:[m=>m.ex[k].p,pct,'Steigerung ggü. deinem Start – fair bei unterschiedlichen Geräten']}[V.em];
      b+=`<button class="v6-back" data-act="v6-ex" data-e="">${I.chevL} Alle Übungen</button><h2 class="v6-h">${esc((EX[k]||{}).n||has[0].ex[k].n)}</h2>
        <div class="sp-seg">${M.map(([x,l])=>`<button class="${V.em===x?'on':''}" data-act="v6-em" data-m="${x}">${l}</button>`).join('')}</div><p class="sp-gl">${f[2]}</p><div class="sp-grp pad">${rankRows(has,f[0],f[1])}</div>
        ${has.filter(m=>!m.me).length?`<p class="sp-gl">Herausfordern: 7 Tage Volumen bei dieser Übung</p><div class="v6-chips">${has.filter(m=>!m.me).map(m=>`<button class="chip" data-act="v6-chal" data-to="${m.id}">${sv(IC.bolt,14)} ${esc(m.n)}</button>`).join('')}</div>`:''}`; } }
  else { const L=allCh(mem).filter(c=>c.from===g.mid||c.to===g.mid);
    b+=L.length?L.map(c=>{ const a=mem.find(m=>m.id===c.from), o=mem.find(m=>m.id===c.to); if(!a||!o) return ''; const va=chVal(a,c), vo=chVal(o,c), mx=Math.max(1,va,vo); const left=Math.ceil((c.s+7*864e5-Date.now())/864e5); const done=left<=0; const win=va===vo?null:(va>vo?a:o);
      return `<div class="card v6-ch"><div class="v6-chh"><b>${esc((EX[c.e]||{}).n||'Übung')}</b><small>${done?(win?(win.me?'Gewonnen':esc(win.n)+' hat gewonnen'):'Unentschieden'):'noch '+left+(left===1?' Tag':' Tage')}</small></div>
        ${[a,o].map(m=>{ const v=m===a?va:vo; return `<div class="v6-rk ${m.me?'me':''}"><span class="v6-nm">${esc(m.n)}</span><span class="v6-bar"><i style="width:${Math.max(3,v/mx*100)}%"></i></span><b class="num">${fmtV(v)}</b></div>`; }).join('')}</div>`; }).join('')
      :`<p class="sp-hint">Noch keine Challenge. Öffne unter „Übungen“ eine Übung und fordere jemanden heraus.</p>`; }
  return head(g.n,'v6-home')+b+`<div class="v6-foot"><button class="sp-act" data-act="v6-share">${sv(IC.share,18)} Freunde einladen</button><button class="sp-act" data-act="v6-refresh">Aktualisieren</button><button class="sp-act red" data-act="v6-leave">Gruppe verlassen</button></div>`; }
async function draw(dir,force){ const r=root(); if(!V.g){ r.innerHTML=`<div class="sp-pg ${dir||''}">${listHtml()}</div>`; return; }
  const c=CACHE[V.g.id]; if(!c||force) r.innerHTML=`<div class="sp-pg ${dir||''}">${head(V.g.n,'v6-home')}<p class="v4-wait">Lade Gruppe …</p><div class="v4-skel">${'<div class="v4-sk"><i></i><b></b><em></em></div>'.repeat(3)}</div></div>`;
  try{ await publish(V.g); const D=await load(V.g,force); if(V.g) r.innerHTML=`<div class="sp-pg ${c&&!force?'':dir||''}">${groupHtml(D)}</div>`; }
  catch(e){ r.innerHTML=`<div class="sp-pg">${head(V.g.n,'v6-home')}<p class="sp-hint">Keine Verbindung. Versuch es gleich nochmal.</p><button class="sp-act" data-act="v6-refresh">Nochmal</button></div>`; } }
function open(){ V={g:null,tab:'rank',metric:'days',eid:null,em:'v'}; const r=root(); draw(); requestAnimationFrame(()=>r.classList.add('on')); document.documentElement.classList.add('sp-open'); }
function close(){ const r=$('#grp'); if(!r) return; r.classList.remove('on'); document.documentElement.classList.remove('sp-open'); setTimeout(()=>{ if(!r.classList.contains('on')) r.innerHTML=''; },320); try{ renderAll(); }catch(e){} }
async function share(g){ const t=inviteText(g); try{ if(navigator.share){ await navigator.share({title:'FORGE-Gruppe',text:t}); return; } }catch(e){ if(e&&e.name==='AbortError') return; } try{ await navigator.clipboard.writeText(t); toast('Einladung kopiert – in WhatsApp einfügen'); }catch(e){ openSheet(`<div class="sheet-h"><h2>Einladung</h2><button class="x" data-act="close-sheet" aria-label="Schließen">${I.x}</button></div><p class="hint">Diesen Code an Freunde schicken:</p><div class="v6-code">${esc(code(g))}</div>`); } }
Object.assign(A,{
 'v6-openpage':()=>{ closeSheet(); setTimeout(open,closeSheet?0:0); },
 'v6-close':()=>close(),
 'v6-home':()=>{ V.g=null; V.eid=null; draw('back'); },
 'v6-open':el=>{ V.g=groups()[+el.dataset.i]; V.tab='rank'; V.eid=null; draw('fwd'); },
 'v6-tab':el=>{ V.tab=el.dataset.t; V.eid=null; draw(); },
 'v6-metric':el=>{ V.metric=el.dataset.m; draw(); },
 'v6-ex':el=>{ V.eid=el.dataset.e||null; V.em='v'; draw(el.dataset.e?'fwd':'back'); },
 'v6-em':el=>{ V.em=el.dataset.m; draw(); },
 'v6-refresh':()=>draw(null,true),
 'v6-share':()=>{ if(V.g) share(V.g); },
 'v6-create':async el=>{ const n=($('#v6-name').value||'').trim(); if(n.length<2){ bad($('#v6-name')); return; } el.disabled=true; const g=await createGroup(n); V.g=g; V.tab='rank'; await draw('fwd'); share(g); },
 'v6-join':async el=>{ el.disabled=true; el.textContent='Suche …'; try{ const g=await joinGroup($('#v6-code').value); V.g=g; toast('Willkommen in „'+g.n+'“'); draw('fwd'); }catch(e){ el.disabled=false; el.textContent='Beitreten'; toast(e&&e.msg||'Beitreten hat nicht geklappt'); } },
 'v6-chal':el=>{ const g=V.g; const c={e:V.eid,to:el.dataset.to,s:Date.now()}; if((g.ch||[]).some(x=>x.e===c.e&&x.to===c.to&&Date.now()-x.s<7*864e5)){ toast('Läuft schon'); return; } (g.ch=g.ch||[]).push(c); g.sig=''; touch('profile'); toast('Challenge gestartet – 7 Tage'); V.tab='ch'; V.eid=null; publish(g,true).then(()=>draw(null,true)); },
 'v6-leave':()=>confirmSheet('Gruppe verlassen?','Du verschwindest aus der Rangliste. Mit dem Code kannst du später wieder beitreten.','Verlassen',async()=>{ const g=V.g; try{ const idx=await get(idI(g),g); if(idx&&idx.m) await put(idI(g),{n:g.n,m:idx.m.filter(x=>x!==g.mid)},g); await kvPut(idM(g,g.mid),'x'); }catch(e){} P().groups=groups().filter(x=>x!==g); touch('profile'); V.g=null; draw('back'); })
});
// Beitreten über Link (#join=…)
(function(){ const m=location.hash.match(/join=([A-Za-z0-9_-]{8}\.[A-Za-z0-9_-]{22})/); if(!m) return; history.replaceState(null,'',location.pathname); setTimeout(()=>{ open(); setTimeout(()=>{ const i=$('#v6-code'); if(i){ i.value=m[1]; } toast('Code eingefügt – tippe auf Beitreten'); },400); },1200); })();

/* ---------- Startseite + Plus-Menü ---------- */
const rh0=window.renderHome;
window.renderHome=function(){ const out=rh0.apply(this,arguments); try{ const h=$('#v-home'); if(!h||h.querySelector('.v6-card')) return out; const G=groups(); let inner;
  if(!G.length) inner=`<div class="v6-ct"><b>Freunde & Battles</b><small>Fordere Freunde bei deinen Übungen heraus</small></div><span class="v6-go">${I.chevR}</span>`;
  else { const g=G[0], c=CACHE[g.id]; let line='Rangliste ansehen'; if(c){ const s=c.mem.slice().sort((a,b)=>b.days-a.days); const i=s.findIndex(m=>m.me); if(i>=0&&s.length>1){ line=i===0?`Platz 1 von ${s.length} diese Woche`:`Platz ${i+1} von ${s.length} · ${s[i-1].days-s[i].days+1} Training bis Platz ${i}`; } } else load(g).then(()=>{ const card=$('#v-home .v6-card'); if(card){ card.remove(); renderHome(); } }).catch(()=>{});
    inner=`<div class="v6-ct"><b>${esc(g.n)}</b><small>${line}</small></div><span class="v6-go">${I.chevR}</span>`; }
  const b=document.createElement('button'); b.className='card v6-card'; b.dataset.act='v6-openpage'; b.innerHTML=`<span class="v6-ci">${sv(IC.crown,20)}</span>${inner}`;
  const goal=h.querySelector('.g-card'); if(goal) goal.after(b); else { const t=h.querySelector('.h-hey'); if(t) t.after(b); else h.prepend(b); } }catch(e){ console.error(e); } return out; };
const q0=A.quick; A.quick=el=>{ const r=q0(el); try{ const qa=$('#sheet-root .qa'); if(qa&&!qa.querySelector('[data-act="v6-openpage"]')) qa.insertAdjacentHTML('beforeend',`<button data-act="v6-openpage"><span class="qi">${sv(IC.crown,20)}</span><span class="qt"><b>Freunde & Battles</b><small>Rangliste, Übungs-Battles, Challenges</small></span></button>`); }catch(e){} return r; };
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target&&(e.target.id==='v6-code'||e.target.id==='v6-name')){ e.preventDefault(); const b=e.target.id==='v6-code'?$('[data-act="v6-join"]'):$('[data-act="v6-create"]'); if(b) b.click(); } });
/* ---------- KI: höchstens 5 Anfragen in 2 Minuten ---------- */
const RL='forge.aiTs', RN=5, RW=120000;
const gj=window.groqJSON;
window.groqJSON=async function(){ if(groqKey()) return gj.apply(this,arguments); let ts=[]; try{ ts=JSON.parse(localStorage.getItem(RL)||'[]'); }catch(e){} const now=Date.now(); ts=ts.filter(t=>now-t<RW&&t<=now);
  if(ts.length>=RN){ const wait=Math.ceil((RW-(now-ts[0]))/1000); toast(`Kurz warten: höchstens ${RN} KI-Anfragen in 2 Minuten (noch ${wait} s)`); throw {code:'rate_limited'}; }
  ts.push(now); try{ localStorage.setItem(RL,JSON.stringify(ts)); }catch(e){} return gj.apply(this,arguments); };
try{ renderAll(); }catch(e){}
})();
