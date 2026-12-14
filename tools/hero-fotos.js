// Hero de /lamparas-de-vidrio/ y /centros-de-mesa/: fotos a pantalla completa, deslizables.
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const css = `.cz{position:relative;height:100vh;height:100svh;min-height:480px;background:var(--verde-dark);color:#fff;overflow:hidden}
.carril{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.carril::-webkit-scrollbar{display:none}
.slide{position:relative;flex:0 0 100%;height:100%;scroll-snap-align:start;color:inherit;text-decoration:none}
.slide picture,.slide img{display:block;width:100%;height:100%;object-fit:cover}
.slide::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(33,24,19,.55) 0,rgba(33,24,19,0) 28%,rgba(33,24,19,0) 58%,rgba(33,24,19,.88) 100%)}
.rotulo{position:absolute;z-index:1;left:0;right:0;top:84px;display:flex;justify-content:center;align-items:baseline;gap:12px;text-shadow:0 2px 14px rgba(20,12,8,.7)}
.rotulo b{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(38px,9vw,84px);line-height:1}.rotulo i{font-style:normal;font-size:15px;font-weight:400}
.cz .texto{position:absolute;z-index:2;left:0;right:0;bottom:0;margin:0;padding:0 62px 8px;text-align:center;pointer-events:none;text-shadow:0 1px 8px rgba(20,12,8,.6)}
.cz .texto a,.cz .texto button{pointer-events:auto}
.cz .texto h1{margin:0;color:#fff;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(25px,3.4vw,40px);line-height:1.08}
.cz .texto p{margin:6px 0 0;font-size:12.5px;line-height:1.45}
.cz .botones{display:flex;gap:8px;justify-content:center;margin:12px 0 0}
.cz .btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 12px;border-radius:2px;border:1px solid rgba(255,255,255,.7);color:#fff;text-decoration:none;text-shadow:none;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.cz .btn.lleno{background:var(--verde);border-color:var(--verde)}
.puntos{display:flex;justify-content:center;margin-top:2px}.puntos button{width:44px;height:28px;border:0;background:none;cursor:pointer;padding:0}
.puntos button::after{content:"";display:block;width:22px;height:2px;margin:0 auto;background:rgba(255,255,255,.4)}.puntos button[aria-current="true"]::after{background:#fff}
@media(min-width:900px){.cz .texto{padding:0 16px 10px}.cz .btn{padding:0 18px;letter-spacing:.14em}.cz .texto h1{font-size:34px}.cz .botones{margin-top:10px}}`;

const js = `<script>
(function(){var c=document.getElementById('carril'),b=[].slice.call(document.querySelectorAll('.puntos button'));
b.forEach(function(x,i){x.addEventListener('click',function(){c.scrollTo({left:i*c.clientWidth,behavior:'smooth'})})});
c.addEventListener('scroll',function(){var n=Math.round(c.scrollLeft/c.clientWidth);b.forEach(function(x,i){x.setAttribute('aria-current',i===n)})},{passive:true});})();
</script>`;

// slides: [{ base: '/img/…/nombre' (-pc.webp y -movil.webp), pieza, rotulo, precio, pos }]
function html({ aria, slides, h1, datos, boton, wa }) {
  const d = slides.map((s, i) => `    <a class="slide" href="/pieza/${s.pieza.id}/" aria-label="${esc(s.pieza.name)}, ${s.precio}">
      <picture><source media="(min-width:900px)" srcset="${s.base}-pc.webp"><img src="${s.base}-movil.webp" alt="${esc(s.pieza.name)} en vidrio, hecho a mano por Felipe Vergel"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"${s.pos ? ` style="object-position:${s.pos}"` : ''}></picture>
      <span class="rotulo"><b>${s.rotulo}</b><i>${s.precio}</i></span></a>`).join('\n');
  return `<section class="cz" aria-label="${aria}">
  <div class="carril" id="carril">
${d}
  </div>
  <div class="texto">
    <h1>${h1}</h1>
    ${datos ? `<p>${datos}</p>` : ''}
    <div class="botones"><a class="btn lleno" href="#piezas">${boton}</a>${wa ? `<a class="btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div>
    <div class="puntos">${slides.map((s, i) => `<button type="button" aria-label="Ver ${s.rotulo}" aria-current="${!i}"></button>`).join('')}</div>
  </div>
</section>`;
}
module.exports = { css, js, html };
