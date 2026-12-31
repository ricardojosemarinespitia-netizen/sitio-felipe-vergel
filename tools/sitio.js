// Arma una página con la MISMA estructura de la principal: todo sale de index.html
// (estilos, encabezado, logo, menú, pie, avisos y botones flotantes). Si cambia index.html, regenerar.
const fs = require('fs');
const ix = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');
// sin estilos ni comentarios: dentro de ellos se menciona «<script» y la búsqueda se corría
const sinRuido = ix.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
const toma = (re, que) => { const m = sinRuido.match(re); if (!m) throw new Error('No encuentro en index.html: ' + que); return m[0]; };
const scripts = [...sinRuido.matchAll(/<script(?:\s[^>]*)?>[\s\S]*?<\/script>/g)].map(m => m[0]);
const script = (marca, que) => { const s = scripts.find(x => x.includes(marca)); if (!s) throw new Error('No encuentro el script ' + que); return s; };
const rutas = s => s
  .replace(/href="#top"/g, 'href="/"')
  .replace(/href="#(?=[a-z])/g, 'href="/#')
  .replace(/(src|href)="(?!https?:|\/|#|tel:|mailto:|data:)/g, '$1="/');

const estilos = [...ix.matchAll(/<style>[\s\S]*?<\/style>/g)].map(m => m[0]).join('\n').replace(/url\((['"]?)fonts\//g, 'url($1/fonts/');
const nav = rutas(toma(/<nav class="nav" id="mainNav"[\s\S]*?<\/nav>/, 'nav')).replace('class="nav"', 'class="nav scrolled"');
const menu = rutas(ix.slice(ix.indexOf('<div class="hm-scrim" id="hmScrim"'), ix.indexOf('<div id="top"></div>')));
const pie = rutas(toma(/<footer class="fv-footer"[\s\S]*?<\/footer>/, 'pie'));
const flotantes = rutas(ix.slice(ix.indexOf('<!-- Botón flotante Llamar ahora'), ix.indexOf('</a>', ix.indexOf('class="wa-float"')) + 4));
const cookies = toma(/<div class="cookie-banner" id="cookieBanner"[\s\S]*?<\/button>\s*<\/div>/, 'aviso de cookies');
const jsCookies = toma(/\/\/ COOKIES BANNER[\s\S]*?\n\}\)\(\);/, 'script de cookies');
const jsMenu = script("getElementById('hmMenuBtn')", 'del menú');
const enlaces = [...ix.matchAll(/<link[^>]+(?:fonts\.googleapis|fonts\.gstatic|tokens\.css|rel="icon"|apple-touch-icon)[^>]*>/g)].map(m => rutas(m[0])).join('\n');
const csp = toma(/<meta http-equiv="Content-Security-Policy"[^>]*>/, 'CSP');
const pixel = script("fbq('init'", 'del píxel');
const gtag = (ix.match(/<!-- Google tag \(gtag\.js\) -->[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/) || [])[0];
if (!gtag) throw new Error('No encuentro Google en index.html');
const clarity = script('clarity.ms/tag', 'de Clarity');

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pesos = n => '$' + n.toLocaleString('es-CO');

// Tarjeta igual a la de «Nueva colección» de la principal (.cmx-card).
// La misma foto en WebP cuando existe: pesa la tercera parte.
const liviana = f => { const w = f.replace(/\.(jpe?g|png)(?=\?|$)/i, '.webp'); return require('fs').existsSync(require('path').join(__dirname, '..', w.split('?')[0])) ? w : f; };
const tarjeta = (p, alt) => `<a class="cmx-card" href="/pieza/${p.id}/"><span class="cmx-foto"><img src="/${esc(liviana(p.images[0]))}" alt="${esc(p.name)}, ${alt}" width="600" height="750" loading="lazy" decoding="async"></span><span class="cmx-info"><span class="cmx-forma">${esc(p.size)}</span><span class="cmx-nombre">${esc(p.name.replace(/^Centro de Mesa /, ''))}</span><span class="cmx-colores">${esc(p.colors.join(', '))}</span><span class="cmx-pie"><span class="cmx-precio">${pesos(p.price).replace('$', '')}</span><span class="cmx-ver">Ver la pieza</span></span></span></a>`;

const seccion = ({ id, eyebrow, titulo, texto, piezas, alt }) => `<section class="cmx"${id ? ` id="${id}"` : ''}><div class="container">
  <div class="cmx-head"><p class="cmx-eyebrow">${eyebrow}</p><h2 class="cmx-title">${titulo}</h2><p class="cmx-copy">${texto}</p></div>
  <div class="cmx-grid pocos">
${piezas.map(p => '    ' + tarjeta(p, alt)).join('\n')}
  </div>
</div></section>`;

const envios = `<section class="cmx pg-envios"><div class="container">
  <div class="cmx-head"><p class="cmx-eyebrow">Compras y envíos</p><h2 class="cmx-title">Envíos <em>y entrega</em></h2><p class="cmx-copy">La pieza se elabora a mano después de tu compra y se envía en 8 días hábiles. El envío depende del tamaño de las piezas.</p></div>
  <ul class="pg-lista"><li>Pieza pequeña (vasos, solitarios, candelabros): $20.000</li><li>Pieza mediana (floreros, porta plantas dobles, pedestal): $30.000</li><li>Pieza grande (centros de mesa y bandejas grandes): $45.000</li><li>Lámpara Triada: $85.000</li><li>Varias piezas: se cobra la más grande y un valor menor por cada pieza adicional</li><li>Bucaramanga, Floridablanca, Girón y Piedecuesta: gratis</li></ul>
  <p class="cmx-copy">Si tu pieza llega dañada, mira la <a href="/devoluciones/">política de devoluciones</a>. <a href="/#catalogo">Ver toda la tienda</a></p>
</div></section>`;

function pagina({ titulo, desc, url, imagen, ld, css = '', cuerpo, js = '' }) {
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${pixel}
${csp}
<meta name="referrer" content="strict-origin-when-cross-origin">
${gtag}
<title>${titulo}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${imagen}">
<meta property="og:url" content="${url}">
<meta name="format-detection" content="telephone=no">
${enlaces}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="https://accounts.google.com/gsi/client" async defer></script>
<script src="/perfil.js?v=20261224a" defer></script>
${estilos}
<style>
/* solo lo propio de estas páginas */
/* el logo se ve siempre: sin la entrada que lo deja transparente mientras carga */
.nav .nav-logo img,.fv-footer .fvf-brand img{animation:none!important;opacity:1!important}
#navProfile{border-radius:50%}
.pg-envios{padding-top:0}.pg-lista{margin:0 0 24px;padding-left:18px}.pg-lista li{margin:6px 0}.pg-envios a{color:var(--verde)}
${css}
</style>
${clarity}
</head>
<body>
${nav}
${menu}
${cuerpo}
${pie}
${flotantes}
${cookies}
<script>
(function(){
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var carrito=[];try{carrito=JSON.parse(localStorage.getItem('fv_checkout_cart')||'[]')}catch(e){}
  var n=document.getElementById('cartCount');if(n)n.textContent=carrito.reduce(function(s,i){return s+i.qty},0);
  var c=document.getElementById('openCart');if(c)c.addEventListener('click',function(){location.href=carrito.length?'/customer-info.html':'/#catalogo'});
})();
${jsCookies}
</script>
${jsMenu}
${js}
<script src="/origen.js?v=2" defer></script>
</body>
</html>
`;
}
module.exports = { pagina, seccion, envios };
