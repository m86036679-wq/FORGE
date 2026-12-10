/* v5: Coach als kleines Symbol oben rechts */
(function(){
const rh0=window.renderHome;
window.renderHome=function(){ const out=rh0.apply(this,arguments); try{ const h=$('#v-home'); if(!h) return out;
  const c=h.querySelector('.co-home'); if(c) c.remove();
  const top=h.querySelector('.h-top'); if(top&&AI_OK&&!top.querySelector('.v5-co')){ const b=document.createElement('button'); b.className='v5-co'; b.dataset.act='coach'; b.setAttribute('aria-label','Coach öffnen');
    b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>'; top.appendChild(b); } }catch(e){} return out; };
new MutationObserver(()=>{ const p=document.querySelector('#tut4 .t4-card p'); if(p&&p.textContent.startsWith('Ganz oben auf der Startseite')) p.textContent='Tippe oben rechts auf das Funken-Symbol. Dein Coach kennt deine Ziele, dein Essen und dein Training und antwortet in Sekunden.'; }).observe(document.body,{childList:true,subtree:true});
try{ if(typeof renderAll==='function') renderAll(); }catch(e){}
})();
