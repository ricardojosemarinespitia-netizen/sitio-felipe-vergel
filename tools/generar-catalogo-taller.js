// Saca de products.js el catálogo liviano de la app de ventas (taller/catalogo.json).
// Correr cada vez que cambie products.js:   node tools/generar-catalogo-taller.js
// Incluye las piezas ocultas de la web (oculta:true): Felipe también las vende por fuera.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const c = { console, Date, Math, JSON, Intl, setTimeout() {}, setInterval() {}, localStorage: { getItem() { return null; }, setItem() {} } };
c.window = c; vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(raiz, 'products.js'), 'utf8') + ';this.__P=PRODUCTS', c);

const nombres = Object.fromEntries(require('./categorias').map(x => [x.cat, x.nombre]));
const orden = Object.keys(nombres);
// la versión webp pesa mucho menos; si no existe se usa la original
const foto = r => {
  if (!r) return null;
  const limpia = r.split('?')[0], webp = limpia.replace(/\.(jpe?g|png)$/i, '.webp');
  // primero la copia liviana de la app (tools/fotos-taller.py)
  const elegida = ['taller/fotos/' + path.basename(webp), webp, limpia].find(f => fs.existsSync(path.join(raiz, f)));
  if (!elegida) console.warn('Falta la foto', limpia);
  return elegida ? '/' + elegida : null;
};
const piezas = c.__P.map(p => {
  if (!p.id || !p.name || !Number.isInteger(p.price)) throw new Error('Pieza incompleta en products.js: ' + (p.id || p.name));
  if (!nombres[p.cat]) throw new Error('Categoría sin nombre en tools/categorias.js: ' + p.cat);
  const imagen = foto((p.images || [])[0]);
  const x = { id: p.id, nombre: p.name, categoria: p.cat, precio: p.price, imagen,
    colores: (p.colors || []).map(n => ({ nombre: n, imagen: foto((p.images || [])[(p.colorImages || {})[n]]) || imagen })) };
  if (p.hidden) x.oculta = true;
  return x;
});
const categorias = orden.filter(id => piezas.some(p => p.categoria === id))
  .map(id => ({ id, nombre: nombres[id], imagen: piezas.find(p => p.categoria === id && !p.oculta).imagen }));
const destino = path.join(raiz, 'taller', 'catalogo.json');
// Los mismos descuentos de la página: si cambian en products.js, cambian en la app.
const pct = tipo => c.fvResumen([], 'bucaramanga', { code: 'X', tipo }).pctCodigo;
const descuentos = { primera: pct('circulo'), transferencia: c.FV_TRANSF.activo ? c.FV_TRANSF.pct : 0, club: pct('club'), vip: pct('vip') };
fs.writeFileSync(destino, JSON.stringify({ categorias, piezas, descuentos }));
console.log(piezas.length, 'piezas,', categorias.length, 'categorías,', Math.round(fs.statSync(destino).size / 1024), 'KB ->', destino);
