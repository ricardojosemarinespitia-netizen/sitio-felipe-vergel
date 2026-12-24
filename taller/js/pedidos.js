import { h, icono, foto, boton, opciones, campo, interruptor, hoja, decir, cerrarHojas, cargando, vacio, fallo, pesos, hoy, aFecha, fechaCorta, plural, ESTADOS, CANALES, MEDIOS } from './base.js';
import { api, catalogo } from './api.js';
import { EN_PERSONA, abierto, enPersona, celularCo, faltantes, enLista, modoDe, grupoEnvio, camposContacto, campoNotas, pedidoFresco, accionesEnvio, panelEnvio, olvidarEnlaces } from './envio.js';

const mem = { porId: new Map(), conteos: {}, ficha: null };
export const olvidar = () => { mem.porId.clear(); mem.conteos = {}; mem.ficha = null; olvidarEnlaces(); };
export const recordar = p => { mem.porId.set(String(p.id), p); return p; };
const FICHAS = { por_verificar: 'Por verificar', pagado: 'Por empezar', en_produccion: 'En producción', despachado: 'En camino', entregado: 'Entregados', cancelado: 'Cancelados', revisar: 'Sin clasificar' };
const PASO = { revisar: ['', 'Elegir en qué quedó'], por_verificar: ['pagado', 'Ya llegó el pago'], pagado: ['en_produccion', 'Empezar producción'], en_produccion: ['despachado', 'Despachar'], despachado: ['entregado', 'Entregado'] };
const ANTES = { pagado: 'por_verificar', en_produccion: 'pagado', despachado: 'en_produccion', entregado: 'despachado', cancelado: 'por_verificar' };
const TRANSPORTADORAS = ['Servientrega', 'Interrapidísimo', 'Coordinadora', 'Envía', 'TCC', EN_PERSONA, 'Otra'];
const HECHO = { por_verificar: 'Quedó por verificar.', pagado: 'Pago aprobado.', en_produccion: 'Ya está en producción.', despachado: 'Pedido despachado.', entregado: 'Pedido entregado.', cancelado: 'Pedido cancelado.' };

// ---- Atrasos: criterio simple, el mismo que se le explica a Felipe en pantalla ----
const LIMITE = { por_verificar: 1, pagado: 8, en_produccion: 8, despachado: 8 };
function diasHabiles(desde, hasta) {
  let n = 0; const d = new Date(desde + 'T12:00:00Z'), f = new Date(hasta + 'T12:00:00Z');
  while (d < f) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6) n++; }
  return n;
}
const sinPago = p => p.estado === 'por_verificar' || p.estado === 'revisar';
export function atraso(p) {
  const t = LIMITE[p.estado]; if (!t) return null;
  const desde = aFecha(sinPago(p) ? p.creado_en || p.fecha : p.estado === 'despachado' ? p.despachado_en : p.pagado_en || p.fecha);
  if (!desde || desde > hoy()) return null;
  const dias = sinPago(p) ? Math.round((new Date(hoy()) - new Date(desde)) / 864e5) : diasHabiles(desde, hoy());
  if (dias <= t) return null;
  if (sinPago(p)) return `Lleva ${dias} días sin confirmar el pago`;
  if (p.estado === 'despachado') return `Lleva ${dias} días hábiles en camino`;
  return `Atrasado: ${dias} días hábiles desde el pago`;
}
const explicacion = () => h('details', { class: 'nota' }, h('summary', null, '¿Cuándo sale como atrasado?'), h('ul', null,
  h('li', null, 'Por verificar: más de 1 día sin confirmar el pago.'), h('li', null, 'Por empezar y en producción: más de 8 días hábiles desde el pago, que es el plazo que promete la página.'),
  h('li', null, 'En camino: más de 8 días hábiles desde el despacho.'), h('li', null, 'Se cuenta de lunes a viernes; los festivos no se descuentan.')));

// ---- Cambio de estado ----
async function cambiar(p, estado, extra = {}) {
  try {
    const r = await api('pedido-estado', { cuerpo: { id: p.id, estado, desde: p.estado, ...extra } });
    return { pedido: recordar(r.pedido), correo: r.correo };
  } catch (e) {
    if (e.estado === 409 && e.datos.pedido) {
      const actual = recordar(e.datos.pedido);
      // la respuesta anterior se perdió pero el cambio sí quedó
      if (actual.estado === estado) return { pedido: actual, correo: 'no' };
      e.actual = actual;
    }
    throw e;
  }
}
// Hace el cambio, avisa y ofrece deshacer. Devuelve true si la pantalla debe refrescarse.
async function aplicar(p, estado, extra, refrescar) {
  try {
    const r = await cambiar(p, estado, extra);
    const correo = r.correo === 'enviado' ? ' Se le avisó al cliente por correo.' : r.correo === 'fallo' ? ' Ojo: el correo al cliente no salió.' : '';
    cerrarHojas(); await refrescar();
    if (p.estado === 'revisar') { decir(`Quedó en «${ESTADOS[estado]}».`); return true; } // a «sin clasificar» no se puede volver
    decir(HECHO[estado] + correo, 'Deshacer', async () => {
      try { await cambiar(r.pedido, p.estado); await refrescar(); decir(`Listo, volvió a «${ESTADOS[p.estado]}».` + (r.correo === 'enviado' ? ' El correo ya había salido.' : '')); }
      catch (e) { if (e.actual) await refrescar(); if (e.codigo !== 'sesion') decir(e.message); }
    });
    return true;
  } catch (e) {
    if (e.actual) { cerrarHojas(); await refrescar(); decir(`Este pedido ya estaba en «${ESTADOS[e.actual.estado]}». Se actualizó.`); return true; }
    if (e.codigo !== 'sesion') decir(e.codigo === 'sin_red' ? 'No se guardó. ' + e.message : e.message);
    return false;
  }
}

async function pasoSiguiente(p, refrescar, ir) {
  const [estado] = PASO[p.estado];
  if (p.estado === 'revisar') return hoja('¿En qué quedó?', () => [h('p', { class: 'centrado' }, `${p.cliente} · ${pesos(p.total)} · ${fechaCorta(p.fecha)}`), h('p', { class: 'ayuda centrado' }, 'Viene del Excel sin estado. No suma en las ventas hasta que lo elijas.'),
    Object.keys(ESTADOS).filter(e => e !== 'revisar').map(e => boton(ESTADOS[e], 'btn-2', () => aplicar(p, e, {}, refrescar)))]);
  if (estado === 'pagado') return hoja('¿Ya llegó el pago?', cerrar => {
    let avisar = !!p.correo;
    return [h('p', { class: 'grande' }, pesos(p.total)), h('p', { class: 'centrado' }, `${p.cliente} · ${MEDIOS[p.medio_pago] || 'Medio sin anotar'}`),
      h('p', { class: 'ayuda centrado' }, 'Míralo primero en tu cuenta.'),
      p.correo && interruptor('Avisarle al cliente por correo', avisar, v => { avisar = v; }),
      boton('Sí, ya llegó', 'btn-1', async () => { if (await aplicar(p, estado, { avisar }, refrescar)) cerrar(); }), boton('Todavía no', 'btn-2', cerrar)];
  });
  // el cliente pudo llenar sus datos después de abrir esta pantalla
  if (estado === 'despachado' && faltantes(p).length && !enPersona(p)) try { p = recordar(await pedidoFresco(p)); if (p.estado !== 'en_produccion') { await refrescar(); return decir(`Este pedido ya estaba en «${ESTADOS[p.estado]}». Se actualizó.`); } } catch (e) { if (e.codigo === 'sesion') return; }
  if (estado === 'despachado') return hoja('Despachar', cerrar => {
    let avisar = !!p.correo, transportadora = enPersona(p) ? EN_PERSONA : '';
    const falta = faltantes(p), bloqueo = falta.length > 0 && h('div', { hidden: true }, h('p', { class: 'error', role: 'alert' }, `Para enviarlo falta: ${enLista(falta)}.`), accionesEnvio(p, h => { cerrar(); ir(h); }));
    const guia = campo('Número de guía (opcional)', { autocapitalize: 'characters', maxlength: '40', enterkeyhint: 'done' });
    const ok = boton('Despachar', 'btn-1', async () => {
      if (!transportadora) { aviso.hidden = false; return; }
      const g = guia.hidden ? '' : guia.entrada.value.trim();
      if (await aplicar(p, estado, { transportadora, ...(g ? { guia: g } : {}), avisar }, refrescar)) cerrar();
    });
    const aviso = h('p', { class: 'error', role: 'alert', hidden: true }, 'Elige cómo se envía.');
    const correo = p.correo && interruptor('Avisarle al cliente por correo', avisar, v => { avisar = v; });
    // sin datos completos solo se puede entregar en persona
    const pintar = () => { const no = bloqueo && transportadora && transportadora !== EN_PERSONA; aviso.hidden = true; guia.hidden = no || transportadora === EN_PERSONA; ok.hidden = !!no; if (bloqueo) bloqueo.hidden = !no; if (correo) correo.hidden = !!no; };
    pintar();
    return [h('p', { class: 'centrado' }, `${p.cliente}${p.ciudad ? ' · ' + p.ciudad : ''}`),
      opciones('¿Con quién va?', TRANSPORTADORAS.map(t => [t, t]), transportadora, v => { transportadora = v; pintar(); }),
      guia, correo, aviso, bloqueo, ok];
  });
  return aplicar(p, estado, {}, refrescar);
}

// Un cancelado se puede quitar de la app para siempre.
const quitar = (p, luego) => hoja('¿Quitar definitivamente?', cerrar => [h('p', { class: 'centrado' }, `${p.cliente || 'Sin nombre'} · ${pesos(p.total)}`), h('p', { class: 'ayuda centrado' }, 'Ya no saldrá en la app y no se puede deshacer.'),
  boton('Sí, quitarlo', 'btn-peligro', async () => {
    try { await api('pedido-quitar', { cuerpo: { id: p.id } }); }
    catch (e) { if (e.estado !== 404) { if (e.codigo !== 'sesion') decir(e.message); return; } }
    olvidar(); cerrar(); decir('Pedido quitado.'); await luego();
  }), boton('No, dejarlo', 'btn-2', cerrar)]);

const botonPaso = (p, refrescar, ir) => PASO[p.estado] && boton(PASO[p.estado][1], 'btn-1', () => pasoSiguiente(p, refrescar, ir));
const nombreItem = i => [i.nombre, i.color].filter(Boolean).join(', ');
let mapaFotos = new Map(); // por código y, para los pedidos viejos sin código, por nombre
const llano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const fotosListas = catalogo().then(c => { mapaFotos = new Map(c.piezas.flatMap(p => [[p.id, p], ['nombre:' + llano(p.nombre), p]])); }).catch(() => {});
function fotoItem(i, clase) {
  const c = i && (mapaFotos.get(i.producto_id) || mapaFotos.get('nombre:' + llano(i.nombre))), col = c && c.colores.find(x => x.nombre === i.color);
  return foto((col && col.imagen) || (c && c.imagen) || (i && i.imagen), clase); // primero la copia liviana del catálogo
}

function tarjeta(p, refrescar, ir) {
  const i = (p.items || [])[0], n = (p.items || []).length, tarde = atraso(p);
  const piezas = (p.items || []).reduce((s, x) => s + (x.cantidad || 1), 0);
  return h('article', { class: 'tarjeta' + (tarde ? ' tarde' : '') },
    h('a', { class: 'tarjeta-datos', href: '#/pedido/' + encodeURIComponent(p.id) }, fotoItem(i, 'tarjeta-foto'), h('div', { class: 'tarjeta-txt' },
      h('h2', null, i ? nombreItem(i) : 'Pedido sin piezas'), n > 1 ? h('p', { class: 'suave' }, `y ${plural(n - 1, 'pieza más', 'piezas más')}`) : piezas > 1 && h('p', { class: 'suave' }, plural(piezas, 'unidad', 'unidades')),
      h('p', { class: 'cliente' }, p.cliente || 'Sin nombre'),
      h('p', { class: 'fila-datos' }, h('strong', null, pesos(p.total)), h('span', null, CANALES[p.canal] || 'Otro'), h('span', null, fechaCorta(p.fecha))))),
    tarde && h('p', { class: 'marca-tarde' }, icono('reloj'), tarde),
    sinPago(p) && p.comprobante && h('p', { class: 'marca' }, icono('si'), 'Adjuntó comprobante de pago'),
    p.estado === 'cancelado' ? boton('Quitar definitivamente', 'btn-2', () => quitar(p, refrescar)) : botonPaso(p, refrescar, ir));
}

export function verPedidos({ vista, vigente, ir }) {
  const barra = h('div', { class: 'pestanas', role: 'group', 'aria-label': 'Estado de los pedidos' }), lista = h('div', { class: 'lista' }, cargando());
  const q = h('input', { type: 'search', class: 'entrada', placeholder: 'Nombre, pieza o referencia', 'aria-label': 'Buscar pedidos', enterkeyhint: 'search', autocomplete: 'off' });
  const busca = h('form', { class: 'busca', role: 'search', hidden: true, onsubmit: e => { e.preventDefault(); q.blur(); cargar(); } }, q);
  let reloj, turno = 0;
  q.addEventListener('input', () => { clearTimeout(reloj); reloj = setTimeout(cargar, 450); });
  const lupa = h('button', { type: 'button', class: 'redondo', 'aria-label': 'Buscar', 'aria-expanded': 'false', onclick: () => {
    busca.hidden = !busca.hidden; barra.hidden = !busca.hidden; lupa.setAttribute('aria-expanded', String(!busca.hidden)); lupa.setAttribute('aria-label', busca.hidden ? 'Buscar' : 'Cerrar la búsqueda'); lupa.replaceChildren(icono(busca.hidden ? 'buscar' : 'quitar'));
    if (busca.hidden) { q.value = ''; cargar(); } else { q.focus(); lista.replaceChildren(vacio('Buscar un pedido', 'Escribe el nombre del cliente, la pieza o la referencia.')); }
  } }, icono('buscar'));

  function pintarBarra() {
    barra.hidden = !mem.ficha || !busca.hidden; // sin datos todavía no se muestran ceros falsos
    barra.replaceChildren(...Object.entries(FICHAS).filter(([e]) => e !== 'revisar' || mem.conteos.revisar > 0 || mem.ficha === 'revisar').map(([e, t]) => h('button', { type: 'button', class: 'pestana', 'aria-pressed': String(mem.ficha === e), onclick: () => { mem.ficha = e; pintarBarra(); lista.replaceChildren(cargando()); cargar(); } },
      h('b', null, mem.conteos[e] || 0), h('span', null, t))));
    const a = barra.querySelector('[aria-pressed=true]');
    if (a) barra.scrollLeft = a.offsetLeft - (barra.clientWidth - a.clientWidth) / 2;
  }
  function pintar(pedidos, buscando) {
    pedidos.forEach(recordar);
    const abiertos = !buscando && LIMITE[mem.ficha];
    const ps = pedidos.map(p => [p, !!atraso(p)]).sort(([a, x], [b, y]) => (abiertos ? y - x : 0) || (abiertos ? 1 : -1) * String(a.creado_en || a.fecha).localeCompare(String(b.creado_en || b.fecha)));
    const tarde = ps.filter(x => x[1]).length;
    if (!ps.length) return lista.replaceChildren(buscando ? vacio('Sin resultados', `No hay pedidos con «${buscando}».`) : vacio(...VACIOS[mem.ficha]));
    let cuantos = 0;
    const cont = h('div', { class: 'tarjetas' }), mas = boton('Ver más', 'btn-2', () => trozo());
    const trozo = () => { cont.append(...ps.slice(cuantos, cuantos += 30).map(([p]) => tarjeta(p, cargar, ir))); mas.hidden = cuantos >= ps.length; };
    trozo();
    lista.replaceChildren(...[tarde > 0 && h('p', { class: 'resumen-tarde' }, icono('reloj'), plural(tarde, 'pedido atrasado', 'pedidos atrasados')), cont, mas, abiertos && explicacion()].filter(Boolean));
  }
  async function cargar() {
    clearTimeout(reloj);
    const yo = ++turno, texto = busca.hidden ? '' : q.value.trim();
    if (!busca.hidden && !texto) return;
    try {
      let [r] = await Promise.all([api('pedidos', { params: texto ? { q: texto } : { estado: mem.ficha || 'por_verificar' } }), fotosListas]);
      if (yo !== turno || !vigente()) return;
      if (r.conteos && !texto) mem.conteos = r.conteos;
      if (!mem.ficha) {
        // al abrir se muestra lo primero que tenga algo por hacer
        mem.ficha = ['por_verificar', 'pagado', 'en_produccion', 'despachado'].find(e => mem.conteos[e] > 0) || 'por_verificar';
        if (mem.ficha !== 'por_verificar') { r = await api('pedidos', { params: { estado: mem.ficha } }); if (yo !== turno || !vigente()) return; }
      }
      pintarBarra(); pintar(r.pedidos || [], texto);
    } catch (e) { if (yo === turno && vigente() && e.codigo !== 'sesion') lista.replaceChildren(fallo(e, cargar)); }
  }
  pintarBarra(); vista.append(barra, busca, lista); cargar();
  return { titulo: 'Pedidos', accion: lupa, refrescar: cargar };
}
const VACIOS = { revisar: ['Todo clasificado', 'Aquí salen las ventas del Excel que no tenían estado escrito.'], por_verificar: ['Nada por verificar', 'Cuando un cliente diga que ya pagó, aparece aquí.'], pagado: ['Nada por empezar', 'Los pedidos pagados que faltan por hacer salen aquí.'], en_produccion: ['El horno está libre', 'No hay piezas en producción.'],
  despachado: ['Nada en camino', 'Lo que despaches queda aquí hasta que llegue.'], entregado: ['Sin entregas todavía', 'Aquí queda la historia de lo entregado.'], cancelado: ['Sin pedidos cancelados', 'Ojalá siga así.'] };

export async function traer(id) {
  const m = mem.porId.get(String(id)); if (m) return m;
  const [r] = await Promise.all([api('pedidos'), fotosListas]); (r.pedidos || []).forEach(recordar); // el contrato no tiene «un solo pedido»
  return mem.porId.get(String(id));
}

export function verDetalle({ vista, vigente, ir }, id) {
  const caja = h('div', null, cargando()); vista.append(caja);
  let fresco = false;
  async function pintar() {
    let p; try { p = await traer(id); } catch (e) { if (vigente() && e.codigo !== 'sesion') caja.replaceChildren(fallo(e, pintar)); return; }
    if (!vigente()) return;
    if (!p) return caja.replaceChildren(vacio('No está ese pedido', 'Puede que ya no exista.', boton('Ver pedidos', 'btn-2', () => ir('#/pedidos'))));
    const excel = /^XLS-/.test(p.referencia || ''), cel = celularCo(p.celular), tarde = atraso(p), dato = (t, v) => v && h('div', null, h('dt', null, t), h('dd', null, v));
    const cancelar = () => hoja('¿Cancelar este pedido?', cerrar => [h('p', { class: 'centrado' }, `${p.cliente} · ${pesos(p.total)}`), h('p', { class: 'ayuda centrado' }, 'Deja de contar en las ventas. Al cliente no se le avisa y puedes recuperarlo después.'),
      boton('Sí, cancelar', 'btn-peligro', async () => { if (await aplicar(p, 'cancelado', {}, pintar)) cerrar(); }), boton('No, dejarlo', 'btn-2', cerrar)]);
    const volver = ANTES[p.estado], sinDatos = abierto(p) && !enPersona(p) && faltantes(p).length > 0;
    caja.replaceChildren(...[
      h('div', { class: 'estado-cab' }, h('span', { class: 'sello sello-' + p.estado }, ESTADOS[p.estado] || p.estado), h('span', { class: 'suave' }, [p.referencia, fechaCorta(p.fecha)].filter(Boolean).join(' · '))),
      h('h2', { class: 'nombre' }, p.cliente || 'Sin nombre'),
      tarde && h('p', { class: 'marca-tarde' }, icono('reloj'), tarde),
      sinPago(p) && p.comprobante && h('p', { class: 'marca' }, icono('si'), 'Adjuntó comprobante de pago'),
      h('div', { class: 'contacto' }, cel ? [h('a', { class: 'btn btn-2', href: 'https://wa.me/' + cel, target: '_blank', rel: 'noopener noreferrer' }, icono('chat'), h('span', null, 'WhatsApp')), h('a', { class: 'btn btn-2', href: 'tel:+' + cel }, icono('tel'), h('span', null, 'Llamar'))]
        : h('p', { class: 'ayuda' }, 'Sin celular anotado. Lo puedes agregar en «Editar».')),
      sinDatos && panelEnvio(p, ir),
      botonPaso(p, pintar, ir),
      h('section', { class: 'panel' }, h('h3', null, 'Piezas'), (p.items || []).map(i => h('div', { class: 'linea' }, fotoItem(i, 'mini'), h('div', { class: 'crece' }, h('p', null, nombreItem(i)), h('p', { class: 'suave' }, `${i.cantidad} × ${pesos(i.precio)}`)), h('strong', null, pesos(i.precio * i.cantidad)))),
        h('dl', { class: 'cuentas' }, p.subtotal !== p.total && dato('Subtotal', pesos(p.subtotal)), p.descuento > 0 && dato('Descuento', pesos(-p.descuento)), p.envio > 0 && dato('Envío', pesos(p.envio)), h('div', { class: 'total' }, h('dt', null, 'Total'), h('dd', null, pesos(p.total))))),
      h('section', { class: 'panel' }, h('h3', null, 'Datos'), h('dl', { class: 'datos' }, dato('Canal', excel && p.canal === 'otro' ? 'Sin anotar' : CANALES[p.canal]), dato('Medio de pago', excel && p.medio_pago === 'otro' ? 'Sin anotar' : MEDIOS[p.medio_pago]), dato('Celular', p.celular || 'Sin anotar'), dato('Correo', p.correo), dato('Ciudad', p.ciudad || 'Sin anotar'), dato('Dirección', p.direccion || 'Sin anotar'),
        dato('Transportadora', p.transportadora), dato('Guía', p.guia), !sinPago(p) && dato('Pagado', fechaCorta(p.pagado_en)), /despachado|entregado/.test(p.estado) && dato('Despachado', fechaCorta(p.despachado_en)), p.estado === 'entregado' && dato('Entregado', fechaCorta(p.entregado_en)), dato('Notas', p.notas))),
      h('div', { class: 'acciones' }, h('a', { class: 'btn btn-2', href: '#/editar/' + encodeURIComponent(p.id) }, h('span', null, 'Editar')),
        volver && boton(p.estado === 'cancelado' ? 'Recuperar pedido' : `Volver a «${ESTADOS[volver]}»`, 'btn-2', () => aplicar(p, volver, {}, pintar)),
        p.estado === 'cancelado' ? boton('Quitar definitivamente', 'btn-texto', () => quitar(p, () => ir('#/pedidos', true))) : boton('Cancelar pedido', 'btn-texto', cancelar))
    ].filter(Boolean));
    // Lo que está en memoria puede ser viejo: se mira si el cliente ya los llenó.
    if (sinDatos && !fresco) { fresco = true; pedidoFresco(p).then(n => { if (vigente() && !document.querySelector('dialog[open]') && JSON.stringify(n) !== JSON.stringify(p)) { recordar(n); pintar(); } }, () => {}); }
  }
  pintar();
  return { titulo: 'Pedido', atras: '#/pedidos', refrescar: async () => {
    const p = mem.porId.get(String(id));
    try { if (p) recordar(await pedidoFresco(p)); } catch (e) { if (vigente() && e.codigo !== 'sesion') caja.replaceChildren(fallo(e, pintar)); return; }
    fresco = true; if (vigente()) return pintar();
  } };
}

// Los pedidos de la web no cambian piezas ni total: solo datos de contacto y notas.
export function editarContacto({ vista, ir }, p, yo) {
  const d = Object.fromEntries(['cliente', 'celular', 'correo', 'ciudad', 'direccion', 'notas'].map(k => [k, p[k] || ''])), exige = abierto(p);
  const error = h('p', { class: 'error', role: 'alert', hidden: true }), c = (k, r, o) => campo(r, { ...o, value: d[k], oninput: e => { d[k] = e.target.value; error.hidden = true; } });
  const falla = (m, donde) => { error.textContent = m; error.hidden = false; if (donde) donde.focus(); error.scrollIntoView({ block: 'center' }); };
  d.envio_modo = yo ? 'yo' : modoDe(p);
  const nombre = c('cliente', 'Nombre del cliente', { maxlength: '100', autocapitalize: 'words' }), envio = exige && grupoEnvio(d, { conCliente: faltantes(p).length > 0, alCambiar: () => { error.hidden = true; } });
  vista.append(...[h('p', { class: 'ayuda' }, 'Este pedido entró por la página: las piezas y el total no se cambian.'),
    h('div', { class: 'panel' }, nombre, !exige && camposContacto(c), campoNotas(c)), envio && envio.nodo, error,
    boton('Guardar cambios', 'btn-1', async () => {
      if (!d.cliente.trim()) return falla('Falta el nombre del cliente.', nombre.entrada);
      const mal = envio && envio.revisar(); if (mal) return falla(...mal);
      const cuerpo = { cliente: d.cliente.trim(), notas: d.notas.trim(), ...(envio ? envio.valores() : Object.fromEntries(['celular', 'correo', 'ciudad', 'direccion'].map(k => [k, d[k].trim()]))) };
      for (const k of Object.keys(cuerpo)) if (cuerpo[k] === (p[k] || '')) delete cuerpo[k];
      if (envio && (d.envio_modo === 'persona') !== enPersona(p)) cuerpo.en_persona = d.envio_modo === 'persona';
      const volver = () => ir('#/pedido/' + encodeURIComponent(p.id), true);
      if (!Object.keys(cuerpo).length) return volver();
      try { const r = await api('pedido-editar', { cuerpo: { id: p.id, ...cuerpo } }); recordar(r.pedido); volver(); decir('Cambios guardados.'); }
      catch (e) {
        if (e.estado === 409 && e.datos.pedido) { recordar(e.datos.pedido); volver(); decir('No se guardó: este pedido cambió en otro celular. Mira cómo quedó.'); }
        else if (e.codigo !== 'sesion') falla(e.message);
      }
    })].filter(Boolean));
}
