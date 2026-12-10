/* v11: zuverlässiger Barcode-Scanner (eigene Erkennung statt ZXing-Dauerschleife, schärfere Kamera) */
(function(){
// 1) Kamera für den Scanner: höhere Auflösung, Dauerfokus, leichter Zoom (iPhone fokussiert nah schlecht)
const md=navigator.mediaDevices;
if(md&&md.getUserMedia){ const gum=md.getUserMedia.bind(md);
  md.getUserMedia=async function(c){ const v=c&&c.video;
    if(v&&typeof v==='object'&&v.facingMode==='environment'&&!v.width){ c={...c,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}};
      const st=await gum(c); try{ const tr=st.getVideoTracks()[0], cap=tr.getCapabilities?tr.getCapabilities():{}, adv={};
        if(cap.focusMode&&cap.focusMode.includes('continuous')) adv.focusMode='continuous';
        if(cap.zoom&&cap.zoom.max>=1.6) adv.zoom=Math.max(cap.zoom.min||1,1.6);
        if(Object.keys(adv).length) await tr.applyConstraints({advanced:[adv]}).catch(()=>{}); }catch(e){}
      return st; }
    return gum(c); }; }

// 2) Wo es keinen eingebauten Barcode-Erkenner gibt (iPhone): eigener mit ZXing, Bild für Bild
if(!('BarcodeDetector' in window)){
  const okEan=c=>{ if(!/^\d{8}$|^\d{12,13}$/.test(c)) return false; const d=c.split('').map(Number), chk=d.pop(); let s=0; d.reverse().forEach((x,i)=>s+=x*(i%2?1:3)); return (10-s%10)%10===chk; };
  const FMT={ean_13:'EAN_13',ean_8:'EAN_8',upc_a:'UPC_A',upc_e:'UPC_E'};
  let R=null, cv=null, last=0, n=0;
  function reader(){ if(R) return R; const Z=window.ZXing, h=new Map();
    h.set(Z.DecodeHintType.POSSIBLE_FORMATS,Object.values(FMT).map(f=>Z.BarcodeFormat[f])); h.set(Z.DecodeHintType.TRY_HARDER,true);
    R=new Z.MultiFormatReader(); R.setHints(h); return R; }
  function grab(v,mode){ const W=v.videoWidth, H=v.videoHeight; if(!W||!H) return null;
    // abwechselnd: Mitte (wo der Rahmen ist), Mitte nachgeschärft, ganzes Bild, Mitte gedreht + geschärft
    let sx=0,sy=0,sw=W,sh=H; if(mode!==2){ sw=Math.round(W*.8); sh=Math.round(H*.45); if(H>W){ sw=Math.round(W*.9); sh=Math.round(H*.32); } sx=(W-sw)>>1; sy=(H-sh)>>1; }
    const k=Math.min(1,1280/Math.max(sw,sh)); const w=Math.round(sw*k), h=Math.round(sh*k);
    cv=cv||document.createElement('canvas'); const rot=mode===3; cv.width=rot?h:w; cv.height=rot?w:h; const g=cv.getContext('2d',{willReadFrequently:true});
    g.save(); if(rot){ g.translate(h,0); g.rotate(Math.PI/2); } g.drawImage(v,sx,sy,sw,sh,0,0,w,h); g.restore(); if(mode===1||mode===3) sharpen(g,cv.width,cv.height); return cv; }
  function sharpen(g,W,H){ const d=g.getImageData(0,0,W,H), s=d.data, L=new Float32Array(W*H); for(let i=0;i<W*H;i++) L[i]=.3*s[i*4]+.59*s[i*4+1]+.11*s[i*4+2];
    for(let y=0;y<H;y++){ const r=y*W; for(let x=0;x<W;x++){ const i=r+x; let v=3*L[i]-L[x?i-1:i]-L[x<W-1?i+1:i]; v=v<0?0:v>255?255:v; s[i*4]=s[i*4+1]=s[i*4+2]=v; } } g.putImageData(d,0,0); }
  class FDetector{ constructor(){} static async getSupportedFormats(){ return Object.keys(FMT); }
    async detect(v){ const wait=110-(Date.now()-last); if(wait>0) await new Promise(r=>setTimeout(r,wait)); last=Date.now();
      try{ await window.loadZXing(); }catch(e){ const m=document.getElementById('scan-msg'); if(m) m.textContent='Scanner lädt nicht – Nummer unten eintippen.'; await new Promise(r=>setTimeout(r,2000)); return []; } const Z=window.ZXing; const m=(n++)%4, c=grab(v,m); if(!c) return [];
      try{ const bmp=new Z.BinaryBitmap(new (m%2?Z.GlobalHistogramBinarizer:Z.HybridBinarizer)(new Z.HTMLCanvasElementLuminanceSource(c))); const t=reader().decodeWithState(bmp).getText(); return okEan(t)?[{rawValue:t,format:'ean_13'}]:[]; }
      catch(e){ try{ reader().reset(); }catch(_){} return []; } } }
  window.BarcodeDetector=FDetector;
  // Bibliothek schon vorladen, sobald das Essen-Fenster aufgeht
  const of0=window.openFoodSheet; if(typeof of0==='function') window.openFoodSheet=function(){ try{ window.loadZXing().catch(()=>{}); }catch(e){} return of0.apply(this,arguments); };
}
})();
