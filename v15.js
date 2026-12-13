/* v15: Push-Code nicht mehr offen anzeigen (nur nach bewusstem Antippen, mit Hinweis) */
(function(){
const pb0=window.pushBlock; let SHOW=false;
window.pushBlock=function(){ const h=pb0.apply(this,arguments);
  if(!(typeof PUSHK!=='undefined'&&PUSHK&&'Notification' in window&&Notification.permission==='granted')) return h;
  return `<div class="card" style="padding:14px;margin-bottom:16px;background:var(--s2)"><b style="font-size:14px">Tagesfazit um 21:30 – aktiv</b>
  <p class="hint" style="margin:4px 0 10px">Dein Gerät hat einen zufälligen, privaten Mitteilungs-Code. Er ist keine Seriennummer und verrät nichts über dich oder dein Handy, gehört aber nur dir – nicht weitergeben.</p>
  ${SHOW?`<div style="font-family:ui-monospace,monospace;font-size:12px;background:var(--s3);padding:8px 10px;border-radius:10px;word-break:break-all">${PUSHK}</div>
  <div class="grid2" style="margin-top:10px"><button class="btn ghost sm" style="height:42px" data-act="push-copy">Code kopieren</button><button class="btn ghost sm" style="height:42px" data-act="v15-hide">Verbergen</button></div>`
  :`<button class="btn ghost sm" style="height:42px;width:100%" data-act="v15-show">Code für die Einrichtung anzeigen</button>`}</div>`; };
const re=()=>{ if(document.querySelector('#setp.on')&&typeof openProfile==='function') openProfile('notif'); };
A['v15-show']=()=>{ SHOW=true; re(); }; A['v15-hide']=()=>{ SHOW=false; re(); };
})();
