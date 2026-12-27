// Página /centros-de-mesa/. La llama generar-paginas.js; no editar el HTML generado.
module.exports = function ({ piezas, tpl, esc, pesos, foto, escribe, WEB }) {
  const de = id => { const p = piezas.find(x => x.id === id); if (!p) throw new Error('Falta la pieza ' + id); return p; };
  const centros = ['bandeja-folia-hoja', 'bandeja-folia-hoja-xl', 'centro-mesa-huella', 'centro-mesa-huella-xl', 'batea-pliegues', 'centro-mesa-marea'].map(de).sort((a, b) => b.price - a.price);
  const regalos = ['candelabro-manta', 'candelabro-arco'].map(de).sort((a, b) => b.price - a.price);
  const todas = centros.concat(regalos);
  const min = Math.min(...centros.map(p => p.price));
  const sitio = require('./sitio');
  const titulo = 'Centros de mesa en vidrio hechos a mano | Felipe Vergel';
  const desc = `Centros de mesa en vidrio hechos a mano en vitrofusión en Floridablanca: Folia, Huella, Batea y Marea. Desde ${pesos(min)}. Envío a toda Colombia.`;
  const lista = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: todas.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${WEB}/pieza/${p.id}/`, name: p.name })) };
  const wa = 'https://wa.me/573116214726?text=' + encodeURIComponent('Hola Felipe! Estoy viendo los centros de mesa de tu página y quiero comprar uno.');
  const slides = [['folia-xl', de('bandeja-folia-hoja-xl'), 'Folia XL'], ['batea', de('batea-pliegues'), 'Batea'], ['huella', de('centro-mesa-huella'), 'Huella']];
  const hf = require('./hero-fotos');
  escribe('centros-de-mesa/index.html', sitio.pagina({
  titulo, desc, url: `${WEB}/centros-de-mesa/`, imagen: foto('img/centros-hero/batea-pc.webp'), ld: lista,
  css: hf.css,
  cuerpo: hf.html({ aria: 'Centros de mesa destacados', h1: 'Centros de mesa en vidrio hechos a mano', boton: 'Ver y comprar', wa,
    datos: `Desde ${pesos(min)} · Se envía en 8 días hábiles · Gratis en el área metropolitana de Bucaramanga`,
    slides: slides.map(([f, pieza, rotulo]) => ({ base: '/img/centros-hero/' + f, pieza, rotulo, precio: pesos(pieza.price) })) }) + `
` + sitio.seccion({ id: 'piezas', eyebrow: 'Para la mesa', titulo: 'Centros <em>de mesa</em>', texto: 'Folia, Huella, Batea y Marea: fruteros y piezas para el centro de la mesa. Desde ' + pesos(min) + '.', piezas: centros, alt: 'centro de mesa en vidrio' }) + '\n' + sitio.seccion({ eyebrow: 'Regalos', titulo: 'Para regalar <em>en Navidad</em>', texto: 'Candelabros en vidrio desde ' + pesos(Math.min(...regalos.map(p => p.price))) + '. Precio por unidad.', piezas: regalos, alt: 'candelabro en vidrio' }) + '\n' + sitio.seccion({ eyebrow: 'Más modelos', titulo: 'Todos los <em>centros</em>', texto: 'El resto de la colección de centros de mesa.', piezas: piezas.filter(p => p.cat === 'centros-mesa' && !centros.includes(p)).sort((a, b) => b.price - a.price), alt: 'centro de mesa en vidrio' }) + '\n' + sitio.envios,
  js: `${hf.js}
<script>
if(typeof fbq==='function')fbq('track','ViewContent',{content_ids:${JSON.stringify(todas.map(p => p.sku || p.id))},content_type:'product',content_category:'centros-mesa',currency:'COP'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a&&typeof fbq==='function')fbq('track','Contact',{source:'centros_pagina',content_name:'Centros de mesa'})},true);
</script>`
  }));
};
