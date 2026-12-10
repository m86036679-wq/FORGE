/* v8: kurze Gruppen-Codes (6 Zeichen) für Freunde & Battles */
(function(){
const AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const b64u=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const groups=()=>S.profile.groups||(S.profile.groups=[]);
const norm=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function newCode(n=6){ const r=crypto.getRandomValues(new Uint8Array(n)); return [...r].map(x=>AL[x%AL.length]).join(''); }
async function derive(code){ const enc=new TextEncoder();
  const h=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('forge-group-id|'+code))); const id=b64u(h.slice(0,6));
  const base=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('forge-group-key|'+id),iterations:150000,hash:'SHA-256'},base,128));
  return {id,k:b64u(bits)}; }
const mid=()=>b64u(crypto.getRandomValues(new Uint8Array(6)));
const share=async g=>{ const t=`Komm in meine FORGE-Gruppe „${g.n}“ und lass uns battlen!\nÖffne FORGE › Gym › Freunde & Battles › Mit Code beitreten:\n\n${g.sc}`;
  try{ if(navigator.share){ await navigator.share({title:'FORGE-Gruppe',text:t}); return; } }catch(e){ if(e&&e.name==='AbortError') return; }
  try{ await navigator.clipboard.writeText(t); toast('Einladung kopiert – Code: '+g.sc); }catch(e){ toast('Dein Code: '+g.sc); } };
const curG=()=>{ const h=document.querySelector('#grp .sp-top h1'); const n=h&&h.textContent; return groups().find(g=>g.n===n)||null; };
const sh0=A['v6-share']; A['v6-share']=el=>{ const g=curG(); if(g&&g.sc) return share(g); return sh0(el); };
A['v6-create']=async el=>{ const n=(($('#v6-name')||{}).value||'').trim(); if(n.length<2){ bad($('#v6-name')); return; } el.disabled=true; el.textContent='Erstelle …';
  const code=newCode(); const d=await derive(code); const g={id:d.id,k:d.k,sc:code,n:n.slice(0,30),mid:mid(),ch:[],known:[]}; groups().push(g); touch('profile');
  A['v6-open']({dataset:{i:String(groups().length-1)}}); setTimeout(()=>share(g),900); };
const j0=A['v6-join']; A['v6-join']=async el=>{ const raw=(($('#v6-code')||{}).value||''); if(/[A-Za-z0-9_-]{8}\.[A-Za-z0-9_-]{22}/.test(raw)) return j0(el);
  const code=norm(raw).slice(-8); if(code.length<4){ toast('Der Code hat 6 Zeichen, z. B. K7MX2Q'); bad($('#v6-code')); return; }
  el.disabled=true; el.textContent='Suche …';
  try{ const d=await derive(code); if(groups().some(g=>g.id===d.id)) throw {msg:'Du bist schon in dieser Gruppe.'};
    const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(d.k.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((d.k.length+3)%4)),c=>c.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt']);
    const txt=await kvGet('fg'+d.id+'i'); if(!txt) throw {msg:'Keine Gruppe mit diesem Code gefunden.'}; let idx; try{ idx=await decJSON(key,txt); }catch(e){ throw {msg:'Keine Gruppe mit diesem Code gefunden.'}; }
    const g={id:d.id,k:d.k,sc:code,n:String(idx.n||'Gruppe').slice(0,30),mid:mid(),ch:[],known:[...(idx.m||[])]}; groups().push(g); touch('profile');
    toast('Willkommen in „'+g.n+'“'); A['v6-open']({dataset:{i:String(groups().length-1)}});
  }catch(e){ el.disabled=false; el.textContent='Beitreten'; toast(e&&e.msg||'Keine Verbindung – nochmal versuchen'); } };
// Code in der Gruppe anzeigen + Eingabefeld anpassen
new MutationObserver(()=>{ const r=document.getElementById('grp'); if(!r) return;
  const i=r.querySelector('#v6-code'); if(i&&!i.dataset.v8){ i.dataset.v8='1'; i.placeholder='Code, z. B. K7MX2Q'; i.setAttribute('autocapitalize','characters'); i.maxLength=60; }
  const s=r.querySelector('#v6-name'); const sm=s&&s.closest('.sp-item')&&s.closest('.sp-item').querySelector('small'); if(sm&&!sm.dataset.v8){ sm.dataset.v8='1'; sm.textContent='Du bekommst einen 6-stelligen Code zum Teilen.'; }
  const h=r.querySelector('.sp-top h1'); const g=curG(); if(h&&g&&g.sc&&!r.querySelector('.v8-code')&&r.querySelector('.v6-tabs')){ h.parentElement.insertAdjacentHTML('afterend',`<button class="v8-code" data-act="v6-share" aria-label="Code teilen">Code <b>${esc(g.sc)}</b><span>Teilen</span></button>`); }
}).observe(document.body,{childList:true,subtree:true});
// Link mit kurzem Code (#join=K7MX2Q)
(function(){ const m=location.hash.match(/join=([A-Za-z0-9]{4,8})$/); if(!m) return; history.replaceState(null,'',location.pathname); setTimeout(()=>{ A['v6-openpage'](); setTimeout(()=>{ const i=$('#v6-code'); if(i) i.value=m[1].toUpperCase(); toast('Code eingefügt – tippe auf Beitreten'); },500); },1200); })();
})();
