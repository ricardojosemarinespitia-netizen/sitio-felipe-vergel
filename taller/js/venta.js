import { h, icono, foto, boton, opciones, campo, campoPesos, fechaBotones, hoja, decir, cargando, vacio, fallo, pesos, hoy, uuid, CANALES, MEDIOS } from './base.js';
import { api, catalogo } from './api.js';
import { traer, recordar, editarContacto } from './pedidos.js';
import { abierto, enPersona, faltantes, modoDe, grupoEnvio, camposContacto, campoNotas } from './envio.js';

// El borrador vive solo en memoria: si Felipe cambia de sección y vuelve, sigue ahí.
const nuevo = () => ({ idem: uuid(), items: [], canal: '', medio_pago: '', estado: 'pagado', pct: 0, fecha: hoy(), dia: hoy(), cliente: '', envio_modo: '' });
// Hay dos: la venta nueva y el pedido que se esté editando. `b` es el que está en pantalla.
let venta = nuevo(), edicion = null, b = venta;
// Si la app quedó abierta desde ayer y no se escogió otra fecha, la venta es de hoy.
export const modoVenta = () => { b = venta; const d = hoy(); if (b.dia !== d) { if (b.fecha === b.dia) b.fecha = d; b.dia = d; } };
export const soltarEdicion = () => { edicion = null; };
const terminar = () => { if (b.editar) edicion = null; else venta = nuevo(); b = venta; };
export const olvidarBorrador = () => { venta = nuevo(); edicion = null; b = venta; };
const CANALES_APP = ['whatsapp', 'instagram', 'feria', 'directo', 'otro'].map(k => [k, CANALES[k]]);
// Igual que en la página: primera compra y transferencia se suman (el 4 % va sobre lo que queda); los otros van solos.
const pctDe = (D, k) => k.length === 2 ? Math.round((D.primera + (100 - D.primera) * D.transferencia / 100) * 100) / 100 : k.length ? D[k[0]] : 0;
const clavesDe = (D, pct) => [[], ['primera'], ['transferencia'], ['primera', 'transferencia'], ['club'], ['vip']].find(k => pctDe(D, k) === pct);
const num = n => String(n).replace('.', ',') + ' %';
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Una venta nueva pide los datos salvo que ya esté entregada; un pedido que ya salió se corrige sin exigir nada.
const exigeEnvio = () => b.editar ? abierto(b.original) : b.estado !== 'entregado';

const subtotal = () => b.items.reduce((s, i) => s + i.precio * i.cantidad, 0);
const descuento = () => b.descFijo != null ? b.descFijo : Math.round(subtotal() * b.pct / 100);
const total = () => subtotal() - descuento() + (b.envio || 0);
const unidades = () => b.items.reduce((s, i) => s + i.cantidad, 0);

// Barra fija de abajo: el total siempre a la vista.
function pie(texto, hacer) {
  const v = h('strong'), d = h('span'), caja = h('div', { class: 'pie-venta' }, h('div', { class: 'pie-total', 'aria-live': 'polite' }, d, v), boton(texto, 'btn-1', hacer));
  caja.pintar = () => { v.textContent = pesos(total()); const n = unidades(); d.textContent = 'Total' + (n ? ` · ${n} ${n === 1 ? 'pieza' : 'piezas'}` : '') + (descuento() ? ` · −${Math.round(descuento() / subtotal() * 100)} %` : ''); };
  caja.pintar(); return caja;
}
const pasos = n => b.editar ? null : h('ol', { class: 'pasos', 'aria-label': 'Pasos' }, ['Piezas', 'Pago', 'Cliente'].map((t, i) => h('li', i + 1 === n ? { 'aria-current': 'step' } : i + 1 < n ? { class: 'hecho' } : null, t)));
const raiz = () => b.editar ? '#/editar/' + encodeURIComponent(b.editar) : '#/vender';

function cantidad(valor, cambia, minimo = 1) {
  const n = h('output', { 'aria-live': 'polite' }, valor), menos = h('button', { type: 'button', class: 'redondo', 'aria-label': 'Quitar una', onclick: () => pon(valor - 1) }, '−'), mas = h('button', { type: 'button', class: 'redondo', 'aria-label': 'Agregar una', onclick: () => pon(valor + 1) }, '+');
  const pon = v => { valor = Math.min(99, Math.max(minimo, v)); n.textContent = valor; menos.disabled = valor <= minimo; mas.disabled = valor >= 99; cambia(valor); };
  menos.disabled = valor <= minimo;
  return h('div', { class: 'cantidad' }, menos, n, mas);
}

// Paso 1: lo que va en la venta, o las categorías si todavía no hay nada.
export function verVender(ctx) {
  const { vista, ir, vigente } = ctx;
  
  if (!b.items.length) return verCategorias(ctx);
  const lista = h('div', { class: 'panel' }), p = pie('Seguir', () => ir(raiz() + '/pago'));
  const pintar = () => {
    if (!b.items.length) { ir(raiz() + '/piezas', true); return; }
    lista.replaceChildren(...b.items.map((i, n) => h('div', { class: 'linea linea-editable' }, foto(i.imagen, 'mini'), h('div', { class: 'crece' }, h('p', null, [i.nombre, i.color].filter(Boolean).join(', ')), h('p', { class: 'suave' }, pesos(i.precio) + ' cada una'),
      h('div', { class: 'linea-ctrl' }, cantidad(i.cantidad, v => { i.cantidad = v; b.tocoItems = true; b.descFijo = null; p.pintar(); }), h('button', { type: 'button', class: 'enlace', 'aria-label': 'Quitar ' + i.nombre, onclick: () => { b.items.splice(n, 1); b.tocoItems = true; b.descFijo = null; pintar(); p.pintar(); } }, 'Quitar'))))));
  };
  pintar();
  if (vigente()) vista.append(...[pasos(1), lista, boton('Agregar otra pieza', 'btn-2', () => ir(raiz() + '/piezas'), 'vender'), !b.editar && boton('Empezar de nuevo', 'btn-texto', () => { terminar(); ir('#/vender/piezas', true); }), p].filter(Boolean));
  return { titulo: b.editar ? 'Editar pedido' : 'Agregar venta', atras: b.editar ? '#/pedido/' + encodeURIComponent(b.editar) : null, conPie: true };
}

export function verCategorias({ vista, vigente }) {
  const caja = h('div', null, cargando()); vista.append(...[pasos(1), h('p', { class: 'pregunta' }, '¿Qué vendiste?'), caja].filter(Boolean));
  const pintar = () => catalogo().then(c => { if (vigente()) caja.replaceChildren(h('div', { class: 'rejilla' }, c.categorias.map(x => h('a', { class: 'loseta', href: raiz() + '/cat/' + x.id }, foto(x.imagen), h('span', null, x.nombre))),
    h('a', { class: 'loseta loseta-medida', href: raiz() + '/medida' }, icono('vender'), h('span', null, 'Pieza a medida')))); }, e => { if (vigente()) caja.replaceChildren(fallo(e, pintar)); });
  pintar();
  return { titulo: b.editar ? 'Agregar pieza' : 'Agregar venta', atras: b.items.length ? raiz() : null };
}

export function verPiezas({ vista, vigente, ir }, cat) {
  const caja = h('div', null, cargando()); vista.append(caja);
  const meta = { titulo: 'Elige la pieza', atras: raiz() + '/piezas' };
  const pintar = () => catalogo().then(c => {
    if (!vigente()) return;
    const ps = c.piezas.filter(p => p.categoria === cat);
    caja.replaceChildren(ps.length ? h('div', { class: 'rejilla' }, ps.map(p => h('button', { type: 'button', class: 'loseta', onclick: () => elegir(p, ir) }, foto(p.imagen), h('span', null, p.nombre), h('em', null, pesos(p.precio))))) : vacio('No hay piezas aquí'));
  }, e => { if (vigente()) caja.replaceChildren(fallo(e, pintar)); });
  pintar(); return meta;
}

function agregar(item) {
  const igual = b.items.find(i => i.producto_id && i.producto_id === item.producto_id && i.color === item.color && i.precio === item.precio);
  if (igual) igual.cantidad = Math.min(99, igual.cantidad + item.cantidad); else b.items.push(item);
  b.tocoItems = true; b.descFijo = null;
}
function elegir(p, ir) {
  let color = p.colores.length === 1 ? p.colores[0].nombre : '', n = 1;
  hoja(p.nombre, cerrar => {
    const img = foto(p.colores.length === 1 ? p.colores[0].imagen : p.imagen, 'hoja-foto', p.nombre), falta = h('p', { class: 'error', role: 'alert', hidden: true }, 'Elige el color.'), valor = h('strong', null, pesos(p.precio));
    return [img, p.colores.length > 0 && opciones('Color', p.colores.map(c => [c.nombre, c.nombre]), color, v => { color = v; falta.hidden = true; img.classList.remove('sin-foto'); img.src = p.colores.find(c => c.nombre === v).imagen; }),
      h('div', { class: 'fila-cantidad' }, h('span', null, 'Cantidad'), cantidad(1, v => { n = v; valor.textContent = pesos(p.precio * v); }), valor), falta,
      boton('Agregar a la venta', 'btn-1', () => {
        if (!color && p.colores.length) { falta.hidden = false; return; }
        agregar({ producto_id: p.id, nombre: p.nombre, categoria: p.categoria, color, cantidad: n, precio: p.precio, lista: p.precio, imagen: (p.colores.find(c => c.nombre === color) || p).imagen });
        cerrar(); ir(raiz());
      })];
  });
}

export function verMedida({ vista, vigente, ir }) {
  const d = { categoria: '', precio: 0, cantidad: 1, nombre: '' }, caja = h('div', null, cargando()); vista.append(caja);
  const pintar = () => catalogo().then(c => {
    if (!vigente()) return;
    const error = h('p', { class: 'error', role: 'alert', hidden: true });
    caja.replaceChildren(h('div', { class: 'panel' }, opciones('¿Qué tipo de pieza es?', [...c.categorias.map(x => [x.id, x.nombre]), ['otros', 'Otra cosa']], '', v => { d.categoria = v; error.hidden = true; }),
      campoPesos('Precio de cada una', 0, v => { d.precio = v; error.hidden = true; }), h('div', { class: 'fila-cantidad' }, h('span', null, 'Cantidad'), cantidad(1, v => { d.cantidad = v; })),
      campo('Descripción (opcional)', { maxlength: '120', placeholder: 'Pieza a medida', oninput: e => { d.nombre = e.target.value; } })), error,
      boton('Agregar a la venta', 'btn-1', () => {
        const m = !d.categoria ? 'Elige qué tipo de pieza es.' : !d.precio ? 'Falta el precio.' : '';
        if (m) { error.textContent = m; error.hidden = false; return; }
        agregar({ producto_id: null, nombre: d.nombre.trim() || 'Pieza a medida', categoria: d.categoria, color: '', cantidad: d.cantidad, precio: d.precio, lista: d.precio, imagen: null }); ir(raiz());
      }));
  }, e => { if (vigente()) caja.replaceChildren(fallo(e, pintar)); });
  pintar(); return { titulo: 'Pieza a medida', atras: raiz() + '/piezas' };
}

// Paso 2: canal, medio, estado y descuento.
export function verPago({ vista, ir }) {
  if (!b.items.length) { ir(raiz(), true); return {}; }
  const error = h('p', { class: 'error', role: 'alert', hidden: true }), p = pie('Seguir', () => {
    const m = !b.canal ? 'Elige por dónde vendiste.' : !b.medio_pago ? 'Elige cómo te pagó.' : '';
    if (m) { error.textContent = m; error.hidden = false; error.scrollIntoView({ block: 'center' }); return; }
    ir(raiz() + '/cliente');
  });
  const estadoCaja = h('div'), pintaEstado = () => estadoCaja.replaceChildren(opciones('¿En qué va?', [['por_verificar', 'Falta el pago'], ['pagado', 'Ya pagó'], ['en_produccion', 'En producción'], ['despachado', 'Despachado'], ['entregado', 'Ya lo tiene']], b.estado, v => { b.estado = v; b.tocoEstado = true; }));
  pintaEstado();
  const descCaja = h('div'), pintaDesc = () => catalogo().then(({ descuentos: D }) => {
    if (!D) return;
    const JUNTOS = ['primera', 'transferencia'], conocidas = clavesDe(D, b.pct), fijo = !b.libre && !conocidas && descuento() > 0;
    const claves = b.libre ? ['otro'] : conocidas || [];
    const nota = h('p', { class: 'ayuda', role: 'status' }), anotar = () => {
      nota.textContent = fijo ? `Este pedido ya tiene ${pesos(descuento())} de descuento. Si tocas uno, lo reemplaza.`
        : !descuento() ? (b.libre ? 'Escribe el porcentaje que quieres descontar.' : 'Sin descuento. Primera compra y transferencia se pueden sumar.')
        : `${claves.length === 2 ? `${num(D.primera)} y luego ${num(D.transferencia)}: ` : ''}le descuentas ${pesos(descuento())}. Queda en ${pesos(total())}.`;
    };
    const cambiar = (k, si) => {
      const nuevas = si ? [...(JUNTOS.includes(k) ? claves.filter(x => JUNTOS.includes(x)) : []), k] : claves.filter(x => x !== k);
      b.libre = nuevas[0] === 'otro'; b.pct = b.libre ? 0 : pctDe(D, nuevas); b.descFijo = null; b.tocoDesc = true; p.pintar(); pintaDesc();
    };
    const fichas = [['primera', 'Primera compra'], ['transferencia', 'Transferencia'], ['club', 'Especial'], ['vip', 'VIP'], ['otro', 'Personalizado']].filter(([k]) => k === 'otro' || D[k]).map(([k, t]) =>
      h('label', { class: 'ficha' }, h('input', { type: 'checkbox', value: k, checked: claves.includes(k), onchange: e => cambiar(k, e.target.checked) }), h('span', null, k === 'otro' ? t : `${t} −${D[k]} %`)));
    const libre = b.libre && campo('¿Cuánto por ciento?', { inputmode: 'decimal', maxlength: '5', placeholder: 'Por ejemplo, 12', value: b.pct ? String(b.pct).replace('.', ',') : '', oninput: e => {
      const n = Number(e.target.value.replace(',', '.').replace(/[^\d.]/g, ''));
      b.pct = n > 0 && n <= 100 ? Math.round(n * 100) / 100 : 0; b.descFijo = null; b.tocoDesc = true; p.pintar(); anotar();
    } });
    const foco = descCaja.contains(document.activeElement) ? document.activeElement.value : null;
    anotar();
    descCaja.replaceChildren(...[h('fieldset', { class: 'grupo' }, h('legend', null, 'Descuento'), h('div', { class: 'fichas' }, fichas)), libre, nota].filter(Boolean));
    if (foco === 'otro' && libre) libre.entrada.focus(); else if (foco) descCaja.querySelector(`input[value="${foco}"]`)?.focus();
  }).catch(() => {});
  pintaDesc();
  vista.append(...[pasos(2), h('div', { class: 'panel' }, opciones('¿Por dónde vendiste?', CANALES_APP, b.canal, v => { b.canal = v; error.hidden = true; if (!b.editar && !b.tocoEstado) { b.estado = v === 'feria' ? 'entregado' : 'pagado'; pintaEstado(); } }),
    opciones('¿Cómo te pagó?', Object.entries(MEDIOS), b.medio_pago, v => {
      // Pagar con la llave es la transferencia de la página: propone su 4 %. Felipe lo puede quitar.
      const antes = b.medio_pago; b.medio_pago = v; error.hidden = true;
      if (!b.editar) catalogo().then(({ descuentos: D }) => { const k = D && clavesDe(D, b.pct); if (!k || !D.transferencia || b.libre) return;
        if (v === 'llave' && !k.includes('club') && !k.includes('vip') && !k.includes('transferencia')) b.pct = pctDe(D, [...k, 'transferencia']);
        else if (antes === 'llave' && v !== 'llave' && k.includes('transferencia')) b.pct = pctDe(D, k.filter(x => x !== 'transferencia')); else return;
        b.descFijo = null; p.pintar(); pintaDesc(); }).catch(() => {});
    }), !b.editar && estadoCaja,
    descCaja), error, p].filter(Boolean));
  return { titulo: b.editar ? 'Editar pedido' : 'Agregar venta', atras: raiz(), conPie: true };
}

// Paso 3: el nombre y quién llena los datos de envío.
export function verCliente({ vista, ir }) {
  if (!b.items.length) { ir(raiz(), true); return {}; }
  const error = h('p', { class: 'error', role: 'alert', hidden: true }), falla = (m, c) => { error.textContent = m; error.hidden = false; if (c) c.focus(); error.scrollIntoView({ block: 'center' }); };
  const c = (k, r, o) => campo(r, { ...o, value: b[k] || '', oninput: e => { b[k] = e.target.value; error.hidden = true; } });
  const envio = exigeEnvio() && grupoEnvio(b, { conCliente: b.editar ? faltantes(b.original).length > 0 : b.estado !== 'despachado', alCambiar: () => { error.hidden = true; } });
  const nombre = c('cliente', 'Nombre del cliente', { maxlength: '100', autocapitalize: 'words', enterkeyhint: 'done' });
  const p = pie(b.editar ? 'Guardar cambios' : 'Guardar venta', async () => {
    if (!b.cliente.trim()) return falla('Falta el nombre del cliente.', nombre.entrada);
    const mal = envio && envio.revisar(); if (mal) return falla(...mal);
    if (!envio && (b.correo || '').trim() && !CORREO.test(b.correo.trim())) { mas.open = true; return falla('Ese correo no se ve completo. Revísalo o bórralo.'); }
    if (b.items.some(i => !i.precio)) { mas.open = true; return falla('Hay una pieza sin precio.'); }
    try { await (b.editar ? guardarCambios(ir, envio) : guardarNueva(ir, envio)); }
    catch (e) { if (e.codigo !== 'sesion') falla(e.codigo === 'sin_red' ? e.message + ' Tu venta sigue aquí y no se va a repetir.' : e.message); }
  });
  const precios = b.items.map(i => campoPesos(`Precio especial: ${[i.nombre, i.color].filter(Boolean).join(', ')}`, i.precio, v => { i.precio = v; b.tocoItems = true; b.descFijo = null; p.pintar(); }, i.lista !== i.precio || i.producto_id ? 'Precio de lista: ' + pesos(i.lista) : ''));
  const mas = h('details', { class: 'mas', open: !!b.editar }, h('summary', null, 'Más datos'), h('p', { class: 'ayuda' }, 'Todo esto es opcional.'), !envio && camposContacto(c), campoNotas(c), precios);
  vista.append(...[pasos(3), h('div', { class: 'panel' }, nombre, fechaBotones(b.fecha, f => { b.fecha = f; })), envio && envio.nodo, h('div', { class: 'panel' }, mas), error, p].filter(Boolean));
  return { titulo: b.editar ? 'Editar pedido' : 'Agregar venta', atras: raiz() + '/pago', conPie: true };
}

// Solo viaja lo que se ve en pantalla: lo escrito en otra opción no se guarda sin que Felipe lo note.
const limpiar = envio => ({ ...(envio ? envio.valores() : Object.fromEntries(['documento', 'celular', 'correo', 'direccion', 'ciudad'].map(k => [k, (b[k] || '').trim()]))), notas: (b.notas || '').trim() });
const items = () => b.items.map(({ producto_id, nombre, categoria, color, cantidad, precio }) => ({ producto_id, nombre, categoria, ...(color ? { color } : {}), cantidad, precio }));
async function guardarNueva(ir, envio) {
  const opc = Object.fromEntries(Object.entries(limpiar(envio)).filter(([, v]) => v)), esperado = total(), nombre = b.cliente.trim();
  const r = await api('pedido-nuevo', { cuerpo: { idem: b.idem, fecha: b.fecha, cliente: nombre, canal: b.canal, medio_pago: b.medio_pago, estado: b.estado, descuento_pct: b.pct, items: items(), ...opc, ...(envio && b.envio_modo === 'persona' ? { en_persona: true } : {}) } });
  const p = recordar(r.pedido), distinto = p.total !== esperado || p.cliente !== nombre;
  terminar();
  ir('#/pedido/' + encodeURIComponent(p.id), true);
  decir(distinto ? `Guardada por ${pesos(p.total)}. Revisa los datos.` : `Venta guardada por ${pesos(p.total)}.`, 'Agregar otra', () => ir('#/vender'));
}
async function guardarCambios(ir, envio) {
  const o = b.original, d = { id: b.editar, ...limpiar(envio), cliente: b.cliente.trim(), fecha: b.fecha, canal: b.canal, medio_pago: b.medio_pago };
  for (const k of Object.keys(d)) if (k !== 'id' && String(o[k] || '') === String(d[k])) delete d[k];
  if (envio && (b.envio_modo === 'persona') !== enPersona(o)) d.en_persona = b.envio_modo === 'persona';
  if (b.tocoItems) d.items = items();
  if (b.tocoDesc || (b.tocoItems && b.descOriginal)) d.descuento_pct = b.pct;
  const id = b.editar;
  if (Object.keys(d).length > 1) {
    try { recordar((await api('pedido-editar', { cuerpo: d })).pedido); }
    catch (e) {
      if (e.estado !== 409 || !e.datos.pedido) throw e;
      recordar(e.datos.pedido); terminar(); ir('#/pedido/' + encodeURIComponent(id), true); decir('No se guardó: este pedido cambió en otro celular. Mira cómo quedó.'); return;
    }
  }
  terminar(); ir('#/pedido/' + encodeURIComponent(id), true); decir('Cambios guardados.');
}

export function verEditar(ctx, id, resto) {
  const { vista, vigente, ir } = ctx, seguir = () => {
    const [paso, arg] = resto;
    if (paso === 'cliente' && arg === 'yo') { b.envio_modo = 'yo'; ir(raiz() + '/cliente', true); return {}; } // desde «Llenarlos yo»
    return paso === 'pago' ? verPago(ctx) : paso === 'cliente' ? verCliente(ctx) : paso === 'piezas' ? verCategorias(ctx) : paso === 'cat' ? verPiezas(ctx, arg) : paso === 'medida' ? verMedida(ctx) : verVender(ctx);
  };
  if (edicion && edicion.editar === id) { b = edicion; return seguir(); }
  const espera = cargando(); vista.append(espera);
  const abrir = () => traer(id).then(p => {
    if (!vigente()) return; espera.remove();
    if (!p) return vista.append(vacio('No está ese pedido', 'Puede que ya no exista.'));
    if (p.canal === 'web' || p.origen === 'web') return editarContacto(ctx, p, resto[1] === 'yo');
    const pct = p.subtotal ? Math.round(p.descuento / p.subtotal * 1e4) / 100 : 0;
    b = edicion = { ...nuevo(), editar: id, original: p, pct, descFijo: p.descuento || 0, descOriginal: p.descuento || 0, envio: p.envio || 0, canal: p.canal, medio_pago: p.medio_pago, fecha: p.fecha, items: (p.items || []).map(i => ({ ...i, color: i.color || '', lista: i.precio })) };
    for (const k of ['cliente', 'documento', 'celular', 'correo', 'direccion', 'ciudad', 'notas']) b[k] = p[k] || '';
    b.envio_modo = modoDe(p);
    ir(['#/editar', encodeURIComponent(id), ...resto].join('/'), true);
  }, e => { if (vigente() && e.codigo !== 'sesion') espera.replaceWith(fallo(e, () => ir('#/editar/' + encodeURIComponent(id), true))); });
  abrir();
  return { titulo: 'Editar pedido', atras: '#/pedido/' + encodeURIComponent(id) };
}
