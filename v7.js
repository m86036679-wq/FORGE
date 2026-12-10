/* v7: Freunde & Battles nur im Gym, kompakt */
(function(){
const ICO='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h11M11 4l4 4-4 4"/><path d="M20 16H9M13 12l-4 4 4 4"/></svg>';
const rh0=window.renderHome;
window.renderHome=function(){ const out=rh0.apply(this,arguments); try{ const c=document.querySelector('#v-home .v6-card'); if(c) c.remove(); }catch(e){} return out; };
// Die Karte der Startseite wird nicht mehr gebraucht: v6 fügt sie nach rh0 ein, darum nach jedem Rendern entfernen
new MutationObserver(()=>{ const c=document.querySelector('#v-home .v6-card'); if(c) c.remove(); }).observe(document.getElementById('v-home'),{childList:true});
const rg0=window.renderGym;
window.renderGym=function(){ const out=rg0.apply(this,arguments); try{ const v=$('#v-gym'); if(!v||S.active||v.querySelector('.v7-fr')) return out; const sub=v.querySelector('.subtabs'); if(!sub) return out;
  const G=S.profile.groups||[]; const b=document.createElement('button'); b.className='v7-fr'; b.dataset.act='v6-openpage';
  b.innerHTML=`<span class="v7-i">${ICO}</span><span class="v7-t">Freunde & Battles</span><span class="v7-v">${G.length?esc(G[0].n):'Einladen'}</span>${I.chevR}`;
  sub.after(b); }catch(e){} return out; };
const t0=window.toast; window.toast=function(t,u){ if(typeof t==='string'&&t.startsWith('Der Code stimmt nicht')) t='Code ungültig – bitte den ganzen Code aus der Einladung kopieren'; return t0.call(this,t,u); };
try{ renderAll(); }catch(e){}
})();
