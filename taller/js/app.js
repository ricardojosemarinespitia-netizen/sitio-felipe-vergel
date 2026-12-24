import { $, h, icono, boton, campo, decir, callar, callarViejo, cerrarHojas } from './base.js';
import { api, sesion, guardarSesion, cuandoVenza } from './api.js';
import { verPedidos, verDetalle, olvidar } from './pedidos.js';
import { verVender, verCategorias, verPiezas, verMedida, verPago, verCliente, verEditar, olvidarBorrador, modoVenta, soltarEdicion } from './venta.js';
import { verGastos, verGastoNuevo, verResumen, olvidarGasto, olvidarMes } from './dinero.js';
import { olvidarGuias } from './guia.js';
import { verAvisos } from './avisos.js';

const vista = $('vista'), cab = $('cab'), menu = $('menu');
const SECCIONES = [['pedidos', 'Pedidos'], ['gastos', 'Gastos'], ['vender', 'Vender'], ['resumen', 'Resumen'], ['avisos', 'Avisos']];
let vez = 0, actual = {};

function ir(hash, reemplazar) {
  if (location.hash === hash) return pintar();
  if (reemplazar) location.replace(hash); else location.hash = hash;
}
function ruta(ctx, [sec, a, ...resto]) {
  if (sec !== 'editar') soltarEdicion();
  if (sec === 'vender') modoVenta();
  switch (sec) {
    case 'pedido': return verDetalle(ctx, a);
    case 'editar': return verEditar(ctx, a, resto);
    case 'vender': return a === 'piezas' ? verCategorias(ctx) : a === 'cat' ? verPiezas(ctx, resto[0]) : a === 'medida' ? verMedida(ctx) : a === 'pago' ? verPago(ctx) : a === 'cliente' ? verCliente(ctx) : verVender(ctx);
    case 'gastos': return verGastos(ctx);
    case 'gasto-nuevo': return verGastoNuevo(ctx);
    case 'resumen': return verResumen(ctx);
    case 'avisos': return verAvisos(ctx);
    default: return verPedidos(ctx);
  }
}
const seccionDe = s => ({ pedido: 'pedidos', editar: 'pedidos', 'gasto-nuevo': 'gastos' })[s] || (SECCIONES.some(x => x[0] === s) ? s : 'pedidos');

// Botón «Actualizar» de arriba: vuelve a traer los datos sin perder una venta a medio hacer.
async function actualizar(e) {
  const b = e.currentTarget, mia = vez; b.disabled = true; b.textContent = 'Actualizando…'; callar();
  if (actual.refrescar) await actual.refrescar(); else { olvidar(); pintar(); }
  if (mia === vez) { b.disabled = false; b.textContent = 'Actualizar'; }
  if (navigator.onLine !== false && !vista.querySelector('.vacio[role=alert]')) decir('Listo, ya ves lo más reciente.');
}
function pintar() {
  const mia = ++vez; cerrarHojas(); callarViejo();
  if (!sesion()) return pintarEntrar();
  let partes; try { partes = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch { partes = ['pedidos']; }
  vista.replaceChildren(); document.body.className = '';
  actual = ruta({ vista, ir, vigente: () => mia === vez, salir }, partes) || {};
  if (mia !== vez) return; // la vista mandó a otra
  const sec = seccionDe(partes[0]);
  document.body.classList.toggle('con-pie', !!actual.conPie);
  cab.hidden = menu.hidden = false;
  cab.replaceChildren(actual.atras ? h('a', { class: 'redondo', href: actual.atras, 'aria-label': 'Volver' }, icono('atras')) : h('img', { class: 'cab-logo', src: '/taller/iconos/isotipo.webp', alt: '', width: '40', height: '40' }), h('h1', null, actual.titulo || ''),
    ...[['pedidos', 'pedido', 'gastos', 'resumen'].includes(partes[0] || 'pedidos') && h('button', { type: 'button', class: 'cab-act', onclick: actualizar }, 'Actualizar'), actual.accion].filter(Boolean));
  menu.replaceChildren(...SECCIONES.map(([k, t]) => h('a', { href: '#/' + k, class: k === 'vender' ? 'menu-vender' : '', 'aria-current': k === sec ? 'page' : null }, h('span', { class: 'menu-ico' }, icono(k)), t)));
  document.title = (actual.titulo ? actual.titulo + ' · ' : '') + 'Taller Felipe Vergel';
  scrollTo(0, 0);
}

// ---- Entrar ----
let correoEntrar = '', vencida = false;
function pintarEntrar() {
  callar(); cab.hidden = menu.hidden = true; document.body.className = 'entrando'; document.title = 'Entrar · Taller Felipe Vergel';
  const caja = h('div', { class: 'entrar-caja' });
  vista.replaceChildren(h('div', { class: 'entrar' }, h('img', { class: 'entrar-logo', src: '/taller/iconos/logo.webp', alt: 'Felipe Vergel, arte en vidrio', width: '600', height: '172' }), caja));
  pasoCorreo(caja);
}
function pasoCorreo(caja) {
  const c = campo('Tu correo', { type: 'email', inputmode: 'email', autocomplete: 'email', autocapitalize: 'none', enterkeyhint: 'send', maxlength: '160', value: correoEntrar }), error = h('p', { class: 'error', role: 'alert', hidden: true });
  const b = boton('Enviarme el código', 'btn-1', async () => {
    const v = c.entrada.value.trim().toLowerCase(); error.hidden = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { error.textContent = 'Escribe tu correo completo.'; error.hidden = false; c.entrada.focus(); return; }
    try { await api('entrar', { cuerpo: { correo: v } }); correoEntrar = v; pasoCodigo(caja); } catch (e) { error.textContent = e.message; error.hidden = false; }
  });
  caja.replaceChildren(h('h1', null, vencida ? 'Entra de nuevo' : 'Tu taller'), h('p', { class: 'suave' }, vencida ? 'Tu sesión venció. Te enviamos un código para seguir donde ibas.' : 'Te enviamos un código al correo. No necesitas contraseña.'), h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); b.click(); } }, c, error, b));
}
function pasoCodigo(caja) {
  const c = campo('Código de 6 números', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', enterkeyhint: 'go', class: 'entrada codigo' }), error = h('p', { class: 'error', role: 'alert', hidden: true });
  const b = boton('Entrar', 'btn-1', async () => {
    const codigo = c.entrada.value; error.hidden = true;
    if (codigo.length !== 6) { error.textContent = 'El código tiene 6 números.'; error.hidden = false; return; }
    try {
      const r = await api('verificar', { cuerpo: { correo: correoEntrar, codigo } });
      guardarSesion({ token: r.token, nombre: r.nombre, vence: r.vence, correo: correoEntrar }); vencida = false; pintar();
    } catch (e) { error.textContent = e.message; error.hidden = false; if (e.codigo !== 'sin_red') c.entrada.value = ''; c.entrada.focus(); }
  });
  c.entrada.addEventListener('input', () => { c.entrada.value = c.entrada.value.replace(/\D/g, '').slice(0, 6); if (c.entrada.value.length === 6) b.click(); });
  const otra = boton('Enviar otro código', 'btn-texto', async () => { try { await api('entrar', { cuerpo: { correo: correoEntrar } }); decir('Si el correo está autorizado, va otro código en camino.'); esperar(); } catch (e) { decir(e.message); } });
  const esperar = () => { let s = 45; otra.disabled = true; const t = otra.querySelector('span'), i = setInterval(() => { t.textContent = `Enviar otro código en ${--s} s`; if (s <= 0 || !otra.isConnected) { clearInterval(i); otra.disabled = false; t.textContent = 'Enviar otro código'; } }, 1000); t.textContent = `Enviar otro código en ${s} s`; };
  caja.replaceChildren(h('h1', null, 'Mira tu correo'), h('p', { class: 'suave' }, 'Si ', h('strong', null, correoEntrar), ' está autorizado, te llega un código que dura 10 minutos.'), h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); b.click(); } }, c, error, b), otra, boton('Cambiar el correo', 'btn-texto', () => pasoCorreo(caja)));
  esperar(); c.entrada.focus();
}
function salir() { guardarSesion(null); olvidar(); olvidarGuias(); olvidarBorrador(); olvidarGasto(); olvidarMes(); vencida = false; correoEntrar = ''; callar(); history.replaceState(null, '', '#/pedidos'); pintar(); }
// La venta a medio hacer se conserva en memoria para seguir después de entrar.
cuandoVenza(correo => { olvidar(); vencida = true; correoEntrar = correo || ''; pintar(); });

// ---- Conexión, regreso a la app y avisos ----
const red = () => { $('sinRed').hidden = navigator.onLine !== false; };
addEventListener('online', () => { red(); if (sesion() && actual.refrescar) actual.refrescar(); }); addEventListener('offline', red); red();
let oculto = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) oculto = Date.now(); else if (oculto && Date.now() - oculto > 30000 && sesion() && actual.refrescar && !document.querySelector('dialog[open]')) actual.refrescar(); });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/taller/sw.js', { scope: '/taller/' }).catch(() => {});
  navigator.serviceWorker.addEventListener('message', e => {
    const d = e.data || {};
    if (d.tipo === 'ir' && /^#\/[\w\-/%.]*$/.test(d.hash)) { olvidar(); ir(d.hash); }
    else if (d.tipo === 'refrescar' && sesion() && actual.refrescar && !document.querySelector('dialog[open]')) actual.refrescar();
  });
}
addEventListener('hashchange', pintar);
if (self !== top) vista.replaceChildren(h('p', { class: 'cargando' }, 'Abre la app en su propia ventana.')); else pintar();
