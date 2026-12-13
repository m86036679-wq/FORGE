/* v13: Satz löschen im Training, Sicherheitsabfragen, verworfenes Training wiederherstellen */
(function(){
const st=document.createElement('style'); st.textContent='.v13-cf h2{margin:0 0 6px;font-size:21px}.v13-cf .muted{margin:0 0 16px;font-size:14px;line-height:1.45}.v13-red,.v13-cancel,.v13-opt{display:block;width:100%;height:52px;border-radius:16px;font-size:16px;font-weight:700;margin-top:10px}.v13-red{background:#E5484D;color:#fff}.v13-cancel{background:rgba(255,255,255,.08);color:var(--tx)}.v13-opt{background:rgba(255,255,255,.06);color:var(--tx);font-weight:600;text-align:left;padding:0 16px}.v13-opt.red{color:#FF8A7C}.v13-bak{display:flex;flex-direction:column;gap:12px;border:1px solid rgba(255,107,89,.35)}.v13-bak b{display:block;font-size:16px}.v13-bak small{color:var(--tx3);font-size:13px}.v13-bb{display:flex;gap:8px}.v13-bb button{flex:1;height:44px;border-radius:12px;background:rgba(255,255,255,.08);color:var(--tx);font-weight:600}.v13-bb .on{background:#FF6B59;color:#14213D}'; document.head.appendChild(st);
const exDel0=A['ex-del'], cancel0=A['w-cancel'];
const doneN=e=>e.sets.filter(s=>s.done).length;
const allDone=()=>S.active?S.active.ex.reduce((n,e)=>n+doneN(e),0):0;
A['v13-close']=()=>closeSheet();
function confirmSheet(title,text,btn,act,i){ openSheet(`<div class="v13-cf"><h2>${title}</h2><p class="muted">${text}</p><button class="v13-red" data-act="${act}" ${i!=null?`data-i="${i}"`:''}>${btn}</button><button class="v13-cancel" data-act="v13-close">Abbrechen</button></div>`); }

/* Übung entfernen: nachfragen, wenn schon Sätze abgehakt sind */
A['ex-del']=el=>{ const i=+el.dataset.i, e=S.active&&S.active.ex[i]; if(!e) return;
  if(doneN(e)) return confirmSheet('Übung entfernen?',`${esc(EX[e.eid].n)} mit ${doneN(e)} erledigten ${doneN(e)===1?'Satz':'Sätzen'} wird entfernt.`,'Übung entfernen','v13-exdel',i);
  closeSheet(); exDel0(el); };
A['v13-exdel']=el=>{ closeSheet(); const i=+el.dataset.i; undoable(['profile'],()=>{ S.active.ex.splice(i,1); },'Übung entfernt'); renderActive(); };

/* Training verwerfen: immer nachfragen und eine Sicherung behalten */
A['w-cancel']=el=>{ const n=allDone(), ex=S.active?S.active.ex.length:0;
  confirmSheet('Training verwerfen?',n?`${ex} ${ex===1?'Übung':'Übungen'} und ${n} erledigte ${n===1?'Satz':'Sätze'} werden nicht gespeichert. Du kannst es 24 Stunden lang im Gym-Tab wiederherstellen.`:'Das Training wird nicht gespeichert.','Training verwerfen','v13-discard'); };
A['v13-discard']=el=>{ closeSheet(); if(S.active&&allDone()){ S.profile.v13bak={at:Date.now(),active:JSON.parse(JSON.stringify(S.active))}; touch('profile'); } cancel0(el); };
A['v13-restore']=()=>{ const b=S.profile.v13bak; if(!b) return; if(S.active) return toast('Es läuft schon ein Training');
  S.active=b.active; delete S.profile.v13bak; touch('profile'); try{ startTicker(); }catch(_){} renderGym(); toast('Training wiederhergestellt'); };
A['v13-bakdel']=()=>{ delete S.profile.v13bak; touch('profile'); renderGym(); };
const rg0=window.renderGym;
window.renderGym=function(){ const r=rg0.apply(this,arguments); const b=S.profile.v13bak;
  if(!S.active&&b&&Date.now()-b.at<864e5){ const v=$('#v-gym'); if(v&&!v.querySelector('.v13-bak')){ const n=b.active.ex.reduce((s,e)=>s+doneN(e),0);
    const d=document.createElement('div'); d.className='card v13-bak';
    d.innerHTML=`<div><b>Verworfenes Training</b><small>${esc(b.active.name)} · ${b.active.ex.length} Übungen · ${n} Sätze</small></div><div class="v13-bb"><button data-act="v13-bakdel">Löschen</button><button class="on" data-act="v13-restore">Wiederherstellen</button></div>`;
    v.insertBefore(d,v.firstChild); } }
  return r; };

/* Fokus-Ansicht: Fußzeile mit „Satz löschen“, Gefährliches hinter „Mehr“ */
A['v13-setdel']=el=>{ const i=+el.dataset.i, e=S.active&&S.active.ex[i]; if(!e) return;
  if(e.sets.length<=1) return toast('Letzter Satz – entferne sonst die ganze Übung über „Mehr“');
  const cur=document.querySelector('.v12-chips .cur'); let j=cur?+cur.dataset.j:e.sets.length-1; if(!(j>=0&&j<e.sets.length)) j=e.sets.length-1;
  undoable(['profile'],()=>{ e.sets.splice(j,1); },'Satz gelöscht'); renderActive(); };
A['v13-more']=el=>{ const i=+el.dataset.i, e=S.active&&S.active.ex[i]; if(!e) return;
  openSheet(`<div class="v13-cf"><h2>${esc(EX[e.eid].n)}</h2><button class="v13-opt" data-act="ex-del" data-i="${i}">Übung entfernen</button><button class="v13-opt red" data-act="w-cancel">Ganzes Training verwerfen</button><button class="v13-cancel" data-act="v13-close">Abbrechen</button></div>`); };
const ra0=window.renderActive;
window.renderActive=function(){ const r=ra0.apply(this,arguments); const f=document.querySelector('#v-gym .v12-foot');
  if(f){ const b=f.querySelector('[data-act="ex-del"]'); const i=b?b.dataset.i:'0';
    f.innerHTML=`<button data-act="ex-pick">+ Übung</button><button data-act="v13-setdel" data-i="${i}">Satz löschen</button><button data-act="v13-more" data-i="${i}">Mehr …</button>`; }
  return r; };
})();
