/* Realistische Erholungskarte (Muskel-Anatomie, vorne/hinten) */
(function(){
const SIL='M100,57 L92,57 C91.5,63 90.5,67 88,70 C80,74.5 70,76.5 62,79 C52,82 45.5,90 43.5,102 C41.5,116 40.5,132 40.5,148 C38.5,160 36.5,171 34.5,183 C31.5,199 28.5,214 27.5,228 C26.5,238 24.5,248 25.5,258 C26.5,266 30.5,270 34,266 C36,258 38,248 40.5,238 C44.5,222 50.5,205 54.5,189 C58,177 60,166 60.5,156 C62,146 62.5,136 62.5,129 C64.5,152 66.5,176 68,197 C66,210 64,223 63.5,237 C62,259 62,283 64,306 C64.5,318 65.5,329 66,341 C66.5,361 68,381 70,398 C68,408 66,414 70.5,418 C78,420.5 86,420.5 90,416.5 C90.5,406 88.5,398 88.5,392 C90,372 92,352 92.5,334 C93,320 94.5,304 96,288 C97,276 98.2,262 99,250 L100,248 Z';
const F={
 traps:['M93,63 C88,70 78,75 64,80 C70,82.5 77,82 84,79.5 C89,77.5 93,74 95,69 Z'],
 uchest:['M99.5,83 C90,80.5 80,81.5 72,85 C66,88.5 62.5,95 61.5,103 C72,104.5 87,101 99.5,96 Z'],
 chest:['M99.5,98.5 C87,103.5 73,107 61.5,106.5 C60.5,115 63.5,122.5 70.5,126.5 C80,131.5 92,130 99.5,125 Z'],
 fdelt:['M70.5,84.5 C63,83 56.5,87.5 54.5,96 C53.5,104 54.5,111 58,117.5 C59.5,108 63,99 70,92.5 C71.5,90 72,87 70.5,84.5 Z'],
 sdelt:['M62,80.5 C53,81.5 46.5,88.5 45,99 C44.3,106 45.5,112 48.5,117 C49.5,104 53,92.5 61,85 Z'],
 biceps:['M57.5,119 C51.5,126 48,138 48,151 C48.5,158 53,161.5 57,157.5 C60.5,147 61.5,133 59.5,121.5 Z'],
 triceps:['M47.5,116 C43.5,126 42,139 42.5,152 C43.5,155 45.5,156 47,154 C46.5,140 47.5,127 50,118 Z'],
 forearm:['M44.5,161 C39,173 34.5,191 32.5,210 C32,219 34.5,224 38.5,221 C43,205 48.5,188 52.5,172 C52,165 48.5,160 44.5,161 Z','M53.5,168 C49.5,186 45.5,203 41.5,222 C44.5,227 49,224 51,216 C54.5,201 57.5,186 57.5,172 Z'],
 abs:['M88.5,131 C93,129.5 97,129.5 99.3,130 L99.3,146 C95,147 91,146.5 88,145 Z','M88,149 C92,150 96,150 99.3,149.5 L99.3,165 C95,166 91,165.5 88,164 Z','M88.2,168 C92,169 96,169 99.3,168.5 L99.3,184 C95,185 91.5,184.5 88.5,183 Z','M89,187 C92.5,188 96,188 99.3,187.5 L99.3,214 C96,218 93,218 91,212 C89.5,204 89,196 89,187 Z'],
 obliques:['M85.5,132 C79,133.5 72.5,134 66.5,136.5 C67,148 68,160 69.5,172 L86,166 Z','M69.8,175 C70.5,186 72.5,196 76,204 C80,210 84.5,213.5 88.5,215 C87,200 86,186 86,170 Z'],
 adductors:['M99,249 C95,254 92.5,262 92,272 C92.5,278 94,280 96,276 C97.5,268 98.6,258 99.3,251 Z','M88.5,221 C87,229 84,236 81.5,240 C85,239 89,241 91.5,245 C94.5,240 97,234 98.8,228 C95,226 91.5,224 88.5,221 Z'],
 quads:['M64.5,236 C62.5,258 62.5,282 65.5,304 C67.5,311 72.5,313 75.5,307 C75.5,284 76.5,262 79,242 C76,236 69.5,232 64.5,236 Z','M80.5,240 C78,262 78,286 80.5,306 C83,312 88,312 89.5,306 C91.5,284 92,262 91,244 C88,238 83,237 80.5,240 Z','M92.5,276 C88.5,288 88.5,302 91.5,310 C95,313.5 97.5,308 97.5,300 C97.8,290 96,282 92.5,276 Z','M66.8,213 C65,221 64.3,228 64.6,234 C70,231 76,232 80,237 C84,231 86.5,225 87.5,219 C80,219 72.5,217 66.8,213 Z'],
 tibialis:['M70,330 C66.5,349 67,371 71,393 L76,393 C76.5,371 78.5,350 81.5,331 C78,328 73,328 70,330 Z'],
 calves:['M84,330 C91,340 94.5,356 91.5,377 C89,380 86.5,379 86,374 C85,358 84,344 84,330 Z','M66.3,337 C65.6,350 66,364 68.3,377 C69.5,364 69.8,350 69.6,336 Z']
};
const B={
 traps:['M100,58 C94.5,66 86,73 64,80.5 C72,86 82,92.5 89,103 C93.5,112 96.5,124 100,142 Z'],
 rdelt:['M64,81.5 C55,83 49,90.5 46.5,101 C45.5,108 46.5,114 49.5,119 C54,106 60.5,96 71,89 Z'],
 sdelt:['M58,80.5 C51,83 46,89 44.5,98 C44,103 44.5,108 46,112 C47.5,100 51,91 58,85 Z'],
 rhomb:['M76.5,97 C68.5,99 62.5,105 60.5,113 C66.5,121 76.5,125 86.5,121 C87,111 82.5,103 76.5,97 Z'],
 lats:['M87,125 C77,128 65.5,124 61,117.5 C60.5,140 66.5,166 78.5,190 C86,198.5 93.5,203 98.5,201 L98.5,152 C95,141 91,132 87,125 Z'],
 lback:['M98.8,152 L98.8,214 C94.5,214.5 90.5,212 88.5,206 C88.5,188 90.5,169 94.5,152 Z'],
 triceps:['M50,105 C44,117 42,135 43.5,152 C45.5,160 53.5,162 57.5,156 C60,140 60,123 56,109 Z'],
 forearm:['M44.5,161 C39,173 34.5,191 32.5,210 C32,219 34.5,224 38.5,221 C43,205 48.5,188 52.5,172 C52,165 48.5,160 44.5,161 Z','M53.5,168 C49.5,186 45.5,203 41.5,222 C44.5,227 49,224 51,216 C54.5,201 57.5,186 57.5,172 Z'],
 glutes:['M99.3,215 C89,210.5 75,214 68.5,226 C64.5,240 68.5,256 80.5,262 C90.5,264.5 96.5,260 99.3,254 Z'],
 hams:['M70,265 C65.5,284 67.5,306 73.5,321 L82,321 C82,301 82.5,282 82.5,265 Z','M84.5,264 C84.5,284 86,304 88,321 L95.5,321 C97.5,301 97.5,281 96,262 Z'],
 calves:['M72.5,327 C66.5,341 66.5,358 72,372 C76,377 80.5,373 82,365 C82.5,351 80.5,337 78.5,327 Z','M84.5,327 C84.5,343 84.5,359 88,372 C93.5,375 96,367 96,357 C96,343 92.5,333 86.5,327 Z','M73.5,374 C73.5,384 75,392 77,397 L86,397 C87.5,390 88,382 87.5,374 C83,380 78,380 73.5,374 Z'],
 adductors:['M98.8,262 C96,272 95,282 96,290 C97.5,282 98.5,272 99.2,264 Z']
};
const DETAIL_F='M100,84 L100,214 M82,104 C86,103 92,101 99,99 M67,114 C74,116 82,116 90,114 M62,98 C66,92 72,88 80,86 M56,92 C55,100 55,108 57,114 M70,147 L84,143 M70,159 L85,154 M71,171 L85,166 M50,140 C52,144 54,146 57,146 M40,190 C44,186 48,184 52,186 M72,270 C73,284 74,296 75,304 M84,262 C84,278 84,292 85,304 M78,350 C78,364 77,378 76,390';
const DETAIL_B='M100,60 L100,246 M78,108 C82,112 84,116 86,120 M68,140 C74,150 80,160 88,168 M64,128 C68,134 72,138 78,142 M92,160 L92,200 M83,226 C86,236 88,246 89,256 M76,284 C77,296 78,306 79,316 M90,284 C91,296 91,306 91,316 M78,336 C78,346 79,356 80,364 M90,336 C90,346 90,356 91,364';
function lvl(v){ return v<.08?0:v<.45?1:2; }
window.recoveryMapHtml=function(f){
  const paint=(id,d)=>{ const v=f[id]||0;
    if(v<.08) return `<path d="${d}" fill="url(#rm-rest)" stroke="#1B2849" stroke-width="1.5" stroke-linejoin="round"/>`;
    return `<path d="${d}" fill="url(#rm-hot)" fill-opacity="${(.45+.55*v).toFixed(2)}" stroke="#1B2849" stroke-width="1.5" stroke-linejoin="round"${v>.55?' filter="url(#rm-glow)"':''}/>`; };
  const half=(M,det)=>`<path d="${SIL}" fill="url(#rm-skin)" stroke="rgba(244,237,224,.10)" stroke-width="1"/>`+Object.entries(M).map(([id,ds])=>ds.map(d=>paint(id,d)).join('')).join('')+`<path d="${det}" fill="none" stroke="#1B2849" stroke-opacity=".75" stroke-width=".9" stroke-linecap="round"/>`+`<g fill="url(#rm-shine)">${Object.values(M).flat().map(d=>`<path d="${d}"/>`).join('')}</g>`;
  const head=(back)=>`<ellipse cx="100" cy="33" rx="16" ry="20" fill="url(#rm-rest)" stroke="#1B2849" stroke-width="1.2"/><path d="M93,52 C94,58 92,62 90,66 L110,66 C108,62 106,58 107,52 Z" fill="rgba(244,237,224,.08)"/>`;
  const fig=(id,x,back)=>`<g transform="translate(${x},0)"><use href="#${id}"/><use href="#${id}" transform="translate(200,0) scale(-1,1)"/>${head(back)}</g>`;
  return `<svg viewBox="0 0 410 446" width="100%" style="display:block;max-width:340px;margin:4px auto 0" role="img" aria-label="Erholungskarte: Muskelgruppen vorne und hinten">
  <defs>
   <radialGradient id="rm-skin" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#243560"/><stop offset="1" stop-color="#18254A"/></radialGradient>
   <linearGradient id="rm-rest" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#46588A"/><stop offset=".5" stop-color="#33456F"/><stop offset="1" stop-color="#27385E"/></linearGradient>
   <linearGradient id="rm-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <linearGradient id="rm-hot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA27E"/><stop offset=".5" stop-color="#FF7A5F"/><stop offset="1" stop-color="#E8503F"/></linearGradient>
   <filter id="rm-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   <g id="rm-f">${half(F,DETAIL_F)}</g><g id="rm-b">${half(B,DETAIL_B)}</g>
  </defs>
  ${fig('rm-f',0,false)}${fig('rm-b',210,true)}
  <text x="100" y="440" text-anchor="middle" font-size="11" font-weight="500" fill="rgba(244,237,224,.5)">Vorne</text><text x="310" y="440" text-anchor="middle" font-size="11" font-weight="500" fill="rgba(244,237,224,.5)">Hinten</text></svg>`; };
})();
/* Wochen-Diagramm: verbrannte Kalorien durch Training */
(function(){ const orig=window.renderHome; if(typeof orig!=='function') return;
  window.renderHome=function(){ const out=orig.apply(this,arguments); try{ weekBurn(); }catch(e){} return out; };
  function weekBurn(){ const card=document.querySelector('#v-home .h-week'); if(!card) return;
    const WDN=['So','Mo','Di','Mi','Do','Fr','Sa'], t=today(), days=[]; for(let i=6;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); days.push(dkey(d)); }
    const v=days.map(k=>Math.round(sum(getDay(k).workouts||[],w=>+w.kcal||0))), n=days.map(k=>(getDay(k).workouts||[]).length);
    const tot=v.reduce((a,b)=>a+b,0), cnt=n.reduce((a,b)=>a+b,0), mx=Math.max(...v,1), BH=96;
    card.innerHTML=`<div class="between"><span class="w">Diese Woche verbrannt</span><span class="lab">${cnt?cnt+' Training'+(cnt>1?'s':''):'Noch kein Training'}</span></div>
     <div class="wb-tot"><span class="kc">${fmt(tot)}</span><span class="lab">kcal durch Training</span></div>
     <div class="cols">${days.map((k,i)=>{ const h=v[i]?Math.max(14,v[i]/mx*BH):6, td=k===t; return `<div class="col"><div class="bx" style="height:${BH+16}px">${v[i]?`<em class="wb-v">${fmt(v[i])}</em>`:''}<span class="${v[i]?'on':''}${td?' today':''}" style="height:${h.toFixed(0)}px"></span></div><small class="${td?'today':''}">${WDN[parseKey(k).getDay()]}</small></div>`; }).join('')}</div>`; }
})();
