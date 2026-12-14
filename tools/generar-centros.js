// Página /centros-de-mesa/. La llama generar-paginas.js; no editar el HTML generado.
module.exports = function ({ piezas, tpl, esc, pesos, foto, escribe, WEB }) {
  const de = id => { const p = piezas.find(x => x.id === id); if (!p) throw new Error('Falta la pieza ' + id); return p; };
  const centros = ['bandeja-folia-hoja', 'bandeja-folia-hoja-xl', 'centro-mesa-huella', 'centro-mesa-huella-xl', 'batea-pliegues', 'centro-mesa-marea'].map(de);
  const regalos = ['candelabro-manta', 'candelabro-arco'].map(de);
  const todas = centros.concat(regalos);
  const min = Math.min(...centros.map(p => p.price));
  const sitio = require('./sitio');
  const titulo = 'Centros de mesa en vidrio hechos a mano | Felipe Vergel';
  const desc = `Centros de mesa en vidrio hechos a mano en vitrofusión en Floridablanca: Folia, Huella, Batea y Marea. Desde ${pesos(min)}. Envío a toda Colombia.`;
  const lista = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: todas.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${WEB}/pieza/${p.id}/`, name: p.name })) };
  const wa = 'https://wa.me/573116214726?text=' + encodeURIComponent('Hola Felipe! Estoy viendo los centros de mesa de tu página y quiero comprar uno.');
  const slides = [['folia-xl', de('bandeja-folia-hoja-xl'), 'Folia XL'], ['batea', de('batea-pliegues'), 'Batea'], ['huella', de('centro-mesa-huella'), 'Huella']];
  const diapositivas = slides.map(([f, p, n], i) => `    <a class="slide" href="/pieza/${p.id}/" aria-label="${esc(p.name)}, ${pesos(p.price)}">
      <picture><source media="(min-width:900px)" srcset="/img/centros-hero/${f}-pc.webp"><img src="/img/centros-hero/${f}-movil.webp" alt="${esc(p.name)} en vidrio, hecho a mano por Felipe Vergel"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>
      <span class="rotulo"><b>${n}</b><i>${pesos(p.price)}</i></span></a>`).join('\n');
  escribe('centros-de-mesa/index.html', sitio.pagina({
  titulo, desc, url: `${WEB}/centros-de-mesa/`, imagen: foto('img/centros-hero/batea-pc.webp'), ld: lista,
  css: `.cz{position:relative;height:100vh;height:100svh;min-height:480px;background:var(--verde-dark);color:#fff;overflow:hidden}
.carril{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.carril::-webkit-scrollbar{display:none}
.slide{position:relative;flex:0 0 100%;height:100%;scroll-snap-align:start;color:inherit;text-decoration:none}
.slide img{display:block;width:100%;height:100%;object-fit:cover}
.slide::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(33,24,19,.55) 0,rgba(33,24,19,0) 30%,rgba(33,24,19,0) 45%,rgba(33,24,19,.88) 100%)}
.rotulo{position:absolute;z-index:1;left:0;right:0;top:84px;display:flex;justify-content:center;align-items:baseline;gap:12px;text-shadow:0 2px 14px rgba(20,12,8,.7)}
.rotulo b{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(38px,9vw,96px);line-height:1}.rotulo i{font-style:normal;font-size:15px;font-weight:400}
.texto{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:0 16px 18px;text-align:center;pointer-events:none}.texto a,.texto button{pointer-events:auto}
.texto h1{color:#fff;font-size:clamp(27px,5vw,46px)}.texto p{margin:8px 0 0;font-size:13px}
.botones{display:flex;gap:8px;justify-content:center;margin-top:84px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:2px;border:1px solid rgba(255,255,255,.7);color:#fff;text-decoration:none;font-size:11px;font-weight:500;letter-spacing:.14em;text-transform:uppercase}
.btn.lleno{background:var(--verde);border-color:var(--verde)}
.puntos{display:flex;justify-content:center;margin-top:6px}.puntos button{width:44px;height:28px;border:0;background:none;cursor:pointer;padding:0}
.puntos button::after{content:"";display:block;width:22px;height:2px;margin:0 auto;background:rgba(255,255,255,.4)}.puntos button[aria-current="true"]::after{background:#fff}
.texto{padding-left:62px;padding-right:62px}.texto .btn{padding:0 12px;letter-spacing:.08em;white-space:nowrap}@media(min-width:900px){.texto{padding-left:16px;padding-right:16px}.texto .btn{padding:0 18px;letter-spacing:.14em}}
.texto h1{font-family:'Cormorant Garamond',serif;font-weight:400;margin:0;line-height:1.1}.texto p{line-height:1.5}
.texto{padding-left:62px;padding-right:62px}.texto .btn{padding:0 12px;letter-spacing:.08em;white-space:nowrap}@media(min-width:900px){.texto{padding-left:16px;padding-right:16px}.texto .btn{padding:0 18px;letter-spacing:.14em}}`,
  cuerpo: `<section class="cz" aria-label="Centros de mesa destacados">
  <div class="carril" id="carril">
${diapositivas}
  </div>
  <div class="texto">
    <h1>Centros de mesa en vidrio hechos a mano</h1>
    <p>Desde ${pesos(min)} · Se envía en 8 días hábiles · Gratis en el área metropolitana de Bucaramanga</p>
    <div class="botones"><a class="btn lleno" href="#piezas">Ver y comprar</a><a class="btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a></div>
    <div class="puntos">${slides.map((s, i) => `<button type="button" aria-label="Ver ${s[2]}" aria-current="${!i}"></button>`).join('')}</div>
  </div>
</section>
` + sitio.seccion({ id: 'piezas', eyebrow: 'Para la mesa', titulo: 'Centros <em>de mesa</em>', texto: 'Folia, Huella, Batea y Marea: fruteros y piezas para el centro de la mesa. Desde ' + pesos(min) + '.', piezas: centros, alt: 'centro de mesa en vidrio' }) + '\n' + sitio.seccion({ eyebrow: 'Regalos', titulo: 'Para regalar <em>en Navidad</em>', texto: 'Candelabros en vidrio desde ' + pesos(Math.min(...regalos.map(p => p.price))) + '. Precio por unidad.', piezas: regalos, alt: 'candelabro en vidrio' }) + '\n' + sitio.envios,
  js: `<script>
(function(){var c=document.getElementById('carril'),b=[].slice.call(document.querySelectorAll('.puntos button'));
b.forEach(function(x,i){x.addEventListener('click',function(){c.scrollTo({left:i*c.clientWidth,behavior:'smooth'})})});
c.addEventListener('scroll',function(){var n=Math.round(c.scrollLeft/c.clientWidth);b.forEach(function(x,i){x.setAttribute('aria-current',i===n)})},{passive:true});})();
if(typeof fbq==='function')fbq('track','ViewContent',{content_ids:${JSON.stringify(todas.map(p => p.sku || p.id))},content_type:'product',content_category:'centros-mesa',currency:'COP'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a&&typeof fbq==='function')fbq('track','Contact',{source:'centros_pagina',content_name:'Centros de mesa'})},true);
</script>`
  }));
};
