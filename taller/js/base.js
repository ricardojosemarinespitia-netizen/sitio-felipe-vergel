// Piezas comunes: armar elementos (siempre con textContent), formatos, íconos, hojas y mensajes.
export const $ = id => document.getElementById(id);

export function h(tag, props, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || (k in e && typeof v !== 'string')) e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const x of hijos.flat(9)) if (x != null && x !== false && x !== '') e.append(x instanceof Node ? x : document.createTextNode(String(x)));
  return e;
}

const TRAZOS = {
  pedidos: 'M5 4h14v17l-3-2-2 2-2-2-2 2-2-2-3 2zM9 9h6M9 13h6', gastos: 'M4 7h16v12H4zM4 7l12-3v3M15 13h2', vender: 'M12 5v14M5 12h14',
  resumen: 'M5 20V11M12 20V4M19 20v-6', avisos: 'M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10 21h4', atras: 'M15 5l-7 7 7 7', adelante: 'M9 5l7 7-7 7',
  buscar: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M16 16l4.5 4.5', tel: 'M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
  chat: 'M4 20l1.3-4A8 8 0 1 1 8.5 19zM9 9.5c0 3 2.500 5.500 5.500 5.500', quitar: 'M6 6l12 12M18 6L6 18', reloj: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16M12 8v4.500l3 2', camara: 'M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4zM12 10a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7', si: 'M5 12.500l4.500 4.500L19 7.500'
};
export function icono(n) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ico'); p.setAttribute('d', TRAZOS[n]); s.append(p); return s;
}

// «revisar» no está en el contrato pero el servidor lo devuelve: venta importada del Excel sin estado escrito.
export const ESTADOS = { revisar: 'Sin clasificar', por_verificar: 'Por verificar', pagado: 'Pagado', en_produccion: 'En producción', despachado: 'Despachado', entregado: 'Entregado', cancelado: 'Cancelado' };
export const CANALES = { web: 'Página web', whatsapp: 'WhatsApp', instagram: 'Instagram', feria: 'Feria', directo: 'Directo', otro: 'Otro' };
export const MEDIOS = { bancolombia: 'Bancolombia', llave: 'Llave', nequi: 'Nequi', bold: 'Bold', wompi: 'Wompi', efectivo: 'Efectivo', otro: 'Otro' };

export const pesos = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(Number(n) || 0)).toLocaleString('es-CO');
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const sumarDias = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// de una marca de tiempo ISO a la fecha en Colombia; las fechas simples quedan igual
export const aFecha = v => !v ? null : /^\d{4}-\d\d-\d\d$/.test(v) ? v : isNaN(new Date(v)) ? null : new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(v));
const fmt = (f, o) => new Intl.DateTimeFormat('es-CO', { timeZone: 'UTC', ...o }).format(new Date(f + 'T12:00:00Z'));
export function fechaCorta(v) {
  const f = aFecha(v); if (!f) return '';
  if (f === hoy()) return 'Hoy'; if (f === sumarDias(hoy(), -1)) return 'Ayer';
  return fmt(f, f.slice(0, 4) === hoy().slice(0, 4) ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}
export const mesLargo = m => { const t = fmt(m + '-01', { month: 'long' }); return t[0].toUpperCase() + t.slice(1) + ' ' + m.slice(0, 4); };
export const mesCorto = m => fmt(m + '-01', { month: 'short' }).replace('.', '') + ' ' + m.slice(2, 4);
export const moverMes = (m, n) => { const d = new Date(m + '-01T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
export const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
export function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
  const s = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return s.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

// Fotos: solo del propio sitio; si falta o no carga queda el logo.
const LOGO = '/taller/iconos/icono-192.png';
export function foto(url, clase = 'foto', alt = '') {
  let src = LOGO;
  if (url) try { const u = new URL(url, location.origin + '/'); if (u.origin === location.origin || /^https:\/\/(www\.)?felipevergel\.com$/.test(u.origin)) src = u.href; } catch { /* queda el logo */ }
  const i = h('img', { class: clase + (src === LOGO ? ' sin-foto' : ''), src, alt, loading: 'lazy', decoding: 'async' });
  i.addEventListener('error', () => { if (!i.classList.contains('sin-foto')) { i.classList.add('sin-foto'); i.src = LOGO; } });
  return i;
}

// Botón que se bloquea mientras trabaja: así un doble toque no hace nada dos veces.
export function boton(texto, clase, hacer, ico) {
  const b = h('button', { type: 'button', class: 'btn ' + clase }, ico && icono(ico), h('span', null, texto));
  b.addEventListener('click', async () => {
    if (b.getAttribute('aria-busy') === 'true') return;
    b.setAttribute('aria-busy', 'true');
    try { await hacer(b); } finally { b.removeAttribute('aria-busy'); }
  });
  return b;
}

// Grupo de botones para elegir una opción (radios reales: se manejan con teclado y lector).
let nGrupo = 0;
export function opciones(titulo, lista, valor, alCambiar, clase = '') {
  const n = 'g' + (++nGrupo);
  return h('fieldset', { class: 'grupo ' + clase }, h('legend', null, titulo), h('div', { class: 'fichas' }, lista.map(([v, t]) =>
    h('label', { class: 'ficha' }, h('input', { type: 'radio', name: n, value: String(v), checked: v === valor, onchange: () => alCambiar(v) }), h('span', null, t)))));
}
export function campo(rotulo, props, ayuda) {
  const id = 'c' + (++nGrupo), area = props.multilinea; delete props.multilinea;
  const i = h(area ? 'textarea' : 'input', { id, class: 'entrada', autocomplete: 'off', ...props, ...(ayuda ? { 'aria-describedby': id + 'a' } : {}) });
  const caja = h('div', { class: 'campo' }, h('label', { for: id }, rotulo), i, ayuda && h('p', { class: 'ayuda', id: id + 'a' }, ayuda));
  caja.entrada = i; return caja;
}
// Dinero: teclado numérico y puntos de miles mientras se escribe.
export function campoPesos(rotulo, valor, alCambiar, ayuda) {
  const c = campo(rotulo, { inputmode: 'numeric', placeholder: '$0', maxlength: '14', class: 'entrada dinero' }, ayuda), i = c.entrada;
  const pinta = n => { i.value = n ? pesos(n) : ''; };
  pinta(valor);
  i.addEventListener('input', () => { const n = Number(i.value.replace(/\D/g, '').slice(0, 9)) || 0; pinta(n); alCambiar(n); });
  return c;
}
export function interruptor(texto, encendido, alCambiar) {
  return h('label', { class: 'interruptor' }, h('span', null, texto), h('input', { type: 'checkbox', role: 'switch', checked: encendido, onchange: e => alCambiar(e.target.checked) }));
}
export function fechaBotones(valor, alCambiar) {
  const ayer = sumarDias(hoy(), -1), caja = h('div'), otra = campo('Otra fecha', { type: 'date', max: hoy(), value: valor });
  otra.hidden = valor === hoy() || valor === ayer;
  otra.entrada.addEventListener('change', () => { if (otra.entrada.value) alCambiar(otra.entrada.value); });
  caja.append(opciones('Fecha', [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['otra', 'Otra']], valor === hoy() ? 'hoy' : valor === ayer ? 'ayer' : 'otra', v => {
    otra.hidden = v !== 'otra';
    if (v === 'otra') { otra.entrada.focus(); if (otra.entrada.value) alCambiar(otra.entrada.value); } else { const f = v === 'hoy' ? hoy() : ayer; otra.entrada.value = f; alCambiar(f); }
  }), otra);
  return caja;
}

// Hoja que sube desde abajo. cuerpo(cerrar) devuelve los elementos.
export function hoja(titulo, cuerpo) {
  const d = h('dialog', { class: 'hoja', 'aria-label': titulo }), cerrar = () => d.close();
  d.append(h('div', { class: 'hoja-cab' }, h('h2', null, titulo), h('button', { type: 'button', class: 'redondo', 'aria-label': 'Cerrar', onclick: cerrar }, icono('quitar'))), h('div', { class: 'hoja-cuerpo' }, cuerpo(cerrar)));
  d.addEventListener('click', e => { if (e.target === d) cerrar(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal(); return d;
}
export const cerrarHojas = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());

let reloj, nacio = 0;
export function decir(texto, accion, hacer) {
  // con una hoja abierta el mensaje va adentro: detrás de ella no se vería
  const abierta = document.querySelector('dialog[open] .hoja-cuerpo');
  if (abierta) {
    abierta.querySelector('.hoja-error')?.remove();
    const m = h('p', { class: 'error hoja-error', role: 'alert' }, texto); abierta.append(m); m.scrollIntoView({ block: 'nearest' }); return;
  }
  clearTimeout(reloj); nacio = Date.now();
  const t = h('div', { class: 'toast' }, h('p', null, texto)), quitar = () => t.remove();
  if (accion) t.append(h('button', { type: 'button', onclick: () => { clearTimeout(reloj); quitar(); hacer(); } }, accion));
  $('toast').replaceChildren(t);
  reloj = setTimeout(quitar, accion ? 9000 : 5000);
}
// al cambiar de pantalla se quita el mensaje anterior, no el que se acaba de poner
export const callarViejo = () => { if (Date.now() - nacio > 500) callar(); };
export const callar = () => { clearTimeout(reloj); $('toast').replaceChildren(); };

export const cargando = t => h('p', { class: 'cargando', role: 'status' }, t || 'Cargando…');
export const vacio = (titulo, texto, extra) => h('div', { class: 'vacio' }, h('h2', null, titulo), texto && h('p', null, texto), extra);
export const fallo = (e, reintentar) => h('div', { class: 'vacio', role: 'alert' }, h('h2', null, e.codigo === 'sin_red' ? 'No hay internet' : 'No se pudo cargar'), h('p', null, e.message), boton('Intentar de nuevo', 'btn-2', reintentar));
