/* v9: Leiste unten bleibt auf Einstellungen/Freunde sichtbar, kein Pfeil auf der Einstellungs-Hauptseite */
(function(){
const openPage=()=>document.querySelector('#setp.on,#grp.on');
function mark(){ const set=!!document.querySelector('#setp.on'), grp=!!document.querySelector('#grp.on');
  document.querySelectorAll('.tabbar .tab').forEach(t=>{ if(set) t.classList.toggle('on',t.dataset.act==='profile'); else if(grp) t.classList.toggle('on',t.dataset.v==='gym'); }); }
new MutationObserver(mark).observe(document.body,{attributes:true,subtree:true,attributeFilter:['class']});
function closeAll(){ if(document.querySelector('#setp.on')) A['v3-set-close'](); if(document.querySelector('#grp.on')) A['v6-close'](); }
const t0=A.tab; A.tab=el=>{ const was=openPage(); closeAll(); const r=t0(el); if(was) document.querySelectorAll('.tabbar .tab').forEach(t=>t.classList.toggle('on',t.dataset.v===el.dataset.v)); return r; };
const p0=A.profile; A.profile=el=>{ if(document.querySelector('#setp.on')){ const s=$('#setp'); if(s) s.scrollTo({top:0,behavior:'smooth'}); return; } if(document.querySelector('#grp.on')) A['v6-close'](); return p0(el); };
const q0=A.quick; A.quick=el=>q0(el);
})();
