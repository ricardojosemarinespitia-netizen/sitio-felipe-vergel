// Página /centros-de-mesa/. La llama generar-paginas.js; no editar el HTML generado.
module.exports = function ({ piezas, tpl, esc, pesos, foto, escribe, WEB }) {
  const de = id => { const p = piezas.find(x => x.id === id); if (!p) throw new Error('Falta la pieza ' + id); return p; };
  const centros = ['bandeja-folia-hoja', 'bandeja-folia-hoja-xl', 'centro-mesa-huella', 'centro-mesa-huella-xl', 'batea-pliegues', 'centro-mesa-marea'].map(de);
  const regalos = ['candelabro-manta', 'candelabro-arco'].map(de);
  const todas = centros.concat(regalos);
  const min = Math.min(...centros.map(p => p.price));
  const csp = tpl.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0];
  const clarity = tpl.match(/<script type="text\/javascript">[\s\S]*?clarity[\s\S]*?<\/script>/)[0];
  const gtag = tpl.match(/<!-- Google tag \(gtag\.js\) -->[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/)[0];
  const cab = tpl.slice(tpl.indexOf('<head>') + 6, tpl.indexOf('</script>', tpl.indexOf("fbq('track', 'PageView')")) + 9);
  const titulo = 'Centros de mesa en vidrio hechos a mano | Felipe Vergel';
  const desc = `Centros de mesa en vidrio hechos a mano en vitrofusión en Floridablanca: Folia, Huella, Batea y Marea. Desde ${pesos(min)}. Envío a toda Colombia.`;
  const lista = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: todas.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${WEB}/pieza/${p.id}/`, name: p.name })) };
  const wa = 'https://wa.me/573116214726?text=' + encodeURIComponent('Hola Felipe! Estoy viendo los centros de mesa de tu página y quiero comprar uno.');
  const slides = [['folia-xl', de('bandeja-folia-hoja-xl'), 'Folia XL'], ['batea', de('batea-pliegues'), 'Batea'], ['huella', de('centro-mesa-huella'), 'Huella']];
  const diapositivas = slides.map(([f, p, n], i) => `    <a class="slide" href="/pieza/${p.id}/" aria-label="${esc(p.name)}, ${pesos(p.price)}">
      <picture><source media="(min-width:900px)" srcset="/img/centros-hero/${f}-pc.webp"><img src="/img/centros-hero/${f}-movil.webp" alt="${esc(p.name)} en vidrio, hecho a mano por Felipe Vergel"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>
      <span class="rotulo"><b>${n}</b><i>${pesos(p.price)}</i></span></a>`).join('\n');
  const tarjetas = (arr, alt) => arr.map(p => `    <li><a href="/pieza/${p.id}/">
      <img src="/${esc(p.images[0])}" alt="${esc(p.name)}, ${alt}" width="600" height="750" loading="lazy" decoding="async">
      <h3>${esc(p.name)}</h3><p>${esc(p.size)}</p><p>${esc(p.colors.join(', '))}</p>
      <span class="precio">${pesos(p.price)}</span><span class="ver">Ver y comprar</span></a></li>`).join('\n');
  escribe('centros-de-mesa/index.html', `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${cab.slice(cab.indexOf('<script'))}
${csp}
<meta name="referrer" content="strict-origin-when-cross-origin">
${gtag}
<title>${titulo}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${WEB}/centros-de-mesa/">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${foto('img/centros-hero/batea-pc.webp')}">
<meta property="og:url" content="${WEB}/centros-de-mesa/">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/img/logo/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/tokens.css?v=4">
<script type="application/ld+json">${JSON.stringify(lista)}</script>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--crema);color:var(--tinta);font-family:'Jost',-apple-system,sans-serif;font-weight:300;line-height:1.6}
header{display:flex;justify-content:center;align-items:center;height:62px}header img{height:38px;width:auto}
h1,h2,h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;color:var(--verde-dark);line-height:1.15;margin:0}
.hero{position:relative;height:calc(100vh - 62px);height:calc(100svh - 62px);min-height:480px;background:var(--verde-dark);color:#fff;overflow:hidden}
.carril{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.carril::-webkit-scrollbar{display:none}
.slide{position:relative;flex:0 0 100%;height:100%;scroll-snap-align:start;color:inherit;text-decoration:none}
.slide img{display:block;width:100%;height:100%;object-fit:cover}
.slide::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(33,24,19,.55) 0,rgba(33,24,19,0) 30%,rgba(33,24,19,0) 45%,rgba(33,24,19,.88) 100%)}
.rotulo{position:absolute;z-index:1;left:0;right:0;top:14px;display:flex;justify-content:center;align-items:baseline;gap:12px;text-shadow:0 2px 14px rgba(20,12,8,.7)}
.rotulo b{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(38px,9vw,96px);line-height:1}.rotulo i{font-style:normal;font-size:15px;font-weight:400}
.texto{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:0 16px 18px;text-align:center;pointer-events:none}.texto a,.texto button{pointer-events:auto}
.texto h1{color:#fff;font-size:clamp(27px,5vw,46px)}.texto p{margin:8px 0 0;font-size:13px}
.botones{display:flex;gap:8px;justify-content:center;margin-top:14px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:2px;border:1px solid rgba(255,255,255,.7);color:#fff;text-decoration:none;font-size:11px;font-weight:500;letter-spacing:.14em;text-transform:uppercase}
.btn.lleno{background:var(--verde);border-color:var(--verde)}
.puntos{display:flex;justify-content:center;margin-top:6px}.puntos button{width:44px;height:28px;border:0;background:none;cursor:pointer;padding:0}
.puntos button::after{content:"";display:block;width:22px;height:2px;margin:0 auto;background:rgba(255,255,255,.4)}.puntos button[aria-current="true"]::after{background:#fff}
main{max-width:1100px;margin:0 auto;padding:30px 16px 60px}h2{font-size:30px;margin:0 0 14px}h2.sep{margin-top:48px}
ul.piezas{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(2,1fr);gap:18px 10px}
@media(min-width:900px){ul.piezas{grid-template-columns:repeat(3,1fr);gap:24px}ul.piezas.regalos{grid-template-columns:repeat(4,1fr)}}
.piezas a{display:flex;flex-direction:column;height:100%;text-decoration:none;color:inherit}
.piezas img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:2px;background:#fff}
.piezas h3{font-size:20px;margin-top:8px}.piezas p{margin:2px 0;font-size:12.5px;color:var(--tinta-soft)}
.precio{margin-top:auto;padding-top:6px;font-size:17px;font-weight:500}.ver{font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--verde);text-decoration:underline;text-underline-offset:5px}
.lista{padding-left:18px}main a{color:var(--verde)}
.texto{padding-left:62px;padding-right:62px}.texto .btn{padding:0 12px;letter-spacing:.08em;white-space:nowrap}@media(min-width:900px){.texto{padding-left:16px;padding-right:16px}.texto .btn{padding:0 18px;letter-spacing:.14em}}
${require('./flotantes').css}
</style>
${clarity}
</head>
<body>
<header><a href="/"><img src="/img/logo/logo_fv_ladrillo.png" alt="Felipe Vergel · Arte en Vidrio"></a></header>
<section class="hero" aria-label="Centros de mesa destacados">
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
<main>
  <h2 id="piezas">Centros de mesa</h2>
  <ul class="piezas">
${tarjetas(centros, 'centro de mesa en vidrio')}
  </ul>
  <h2 class="sep">Para regalar en Navidad</h2>
  <p>Candelabros en vidrio desde ${pesos(Math.min(...regalos.map(p => p.price)))}. Precio por unidad.</p>
  <ul class="piezas regalos">
${tarjetas(regalos, 'candelabro en vidrio')}
  </ul>
  <h2 class="sep">Envíos y tiempo de entrega</h2>
  <p>La pieza se elabora a mano después de tu compra y se envía en 8 días hábiles. El envío se calcula sobre el valor de la compra:</p>
  <ul class="lista"><li>Hasta $180.000: 25 %</li><li>De $180.001 a $310.000: 15 %</li><li>Más de $310.000: 10 %</li><li>Bucaramanga, Floridablanca, Girón y Piedecuesta: gratis</li></ul>
  <p>Si tu pieza llega dañada, mira la <a href="/devoluciones/">política de devoluciones</a>. <a href="/">Ver toda la tienda</a></p>
</main>
<script>
(function(){var c=document.getElementById('carril'),b=[].slice.call(document.querySelectorAll('.puntos button'));
b.forEach(function(x,i){x.addEventListener('click',function(){c.scrollTo({left:i*c.clientWidth,behavior:'smooth'})})});
c.addEventListener('scroll',function(){var n=Math.round(c.scrollLeft/c.clientWidth);b.forEach(function(x,i){x.setAttribute('aria-current',i===n)})},{passive:true});})();
if(typeof fbq==='function')fbq('track','ViewContent',{content_ids:${JSON.stringify(todas.map(p => p.sku || p.id))},content_type:'product',content_category:'centros-mesa',currency:'COP'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a&&typeof fbq==='function')fbq('track','Contact',{source:'centros_pagina',content_name:'Centros de mesa'})},true);
</script>
${require('./flotantes').html}
<script src="/origen.js?v=2" defer></script>
</body>
</html>
`);
};
