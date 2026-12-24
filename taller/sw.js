// Guarda SOLO el cascarón de la app (la lista de abajo). Las respuestas de la API, los pedidos,
// los clientes y las fotos nunca pasan por la caché: lo que no está en la lista ni se toca.
// Aparte, los programas que leen la guía (/taller/lector/, 6 MB) se guardan la primera vez que se usan, no al instalar.
const CACHE = 'taller-cascaron-5';
const LECTOR = 'lector-guia-1'; // si cambia un archivo de /taller/lector/, sube este número
const CASCARON = ['/taller/', '/taller/taller.css', '/tokens.css', '/taller/catalogo.json', '/taller/manifest.webmanifest',
  '/taller/js/app.js', '/taller/js/base.js', '/taller/js/api.js', '/taller/js/pedidos.js', '/taller/js/venta.js', '/taller/js/envio.js', '/taller/js/guia.js', '/taller/js/guia-texto.js', '/taller/js/guia-foto.js', '/taller/js/dinero.js', '/taller/js/avisos.js',
  '/taller/fuentes/jost.woff2', '/taller/fuentes/cormorant-garamond.woff2',
  '/taller/iconos/logo.webp', '/taller/iconos/isotipo.webp', '/taller/iconos/icono-192.png', '/taller/iconos/insignia-96.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCARON.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(taller|lector)-/.test(k) && k !== CACHE && k !== LECTOR).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Primero la red (así un cambio publicado se ve enseguida); si falla o tarda más de 3 s, la copia.
async function servir(clave, pedido) {
  const cache = await caches.open(CACHE);
  const red = fetch(pedido).then(async r => { if (r.ok && !r.redirected) await cache.put(clave, r.clone()); return r; });
  red.catch(() => {});
  const copia = await cache.match(clave);
  if (!copia) return red;
  const espera = new Promise(ok => setTimeout(() => ok(copia), 3000));
  return Promise.race([red.then(r => r.ok ? r : copia, () => copia), espera]);
}
async function servirLector(ruta, pedido) {
  const cache = await caches.open(LECTOR), copia = await cache.match(ruta); if (copia) return copia;
  const r = await fetch(pedido); if (r.ok && r.status === 200 && !r.redirected) guardarLector(cache, ruta, r.clone()); return r;
}
const guardarLector = (cache, ruta, r) => cache.put(ruta, r).catch(() => {}); // sin espacio se sigue igual
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    if (u.pathname === '/taller/' || u.pathname === '/taller/index.html') e.respondWith(servir('/taller/', r));
    return;
  }
  if (!u.search && u.pathname.startsWith('/taller/lector/')) return e.respondWith(servirLector(u.pathname, r));
  if (!u.search && u.pathname !== '/taller/' && CASCARON.includes(u.pathname)) e.respondWith(servir(u.pathname, r));
});

const PREDETERMINADA = '/taller/#/pedidos';
function destino(url) {
  try { const u = new URL(url || PREDETERMINADA, self.location.origin); return u.origin === self.location.origin && u.pathname.startsWith('/taller/') ? u.href : self.location.origin + PREDETERMINADA; }
  catch { return self.location.origin + PREDETERMINADA; }
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = {}; }
  const titulo = d.titulo || d.title || 'Taller Felipe Vergel';
  e.waitUntil(Promise.all([
    self.registration.showNotification(titulo, { body: d.cuerpo || d.body || d.mensaje || 'Hay novedades en tus pedidos.', tag: d.tag || undefined,
      icon: '/taller/iconos/icono-192.png', badge: '/taller/iconos/insignia-96.png', lang: 'es-CO', data: { url: destino(d.url) } }),
    self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ tipo: 'refrescar' })))
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = destino(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async cs => {
    const c = cs.find(x => new URL(x.url).pathname.startsWith('/taller/'));
    if (!c) return self.clients.openWindow(url);
    await c.focus(); c.postMessage({ tipo: 'ir', hash: new URL(url).hash || '#/pedidos' });
  }));
});
