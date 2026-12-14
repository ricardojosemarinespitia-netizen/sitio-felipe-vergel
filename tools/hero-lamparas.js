// Hero de /lamparas-de-vidrio/: Lámpara Triada a pantalla completa, deslizable.
// Mismo sistema de capas del hero del candelabro en index.html (.hc-*):
// foto real > palabra > recorte del vidrio > (la palabra vista a través del vidrio).
// Las imágenes salen de las fotos reales img/lampara-triada/lampara-triada-01/02/03.jpg:
//   hero-<encendida|apagada>-{720,1080,1600}.webp  foto sin el techo de arriba (1600x2250)
//   hero-<encendida|apagada>-fondo.webp            la misma foto con la pared extendida (lados siguiendo la cornisa y abajo), 1/4 de resolución
//   hero-<encendida|apagada>-vidrio.webp           las dos lajas del frente del anillo de arriba, con transparencia
// Geometría en % de la foto 1600x2250: caja del vidrio x 23.75, y 55.625cqw, ancho 47.5, alto 13.125cqw.
// Uso: const h = require('./hero-lamparas')({ pesos, wa, triada }); -> { css, html, js }
module.exports = function ({ pesos, wa, triada }) {
  const precio = pesos(triada.price);
  const D = '/img/lampara-triada/';
  const escena = (n, alt, prioridad) => `
      <div class="ht-foto">
        <img class="ht-fondo" src="${D}hero-${n}-fondo.webp" width="1400" height="1000" alt="" aria-hidden="true" decoding="async"${prioridad ? ' fetchpriority="low"' : ' loading="lazy"'} draggable="false">
        <img class="ht-img" src="${D}hero-${n}-1080.webp" srcset="${D}hero-${n}-720.webp 720w, ${D}hero-${n}-1080.webp 1080w, ${D}hero-${n}-1600.webp 1600w" sizes="(max-aspect-ratio: 23/20) min(100vw, 53vh), 72vh" width="1600" height="2250" alt="${alt}"${prioridad ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" draggable="false">
        <span class="ht-palabra" aria-hidden="true"><i>T</i><i>R</i><i>I</i><i>A</i><i>D</i><i>A</i></span>
      </div>`;

  const html = `<section class="ht" id="heroTriada" aria-roledescription="carrusel" aria-label="Lámpara Triada en fotos">
  <header class="ht-cab"><a href="/"><img src="/img/logo/logo_fv_ladrillo.png" alt="Felipe Vergel · Arte en Vidrio" width="160" height="40"></a></header>
  <div class="ht-pista" id="htPista" tabindex="0" aria-label="Fotos de la Lámpara Triada. Cambia de foto con las flechas">
    <div class="ht-diapo ht-d1" role="group" aria-roledescription="foto" aria-label="1 de 3: encendida" data-nombre="Encendida">${escena('encendida', 'Lámpara Triada encendida: tres anillos de lajas de vidrio ámbar texturizado colgados de una barra dorada', true)}
    </div>
    <div class="ht-diapo ht-d2" role="group" aria-roledescription="foto" aria-label="2 de 3: apagada" data-nombre="Apagada">${escena('apagada', 'Lámpara Triada apagada, con la textura del vidrio ámbar a la luz del día', false)}
    </div>
    <div class="ht-diapo ht-d3" role="group" aria-roledescription="foto" aria-label="3 de 3: en un comedor" data-nombre="En un comedor">
      <img class="ht-amb" src="${D}lampara-triada-03.webp" width="1600" height="2400" alt="Lámpara Triada encendida sobre una mesa de comedor, frente a una pared de listones de madera" loading="lazy" decoding="async" draggable="false">
    </div>
  </div>
  <div class="ht-pie">
    <div class="ht-mando">
      <button type="button" class="ht-flecha" id="htAntes" aria-controls="htPista" aria-label="Foto anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <p class="ht-cual" id="htCual" aria-live="polite"><span id="htNombre">Encendida</span> <span class="ht-n" id="htN">1/3</span></p>
      <button type="button" class="ht-flecha" id="htDespues" aria-controls="htPista" aria-label="Foto siguiente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <div class="ht-texto">
      <a class="ht-pieza" href="/pieza/${triada.id}/"><span>${triada.name}</span> ${precio}</a>
      <h1>Lámparas colgantes de vidrio hechas a mano</h1>
      <div class="botones"><a class="btn lleno" href="#piezas">Ver las lámparas</a><a class="btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a></div>
    </div>
  </div>
</section>`;

  const css = `
/* ===== HERO TRIADA (ver tools/hero-lamparas.js) ===== */
.ht{--vh:var(--vh-fijo,100svh);--tinta-h:var(--verde-dark);position:relative;height:var(--vh);overflow:hidden;background:rgb(201,176,150);color:var(--tinta-h)}
.ht-cab{position:absolute;z-index:6;top:0;left:0;right:0;display:flex;justify-content:center;padding:14px 16px;border:0;pointer-events:none}
.ht-cab a{pointer-events:auto}.ht-cab img{height:40px;width:auto;display:block}
.ht-pista{display:flex;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch;outline:none}
.ht-pista::-webkit-scrollbar{display:none}
.ht-pista.arrastra{scroll-snap-type:none;cursor:grabbing}
@media(hover:hover) and (pointer:fine){.ht-pista{cursor:grab}}
.ht-diapo{position:relative;flex:0 0 100%;height:100%;overflow:hidden;scroll-snap-align:start;scroll-snap-stop:always}
.ht-d1{background:rgb(201,176,150)}.ht-d2{background:rgb(218,201,182)}.ht-d3{background:rgb(234,223,220)}
.ht img{-webkit-user-drag:none;user-select:none}
/* la foto (1600x2250) y todo lo que va pegado a ella */
.ht-foto{--fs:23.5cqw;--ty:61.56cqw;container-type:inline-size;position:absolute;top:64px;left:50%;transform:translateX(-50%);
  width:min(100cqw,calc((var(--vh) - 290px)*.7111));aspect-ratio:1600/2250}
.ht-diapo{container-type:inline-size}
.ht-fondo{position:absolute;z-index:0;left:-125%;top:-22.222%;width:350%;height:177.78%;max-width:none;display:block}
.ht-img{position:absolute;z-index:1;inset:0;width:100%;height:100%;display:block;
  -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 2%,#000 98%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 2%,#000 98%,transparent 100%)}
.ht-palabra{position:absolute;z-index:2;left:50%;top:calc(var(--ty) - var(--capo,.065em));transform:translateX(-50%);
  font-family:'Gloock','Cormorant Garamond',Georgia,serif;font-weight:400;font-size:var(--fs);line-height:1;letter-spacing:.035em;text-indent:.035em;white-space:nowrap;color:var(--tinta-h);
  text-shadow:0 .05em .09em rgba(43,33,27,.28),0 1px 0 rgba(255,244,228,.25);pointer-events:none;
  animation:htSube var(--d-5) var(--c-autor) .15s both}
.ht-vidrio{position:absolute;z-index:3;left:23.75%;top:55.625cqw;width:47.5%;height:auto;display:block;pointer-events:none}
/* la parte de la letra que queda detrás del vidrio se ve a través de él, oscurecida y difusa */
.ht-fantasma{position:absolute;z-index:4;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.5;
  -webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-size:47.5% auto;mask-size:47.5% auto;-webkit-mask-position:45.238% 43.627%;mask-position:45.238% 43.627%}
.ht-f-encendida{-webkit-mask-image:url(/img/lampara-triada/hero-encendida-vidrio.webp);mask-image:url(/img/lampara-triada/hero-encendida-vidrio.webp)}
.ht-f-apagada{-webkit-mask-image:url(/img/lampara-triada/hero-apagada-vidrio.webp);mask-image:url(/img/lampara-triada/hero-apagada-vidrio.webp)}
.ht-fantasma .ht-palabra{text-shadow:none;filter:blur(1.6px)}
.ht-amb{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block}
.ht-d3::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;pointer-events:none;
  background:linear-gradient(180deg,rgba(236,226,214,0) 0%,rgba(236,226,214,.7) 55%,rgba(236,226,214,.86) 100%)}
@keyframes htSube{from{opacity:0;transform:translate(-50%,.14em)}to{opacity:1;transform:translate(-50%,0)}}
/* pie: lámpara y precio, H1, botones y el mando de las fotos */
.ht-pie{position:absolute;z-index:5;left:0;right:0;bottom:0;padding:0 16px calc(18px + env(safe-area-inset-bottom));pointer-events:none}
.ht-pie>*{pointer-events:auto}
.ht-mando{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -6px 6px}
.ht-flecha{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:1px solid rgba(43,33,27,.3);border-radius:var(--radius-full);background:rgba(244,238,227,.72);color:var(--tinta-h);cursor:pointer;
  transition:background var(--d-2) var(--c-suave),opacity var(--d-2) var(--c-suave)}
.ht-flecha svg{width:18px;height:18px}
.ht-flecha:hover{background:var(--crema)}
.ht-flecha[aria-disabled="true"]{opacity:.35;cursor:default}
.ht-cual{margin:0;font-size:var(--t-2xs);font-weight:500;letter-spacing:var(--track-label);text-transform:uppercase;color:var(--tinta-h)}
.ht-n{margin-left:6px;font-weight:400}
.ht-pieza{display:inline-block;font-size:var(--t-sm);font-weight:400;color:var(--tinta-h);text-decoration:none;border-bottom:1px solid rgba(43,33,27,.35);padding:4px 0 2px}
.ht-pieza span{font-weight:500;letter-spacing:var(--track-ui);text-transform:uppercase;font-size:var(--t-2xs);margin-right:6px}
.ht-pieza:hover{border-bottom-color:currentColor}
.ht h1{margin:8px 0 0;font-size:clamp(23px,6.6vw,27px);color:var(--tinta-h);max-width:19ch;line-height:1.1;text-wrap:balance}
.ht .botones{margin:14px 0 0;flex-wrap:nowrap}
.ht .btn{flex:1 1 auto;padding:0 16px;color:var(--tinta-h);border-color:rgba(43,33,27,.55);background:rgba(244,238,227,.55)}
.ht .btn.lleno{flex-grow:1.6;background:var(--verde);border-color:var(--verde);color:#fff}
.ht a:focus-visible,.ht button:focus-visible{outline:2px solid var(--tinta-h);outline-offset:3px}
.ht-pista:focus-visible{outline:2px solid var(--tinta-h);outline-offset:-4px}
.ht-sigue{margin:0 0 28px}.ht-sigue .intro{margin:0}
/* horizontal: la foto a todo el alto, en el centro; texto abajo a la izquierda y mando abajo a la derecha */
@media(min-aspect-ratio:2301/2000){
  .ht-foto{--fs:30cqw;top:0;width:calc(var(--vh)*.7111)}
  .ht-cab{justify-content:flex-start;padding:22px clamp(20px,3.4vw,56px)}
  .ht-pie{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:0 clamp(20px,3.4vw,56px) clamp(20px,4vh,44px)}
  .ht-mando{order:2;margin:0;gap:14px}
  .ht-texto{order:1;position:relative;max-width:min(36vw,520px)}
  .ht h1{font-size:clamp(28px,2.4vw,42px);max-width:17ch}
  .ht .botones{flex-wrap:wrap}.ht .btn,.ht .btn.lleno{flex:0 0 auto;padding:0 22px}
  .ht-amb{object-position:50% 16%}
  .ht-d3::after{display:none}
  .ht-texto::before{content:"";position:absolute;z-index:-1;inset:-90px -120px -60px -110px;pointer-events:none;opacity:0;
    background:radial-gradient(closest-side,rgba(240,231,220,.94) 0%,rgba(240,231,220,.86) 55%,rgba(240,231,220,0) 100%);transition:opacity var(--d-3) var(--c-suave)}
  .ht[data-diapo="3"] .ht-texto::before{opacity:1}
}
@media(min-aspect-ratio:2301/2000) and (max-height:560px){
  .ht-texto{max-width:44vw}.ht h1{font-size:24px}.ht .botones{margin-top:8px}
}
@media(min-width:700px) and (max-aspect-ratio:23/20){
  .ht-pie{padding:0 40px 36px}.ht h1{font-size:40px}.ht .btn,.ht .btn.lleno{flex:0 0 auto;padding:0 24px}
}
@media(prefers-reduced-motion:reduce){
  .ht *{animation-duration:.01ms!important;animation-delay:0s!important;transition-duration:.01ms!important}
}
/* TRIADA de lado a lado: ámbar quemado que se funde con el vidrio (multiplicar), letras separadas y más altas */
.ht-palabra{left:calc(50% - 50vw);width:100vw;box-sizing:border-box;padding:0 3.5vw;display:flex;justify-content:space-between;transform:scaleY(1.75);transform-origin:50% 0;
  --fs:min(18.5vw,26vh);font-size:var(--fs);letter-spacing:0;text-indent:0;color:#9A4F08;mix-blend-mode:multiply;opacity:.9;text-shadow:none;animation:htFunde var(--d-5) var(--c-autor) .15s both}
.ht-palabra i{font-style:normal}
@keyframes htFunde{from{opacity:0}to{opacity:.9}}
@media(min-aspect-ratio:2301/2000){.ht-palabra{--fs:min(17vw,34vh);padding:0 3vw;top:calc(var(--ty) - 6vh);transform:scaleY(1.32)}}
`;

  const js = `<script>
// Hero Triada: alto fijo para el navegador de Instagram/Facebook y deslizamiento con
// el dedo (nativo), arrastre con mouse, flechas en pantalla y teclado.
(function(){
  var d=document.documentElement,ancho=innerWidth;
  function fijar(){d.style.setProperty("--vh-fijo",innerHeight+"px")}
  fijar();
  addEventListener("resize",function(){if(innerWidth!==ancho){ancho=innerWidth;fijar()}},{passive:true});
  addEventListener("orientationchange",function(){setTimeout(fijar,250)});
  var p=document.getElementById("htPista");if(!p)return;
  var diapos=p.children,n=diapos.length,i=-1,t=0,quieto=matchMedia("(prefers-reduced-motion: reduce)");
  var antes=document.getElementById("htAntes"),despues=document.getElementById("htDespues");
  var nombre=document.getElementById("htNombre"),num=document.getElementById("htN");
  function ir(k){k=Math.max(0,Math.min(n-1,k));t=k;p.scrollTo({left:k*p.clientWidth,behavior:quieto.matches?"auto":"smooth"})}
  function marcar(){
    var k=Math.round(p.scrollLeft/Math.max(1,p.clientWidth));if(k===i)return;i=k;
    nombre.textContent=diapos[k].getAttribute("data-nombre");num.textContent=(k+1)+"/"+n;
    antes.setAttribute("aria-disabled",k===0?"true":"false");despues.setAttribute("aria-disabled",k===n-1?"true":"false");
    for(var j=0;j<n;j++)diapos[j].setAttribute("aria-hidden",j===k?"false":"true");
    p.parentNode.setAttribute("data-diapo",k+1);
  }
  var pend=0,fin;p.addEventListener("scroll",function(){if(!pend)pend=requestAnimationFrame(function(){pend=0;marcar()});
    clearTimeout(fin);fin=setTimeout(function(){if(!arr)t=Math.round(p.scrollLeft/Math.max(1,p.clientWidth))},140)},{passive:true});
  antes.addEventListener("click",function(){ir(t-1)});
  despues.addEventListener("click",function(){ir(t+1)});
  document.getElementById("heroTriada").addEventListener("keydown",function(e){
    if(e.target.closest&&e.target.closest("a"))return;
    if(e.key==="ArrowRight"){e.preventDefault();ir(t+1)}else if(e.key==="ArrowLeft"){e.preventDefault();ir(t-1)}
    else if(e.key==="Home"&&e.target===p){e.preventDefault();ir(0)}else if(e.key==="End"&&e.target===p){e.preventDefault();ir(n-1)}
  });
  // arrastre con mouse (en táctil el deslizamiento es el nativo del navegador)
  var x0=0,s0=0,arr=false,movio=0;
  p.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse"||e.button!==0)return;arr=true;movio=0;x0=e.clientX;s0=p.scrollLeft;p.classList.add("arrastra");p.setPointerCapture(e.pointerId)});
  p.addEventListener("pointermove",function(e){if(!arr)return;movio=e.clientX-x0;p.scrollLeft=s0-movio});
  function soltar(){if(!arr)return;arr=false;p.classList.remove("arrastra");
    var base=Math.round(s0/Math.max(1,p.clientWidth)),k=base;if(movio<-50)k=base+1;else if(movio>50)k=base-1;ir(k)}
  p.addEventListener("pointerup",soltar);p.addEventListener("pointercancel",soltar);
  addEventListener("resize",function(){p.scrollLeft=i*p.clientWidth},{passive:true});
  marcar();
})();
</script>`;
  return { css, html, js };
};
