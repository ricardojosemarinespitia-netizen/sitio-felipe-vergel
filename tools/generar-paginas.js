// Genera las páginas que Google puede leer sin JavaScript. Correr después de cambiar products.js o product.html:
//   node tools/generar-paginas.js
const fs = require('fs'), path = require('path'), vm = require('vm');
process.chdir(path.join(__dirname, '..'));
const WEB = 'https://felipevergel.com';
const c = { console, Date, Math, JSON, Intl, setTimeout() {}, setInterval() {}, localStorage: { getItem() { return null; }, setItem() {} }, document: { addEventListener() {}, querySelectorAll() { return []; }, getElementById() { return null; } } };
c.window = c; vm.createContext(c);
vm.runInContext(fs.readFileSync('products.js', 'utf8') + ';this.__P=PRODUCTS', c);
const piezas = c.__P.filter(p => !p.hidden && p.images && p.images[0]);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pesos = n => '$' + n.toLocaleString('es-CO');
const foto = r => WEB + '/' + r.split('?')[0];
const escribe = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const tpl = fs.readFileSync('product.html', 'utf8').replace(/\r\n/g, '\n');
function cambia(s, a, b) { if (!s.includes(a)) throw new Error('No está en product.html: ' + a); return s.replace(a, () => b); }

for (const p of piezas) {
  const url = `${WEB}/pieza/${p.id}/`, titulo = `${p.name} en vidrio hecho a mano | Felipe Vergel`;
  const desc = `${p.name}: ${p.uses} Vidrio hecho a mano en vitrofusión. ${p.size}. ${pesos(p.price)}. Envío a toda Colombia.`;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku || p.id, image: p.images.slice(0, 5).map(foto), description: desc,
    brand: { '@type': 'Brand', name: 'Felipe Vergel' }, offers: { '@type': 'Offer', url, price: p.price, priceCurrency: 'COP', availability: 'https://schema.org/InStock' } };
  let s = tpl;
  s = cambia(s, '<head>', '<head>\n<base href="/">');
  s = cambia(s, '<title>Pieza · Felipe Vergel Arte en Vidrio</title>', `<title>${esc(titulo)}</title>\n<link rel="canonical" href="${url}">\n<meta property="og:title" content="${esc(titulo)}">\n<meta property="og:image" content="${foto(p.images[0])}">\n<meta property="og:url" content="${url}">\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n<script>window.FV_PID=${JSON.stringify(p.id)}</script>`);
  s = cambia(s, 'content="Pieza única en vidrio del artista plástico Felipe Vergel. Vitrofusión artesanal."', `content="${esc(desc)}"`);
  s = cambia(s, '<span class="current" id="crumbName">Pieza</span>', `<span class="current" id="crumbName">${esc(p.name)}</span>`);
  s = cambia(s, '<h1 class="p-name" id="pName">Cargando…</h1>', `<h1 class="p-name" id="pName">${esc(p.name)}</h1>`);
  s = cambia(s, '<span class="p-price" id="pPrice"></span>', `<span class="p-price" id="pPrice">${pesos(p.price)}</span>`);
  s = cambia(s, '<img id="mainImg" alt="">', `<img id="mainImg" src="${esc(p.images[0])}" alt="${esc(p.name)} en vidrio">`);
  s = cambia(s, '<dl id="pSpecs"></dl>', `<dl id="pSpecs"><dt>Tamaño</dt><dd>${esc(p.size)}</dd><dt>Materiales</dt><dd>${esc(p.materials)}</dd><dt>Usos</dt><dd>${esc(p.uses)}</dd></dl>`);
  escribe(`pieza/${p.id}/index.html`, s);
}

// Página de lámparas
const lamparas = piezas.filter(p => p.cat === 'lamparas').sort((a, b) => a.price - b.price);
const cabeza = tpl.slice(tpl.indexOf('<head>') + 6, tpl.indexOf('<title>')).replace(/<meta http-equiv="(Cache-Control|Pragma|Expires)"[^>]*>\n?/g, '');
const csp = tpl.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0];
const clarity = tpl.match(/<script type="text\/javascript">[\s\S]*?clarity[\s\S]*?<\/script>/)[0];
const gtagBloque = tpl.match(/<!-- Google tag \(gtag\.js\) -->[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/)[0];
const pixel = tpl.slice(tpl.indexOf('<head>') + 6, tpl.indexOf('</script>', tpl.indexOf("fbq('track', 'PageView')")) + 9);
const titulo = 'Lámparas de vidrio hechas a mano en Colombia | Felipe Vergel';
const desc = `Lámparas colgantes de vidrio hechas a mano en vitrofusión en Floridablanca, para comedor, cocina y sala. Desde ${pesos(lamparas[0].price)}. Envío a toda Colombia.`;
const lista = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: lamparas.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${WEB}/pieza/${p.id}/`, name: p.name })) };
const wa = 'https://wa.me/573116214726?text=' + encodeURIComponent('Hola Felipe! Estoy viendo las lámparas de vidrio de tu página y quiero comprar una.');
const tarjetas = lamparas.map((p, i) => `    <li><a href="/pieza/${p.id}/">
      <img src="/${esc(p.images[0])}" alt="${esc(p.name)}, lámpara colgante de vidrio" width="600" height="750"${i > 1 ? ' loading="lazy"' : ''} decoding="async">
      <h3>${esc(p.name)}</h3><p>${esc(p.size)}</p><p class="colores">${esc(p.colors.join(', '))}</p>
      <span class="precio">${pesos(p.price)}</span><span class="ver">Ver y comprar</span></a></li>`).join('\n');
escribe('lamparas-de-vidrio/index.html', `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${pixel.slice(pixel.indexOf('<script'))}
${csp}
<meta name="referrer" content="strict-origin-when-cross-origin">
${gtagBloque}
<title>${titulo}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${WEB}/lamparas-de-vidrio/">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${foto(lamparas[lamparas.length - 1].images[0])}">
<meta property="og:url" content="${WEB}/lamparas-de-vidrio/">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/img/logo/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/tokens.css?v=4">
<script type="application/ld+json">${JSON.stringify(lista)}</script>
<style>
*{box-sizing:border-box}body{margin:0;background:var(--crema);color:var(--tinta);font-family:'Jost',-apple-system,sans-serif;font-weight:300;line-height:1.6}
header{display:flex;justify-content:center;padding:14px;border-bottom:1px solid var(--linea)}header img{height:40px;width:auto}
main{max-width:1100px;margin:0 auto;padding:22px 16px 120px}
h1,h2,h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;color:var(--verde-dark);line-height:1.15;margin:0}
h1{font-size:clamp(30px,6vw,48px)}h2{font-size:28px;margin:44px 0 12px}
.intro{margin:10px 0 0;max-width:640px}.datos{margin:10px 0 0;font-size:14px;color:var(--tinta-soft)}
.botones{display:flex;gap:8px;margin:14px 0 20px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px;border-radius:2px;border:1px solid var(--verde);text-decoration:none;font-size:11px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--verde)}
.btn.lleno{background:var(--verde);color:#fff}
ul.piezas{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(2,1fr);gap:14px 10px}
@media(min-width:900px){ul.piezas{grid-template-columns:repeat(4,1fr);gap:20px}}
.piezas a{display:flex;flex-direction:column;height:100%;text-decoration:none;color:inherit}
.piezas img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:2px;background:#fff}
.piezas h3{font-size:20px;margin-top:8px}.piezas p{margin:2px 0;font-size:12.5px;color:var(--tinta-soft)}
.precio{margin-top:auto;padding-top:6px;font-size:17px;font-weight:500}.ver{font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--verde);text-decoration:underline;text-underline-offset:5px}
.lista{padding-left:18px}.lista li{margin:4px 0}main a{color:var(--verde)}
.hero{display:flex;flex-direction:column;background:var(--verde-dark);color:var(--crema)}
.hero-foto{display:block;height:52vh;height:52svh;min-height:260px;overflow:hidden}.hero-foto img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 36%}
.hero-texto{padding:20px 16px 24px}.hero h1{color:var(--crema)}.hero .intro{margin-top:10px;font-size:15px}.hero .botones{margin:16px 0 12px}.hero .datos{margin:0;color:var(--crema);opacity:.75;font-size:12.5px}
.hero .btn{color:var(--crema);border-color:rgba(244,238,227,.6)}.hero .btn.lleno{background:var(--verde);border-color:var(--verde);color:#fff}
@media(min-width:900px){.hero{flex-direction:row-reverse;height:min(calc(100vh - 70px),860px);min-height:560px}.hero-foto{flex:0 0 40%;height:100%}.hero-foto img{object-position:50% 30%}.hero-texto{flex:1 1 50%;align-self:center;padding:40px 56px;max-width:none}.hero h1{font-size:clamp(40px,4.4vw,64px);max-width:12ch}.hero .intro{max-width:44ch;font-size:17px}}
</style>
${clarity}
</head>
<body>
<header><a href="/"><img src="/img/logo/logo_fv_ladrillo.png" alt="Felipe Vergel · Arte en Vidrio"></a></header>
<section class="hero">
  <picture class="hero-foto"><img src="/img/lampara-triada/hero-1200.webp" srcset="/img/lampara-triada/hero-720.webp 720w, /img/lampara-triada/hero-1200.webp 1200w" sizes="(min-width:900px) 40vw, 100vw" width="1200" height="1800" alt="Lámpara Triada, lámpara de vidrio ámbar hecha a mano por Felipe Vergel" fetchpriority="high"></picture>
  <div class="hero-texto">
    <h1>Lámparas colgantes de vidrio hechas a mano</h1>
    <p class="intro">Cada lámpara se hace una por una en vitrofusión, en Floridablanca. Para comedor, cocina o sala.</p>
    <div class="botones"><a class="btn lleno" href="#piezas">Ver las lámparas</a><a class="btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a></div>
    <p class="datos">Desde ${pesos(lamparas[0].price)} · Se envía en 8 días hábiles · Envío gratis en el área metropolitana de Bucaramanga</p>
  </div>
</section>
<main>
  <ul class="piezas" id="piezas">
${tarjetas}
  </ul>
  <h2>Envíos y tiempo de entrega</h2>
  <p>La pieza se elabora a mano después de tu compra y se envía en 8 días hábiles. El envío se calcula sobre el valor de la compra:</p>
  <ul class="lista"><li>Hasta $180.000: 25 %</li><li>De $180.001 a $310.000: 15 %</li><li>Más de $310.000: 10 %</li><li>Bucaramanga, Floridablanca, Girón y Piedecuesta: gratis</li></ul>
  <p>Si tu pieza llega dañada, mira la <a href="/devoluciones/">política de devoluciones</a>.</p>
  <h2>Cómo es cada lámpara</h2>
  <p>El vidrio se funde en horno y toma su forma y textura, por eso ninguna pieza es idéntica a otra. Usan casquillo E27 (la rosca corriente de bombillo). Elige el color en la ficha de cada lámpara o escríbenos para resolver dudas de tamaño antes de comprar.</p>
  <p><a href="/">Ver toda la tienda</a></p>
</main>
<script>
if(typeof fbq==='function')fbq('track','ViewContent',{content_ids:${JSON.stringify(lamparas.map(p => p.sku || p.id))},content_type:'product',content_category:'lamparas',currency:'COP'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a&&typeof fbq==='function')fbq('track','Contact',{source:'lamparas_pagina',content_name:'Lámparas de vidrio'})},true);
</script>
<script src="/origen.js?v=2" defer></script>
</body>
</html>
`);

require('./generar-centros.js')({ piezas, tpl, esc, pesos, foto, escribe, WEB });

const urls = ['/', '/lamparas-de-vidrio/', '/centros-de-mesa/', '/devoluciones/', ...piezas.map(p => `/pieza/${p.id}/`)];
escribe('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `  <url><loc>${WEB}${u}</loc></url>`).join('\n') + '\n</urlset>\n');
escribe('robots.txt', `User-agent: *\nAllow: /\nDisallow: /checkout.html\nDisallow: /customer-info.html\n\nSitemap: ${WEB}/sitemap.xml\n`);
console.log(piezas.length, 'piezas,', lamparas.length, 'lámparas,', urls.length, 'URLs');
