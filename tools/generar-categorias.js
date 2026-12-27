// Páginas de categoría (mismo hero deslizable de /centros-de-mesa/). La llama generar-paginas.js.
module.exports = function ({ piezas, pesos, foto, escribe, WEB }) {
  const sitio = require('./sitio'), hf = require('./hero-fotos');
  require('./categorias').filter(c => c.slides).forEach(c => {
    const lista = piezas.filter(p => p.cat === c.cat).sort((a, b) => b.price - a.price);
    const min = lista[lista.length - 1].price, url = `${WEB}/${c.url}/`;
    const slides = c.slides.map(([f, id, rotulo]) => { const p = lista.find(x => x.id === id); if (!p) throw new Error('Falta ' + id); return { base: '/img/cat-hero/' + f, pieza: p, rotulo, precio: pesos(p.price) }; });
    const wa = 'https://wa.me/573116214726?text=' + encodeURIComponent(`Hola Felipe! Estoy viendo ${c.nombre.toLowerCase()} en tu página y quiero comprar.`);
    const desc = `${c.h1} en vitrofusión en Floridablanca. ${c.texto} Desde ${pesos(min)}. Envío a toda Colombia.`;
    escribe(`${c.url}/index.html`, sitio.pagina({
      titulo: `${c.h1} | Felipe Vergel`, desc, url, imagen: foto(`img/cat-hero/${c.slides[0][0]}-pc.webp`), css: hf.css,
      ld: { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: lista.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${WEB}/pieza/${p.id}/`, name: p.name })) },
      cuerpo: hf.html({ aria: c.nombre + ' destacados', h1: c.h1, boton: 'Ver y comprar', wa, datos: `Desde ${pesos(min)} · Se envía en 8 días hábiles · Gratis en el área metropolitana de Bucaramanga`, slides }) + '\n' +
        sitio.seccion({ id: 'piezas', eyebrow: 'Piezas de autor', titulo: c.nombre.replace(/ .*/, '') + (c.nombre.includes(' ') ? ` <em>${c.nombre.replace(/^\S+ /, '')}</em>` : ` <em>${c.em}</em>`), texto: c.texto + ' Desde ' + pesos(min) + '.', piezas: lista, alt: c.nombre.toLowerCase() + ' en vidrio' }) + '\n' + sitio.envios,
      js: `${hf.js}
<script>
if(typeof fbq==='function')fbq('track','ViewContent',{content_ids:${JSON.stringify(lista.map(p => p.sku || p.id))},content_type:'product',content_category:'${c.cat}',currency:'COP'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(a&&typeof fbq==='function')fbq('track','Contact',{source:'${c.cat}_pagina',content_name:'${c.nombre}'})},true);
</script>`
    }));
  });
};
