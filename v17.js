/* v17: Distanz auch in der Listen-Ansicht, Bewertung nur bei passender Übung, Übung tauschen */
(function(){
const st=document.createElement('style'); st.textContent=
'.v17-km td{padding-top:0!important}.v17-kw{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--tx3)}.v17-kw input{width:90px;height:36px;border-radius:10px;border:0;background:rgba(255,255,255,.08);color:var(--tx);font:inherit;font-size:15px;text-align:center}'+
'.v17-sw{margin-top:6px;font-size:13.5px;color:var(--tx3);padding:4px 0}.v17-alt{display:block;width:100%;text-align:left;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);color:var(--tx);margin-top:8px}.v17-alt b{display:block;font-size:15.5px}.v17-alt small{color:var(--tx3);font-size:12.5px}';
document.head.appendChild(st);
const f1=v=>(Math.round(v*10)/10).toLocaleString('de-DE');
const pace=(km,min)=>km>0&&min>0?`Ø ${f1(km/(min/60))} km/h`:'';

const ra0=window.renderActive;
window.renderActive=function(){ const r=ra0.apply(this,arguments); try{ listKm(); focusFix(); }catch(_){} return r; };

/* 1) Listen-Ansicht: Distanz-Zeile unter jedem Cardio-Satz */
function listKm(){ const a=S.active; if(!a) return;
  document.querySelectorAll('#v-gym input[data-in="set"][data-f="min"]').forEach(inp=>{ const tr=inp.closest('tr'); if(!tr||(tr.nextElementSibling&&tr.nextElementSibling.classList.contains('v17-km'))) return;
    const i=+inp.dataset.i, j=+inp.dataset.j, s=a.ex[i]&&a.ex[i].sets[j]; if(!s) return; const n=tr.children.length;
    tr.insertAdjacentHTML('afterend',`<tr class="v17-km"><td></td><td colspan="${n-1}"><label class="v17-kw"><input class="v17-ki" type="number" inputmode="decimal" step="0.01" min="0" placeholder="km" value="${s.km!=null?s.km:''}" data-i="${i}" data-j="${j}" aria-label="Distanz in km"> km <span class="v17-p">${pace(+s.km||0,+s.min||0)}</span></label></td></tr>`); }); }
document.addEventListener('input',ev=>{ const t=ev.target; if(!t.classList||!t.classList.contains('v17-ki')) return; const s=S.active&&S.active.ex[+t.dataset.i]&&S.active.ex[+t.dataset.i].sets[+t.dataset.j]; if(!s) return;
  const v=parseFloat(String(t.value).replace(',','.')); s.km=isFinite(v)&&v>0?Math.round(v*100)/100:null; touch('profile'); const p=t.parentElement.querySelector('.v17-p'); if(p) p.textContent=pace(s.km||0,+s.min||0); });

/* 2) „Wie war der Satz?“ nur, wenn in der aktuellen Übung schon ein Satz erledigt ist; 4) Tauschen-Link */
function cur(){ const f=document.querySelector('#v-gym .v12-foot [data-i]'); if(!f||!S.active) return null; const i=+f.dataset.i; return S.active.ex[i]?{i,e:S.active.ex[i]}:null; }
function focusFix(){ const c=cur(); if(!c) return;
  if(!c.e.sets.some(s=>s.done&&!s.w)){ const r=document.querySelector('#v-gym .v12-rate'); if(r) r.remove(); }
  const nm=document.querySelector('#v-gym .v12-name'); if(nm&&!nm.querySelector('.v17-sw')) nm.insertAdjacentHTML('beforeend',`<button class="v17-sw" data-act="v17-swap" data-i="${c.i}">⇄ Übung tauschen (Gerät besetzt?)</button>`); }

/* 4) Übung tauschen: ähnliche Übungen für dieselben Muskeln */
function alts(eid){ const ex=EX[eid], m=META[eid]||[], used=new Set(S.active.ex.map(x=>x.eid));
  const all=Object.values(EX).filter(x=>x.id!==eid&&x.t===ex.t&&!used.has(x.id));
  const same=all.filter(x=>META[x.id]&&META[x.id][1]===m[1]); const grp=all.filter(x=>x.g===ex.g&&!same.includes(x));
  return same.concat(grp).slice(0,10); }
A['v17-swap']=el=>{ const i=+el.dataset.i, e=S.active&&S.active.ex[i]; if(!e) return; const L=alts(e.eid);
  openSheet(`<div><h2 style="margin:0 0 4px;font-size:21px">Statt ${esc(EX[e.eid].n)}</h2><p class="muted" style="margin:0 0 6px;font-size:14px">${e.sets.some(s=>s.done)?'Deine erledigten Sätze bleiben, die neue Übung kommt direkt danach.':'Trainiert dieselben Muskeln.'}</p>
  ${L.length?L.map(x=>`<button class="v17-alt" data-act="v17-pick" data-i="${i}" data-id="${x.id}"><b>${esc(x.n)}</b><small>${esc(x.g)}</small></button>`).join(''):'<p class="muted">Keine passende Alternative gefunden.</p>'}
  <button class="v17-alt" style="text-align:center;margin-top:14px" data-act="v13-close">Abbrechen</button></div>`); };
A['v17-pick']=el=>{ const i=+el.dataset.i, id=el.dataset.id, a=S.active, e=a&&a.ex[i]; if(!e) return; let to=i;
  if(e.sets.some(s=>s.done)){ e.sets=e.sets.filter(s=>s.done); a.ex.splice(i+1,0,{eid:id,sets:newSets(id)}); to=i+1; }
  else { e.eid=id; e.sets=newSets(id); }
  touch('profile'); closeSheet(); toast('Getauscht: '+EX[id].n); if(A['v12-ex']) A['v12-ex']({dataset:{i:to}}); else renderActive(); };
})();
