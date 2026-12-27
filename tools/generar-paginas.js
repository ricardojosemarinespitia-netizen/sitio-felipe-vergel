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

// Página de lámparas (misma estructura de la principal: ver sitio.js)
const sitio = require('./sitio');
const lamparas = piezas.filter(p => p.cat === 'lamparas').sort((a, b) => b.price - a.price); // siempre de mayor a menor precio;
const desc = `Lámparas colgantes de vidrio hechas a mano en vitrofusión en Floridablanca, para comedor, cocina y sala. Desde ${pesos(lamparas[lamparas.length - 1].price)}. Envío a toda Colombia.`;
const lista = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: lamparas.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${WEB}/pieza/${p.id}/`, name: p.name })) };
const wa = 'https://wa.me/573116214726?text=' + encodeURIComponent('Hola Felipe! Estoy viendo las lámparas de vidrio de tu página y quiero comprar una.');
const hf = require('./hero-fotos');
const lamp = id => lamparas.find(p => p.id === id);
const heroLamparas = hf.html({ aria: 'Lámparas destacadas', h1: 'Lámparas colgantes de vidrio hechas a mano', boton: 'Ver lámparas',
  wa: 'https://wa.me/573116214726?text=' + encodeURIComponent('Hola Felipe! Estoy viendo las lámparas de vidrio de tu página y quiero comprar una.'),
  datos: `Desde ${pesos(lamparas[lamparas.length - 1].price)} · Se envía en 8 días hábiles · Gratis en el área metropolitana de Bucaramanga`,
  slides: [['triada', lamp('lampara-triada'), 'Triada'], ['coral', lamp('lampara-caribe-coral'), 'Coral'], ['brisa', lamp('lampara-caribe-brisa'), 'Brisa']]
    .map(([f, pieza, rotulo]) => ({ base: '/img/lamparas-hero/' + f, pieza, rotulo, precio: pesos(pieza.price) })) });
escribe('lamparas-de-vidrio/index.html', sitio.pagina({
  titulo: 'Lámparas de vidrio hechas a mano en Colombia | Felipe Vergel', desc, url: `${WEB}/lamparas-de-vidrio/`, imagen: foto('img/lamparas-hero/triada-pc.webp'), ld: lista, css: hf.css,
  cuerpo: heroLamparas + '\n' + sitio.seccion({ id: 'piezas', eyebrow: 'Iluminación de autor', titulo: 'Lámparas <em>colgantes</em>', texto: 'Cada lámpara se hace una por una en vitrofusión, en Floridablanca. Casquillo E27. Desde ' + pesos(lamparas[lamparas.length - 1].price) + '.', piezas: lamparas, alt: 'lámpara colgante de vidrio' }) + '\n' + sitio.envios,
  js: `${hf.js}
<script>
if(typeof fbq==='function')fbq('track','ViewContent',{content_ids:${JSON.stringify(lamparas.map(p => p.sku || p.id))},content_type:'product',content_category:'lamparas',currency:'COP'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a&&typeof fbq==='function')fbq('track','Contact',{source:'lamparas_pagina',content_name:'Lámparas de vidrio'})},true);
</script>`
}));

require('./generar-categorias.js')({ piezas, pesos, foto, escribe, WEB });
require('./generar-centros.js')({ piezas, tpl, esc, pesos, foto, escribe, WEB });

const urls = ['/', '/lamparas-de-vidrio/', '/centros-de-mesa/', ...require('./categorias').filter(c => c.slides).map(c => `/${c.url}/`), '/devoluciones/', '/privacidad/', ...piezas.map(p => `/pieza/${p.id}/`)];
escribe('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `  <url><loc>${WEB}${u}</loc></url>`).join('\n') + '\n</urlset>\n');
escribe('robots.txt', `User-agent: *\nAllow: /\nDisallow: /checkout.html\nDisallow: /customer-info.html\n\nSitemap: ${WEB}/sitemap.xml\n`);
console.log(piezas.length, 'piezas,', lamparas.length, 'lámparas,', urls.length, 'URLs');
