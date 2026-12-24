// Hoja «Despachar»: a mano, en persona o con «Analizar guía» (foto → lectura → correo al cliente).
import { h, icono, boton, opciones, campo, interruptor, hoja, decir, cerrarHojas, hoy, sumarDias } from './base.js';
import { api } from './api.js';
import { EN_PERSONA, enPersona, faltantes, enLista, accionesEnvio } from './envio.js';
import { TRANSPORTADORAS_GUIA, parecido } from './guia-texto.js';

const OTRA = 'Otra', TRANSPORTADORAS = [...TRANSPORTADORAS_GUIA, EN_PERSONA, OTRA];
// Lo leído de cada pedido, con su foto. Solo en memoria: aguanta cerrar la hoja, quedarse sin internet o que venza la sesión.
const borradores = new Map();
export const olvidarGuias = () => borradores.clear();
/** Un despachado sin guía la puede analizar; también si la guía quedó pero el correo no salió. */
export const puedeGuia = p => p.estado === 'despachado' && !enPersona(p) && (!p.guia || borradores.has(p.id));
export const textoGuia = p => p.guia ? 'Enviar correo de la guía' : 'Analizar guía';

const lector = () => import('./guia-foto.js');
const MAL = { foto: 'Ese archivo no se pudo abrir. Prueba con otra foto.', lector: 'No se pudo cargar el lector de guías. Revisa tu internet.' };

/**
 * aplicar(p, estado, extra, refrescar): el cambio de estado de siempre, sin foto.
 * recordar(p): deja en memoria el pedido que devuelve el servidor.
 */
export function hojaDespacho(p, { aplicar, recordar, refrescar, ir }) {
  const despachado = p.estado === 'despachado', yaGuardada = despachado && !!p.guia, propia = t => TRANSPORTADORAS.includes(t);
  let g = borradores.get(p.id) || null, turno = 0, avisar = !!p.correo;
  let quien = p.transportadora ? (propia(p.transportadora) ? p.transportadora : OTRA) : '', otra = p.transportadora && !propia(p.transportadora) ? p.transportadora : '', numero = p.guia || '';
  if (g && !yaGuardada) ({ quien, otra, numero } = g);
  const guardar = () => { if (g) Object.assign(g, { quien, otra, numero }); };

  hoja(despachado ? 'Guía del envío' : 'Despachar', cerrar => {
    const caja = h('div', { class: 'guia' }), datos = h('div'), pie = h('div', { class: 'guia-pie' });
    const error = h('p', { class: 'error', role: 'alert', hidden: true });
    const falla = (m, donde) => { error.textContent = m; error.hidden = false; (donde || error).scrollIntoView({ block: 'center' }); if (donde && donde.focus) donde.focus({ preventScroll: true }); };
    const calla = () => { error.hidden = true; };

    // ---- La foto ----
    const entrada = camara => h('input', { type: 'file', accept: 'image/*', ...(camara ? { capture: 'environment' } : {}), hidden: true, tabindex: '-1', 'aria-hidden': 'true', 'data-guia': camara ? 'camara' : 'galeria', onchange: e => { const f = e.target.files[0]; e.target.value = ''; if (f) leer(f); } });
    const camara = entrada(true), galeria = entrada(false);
    // El lector se va cargando mientras se toma la foto.
    const pedir = i => { lector().then(m => m.preparar(), () => {}); i.click(); };
    const botonesFoto = (texto, clase) => [boton(texto, clase, () => pedir(camara), 'camara'), boton('Elegir de la galería', 'btn-texto', () => pedir(galeria))];

    async function leer(archivo) {
      const yo = ++turno, vivo = () => yo === turno && caja.isConnected;
      const barra = h('progress', { max: '1', value: 0, 'aria-label': 'Leyendo la guía' }), texto = h('p', { role: 'status' }, 'Leyendo la guía…');
      calla(); datos.hidden = pie.hidden = true;
      caja.replaceChildren(h('div', { class: 'guia-leyendo' }, texto, barra, h('p', { class: 'ayuda' }, 'La primera vez tarda un poco más.'), boton('Cancelar', 'btn-texto', () => { turno++; pintar(); })));
      caja.scrollIntoView({ block: 'nearest' });
      let foto, r, m;
      try {
        try { m = await lector(); } catch { throw new Error('lector'); }
        const lienzo = await m.abrirFoto(archivo);
        try {
          foto = m.paraCorreo(lienzo); if (!vivo()) return;
          r = await m.leerGuia(lienzo, { hoy: hoy(), alAvanzar: v => { barra.value = v; } });
          if (r.giro) foto = m.paraCorreo(lienzo, r.giro);
        } finally { lienzo.width = lienzo.height = 0; }
      } catch (e) {
        if (vivo()) noSeLeyo(MAL[e && e.message] || 'No se pudo leer la foto. Vuelve a intentar.', '', foto, archivo);
        return;
      }
      if (!vivo()) return;
      if (!r.parece || (!r.guia && r.consejo)) return noSeLeyo('No se pudo leer la guía.', r.consejo || 'Mira que salga toda la guía, de cerca y sin dobleces.', r.consejo ? '' : foto);
      usar(foto, r);
    }
    function noSeLeyo(titulo, consejo, foto, archivo) {
      datos.hidden = pie.hidden = false; pintar();
      caja.replaceChildren(...[h('div', { class: 'guia-mal', role: 'alert' }, h('p', null, h('strong', null, titulo)), consejo && h('p', null, consejo)),
        archivo && foto && boton('Intentar de nuevo', 'btn-2', () => leer(archivo)), ...botonesFoto('Repetir foto', 'btn-1'),
        foto && boton('Usar esta foto y escribir los datos', 'btn-texto', () => usar(foto, {})), camara, galeria].filter(Boolean));
    }
    function usar(foto, r) {
      if (!yaGuardada) { quien = r.empresa || (r.guia ? '' : quien === EN_PERSONA ? '' : quien); numero = r.guia || ''; }
      g = { foto, leido: { destinatario: r.destinatario || '', ciudad: r.ciudad || '', direccion: r.direccion || '', fecha: r.fecha || '' }, dudosa: !!r.guia && !r.segura, otroCliente: !!r.destinatario && !parecido(r.destinatario, p.cliente), leida: !!r.guia, clienteOk: false, numeroOk: false };
      guardar(); borradores.set(p.id, g); datos.hidden = pie.hidden = false; pintar(); caja.scrollIntoView({ block: 'nearest' });
    }

    // ---- Lo que se ve ----
    const conFoto = () => !!g && quien !== EN_PERSONA;
    function pintar() {
      calla();
      if (conFoto()) {
        const vacios = [!quien && 'la transportadora', !numero && 'el número de guía'].filter(Boolean);
        caja.replaceChildren(h('img', { class: 'guia-foto', src: g.foto, alt: 'Foto de la guía' }),
          h('p', { class: 'guia-listo' }, !g.leida ? 'Escribe los datos mirando la foto.' : vacios.length ? `No se leyó ${vacios.join(' ni ')}. Escríbelo mirando la foto.` : 'Guía leída. Compárala con la foto antes de enviar.'),
          boton('Repetir foto', 'btn-2', () => pedir(camara), 'camara'), boton('Elegir de la galería', 'btn-texto', () => pedir(galeria)), camara, galeria);
      } else if (quien === EN_PERSONA) caja.replaceChildren(camara, galeria);
      else caja.replaceChildren(...botonesFoto('Analizar guía', 'btn-1'), h('p', { class: 'ayuda centrado' }, despachado ? 'Tómale una foto y le llega al cliente por correo.' : 'Tómale una foto y se llena sola. También puedes llenarla a mano:'), camara, galeria);
      pintarDatos(); pintarPie();
    }
    function pintarDatos() {
      const con = conFoto(), falta = faltan(), cambia = () => { guardar(); calla(); };
      if (yaGuardada) return datos.replaceChildren(h('dl', { class: 'datos' }, h('div', null, h('dt', null, 'Transportadora'), h('dd', null, p.transportadora)), h('div', null, h('dt', null, 'Guía'), h('dd', null, p.guia))), ...(con ? extras(cambia) : []));
      if (despachado && !con) return datos.replaceChildren();
      const no = falta.length > 0 && quien && quien !== EN_PERSONA;
      const guia = campo(con ? 'Número de guía' : 'Número de guía (opcional)', { autocapitalize: 'characters', maxlength: '40', enterkeyhint: 'done', spellcheck: 'false', value: numero, 'data-campo': 'guia', oninput: e => { numero = e.target.value; if (g) { g.dudosa = false; if (duda) duda.remove(); } cambia(); } });
      const duda = con && g.dudosa && h('div', { class: 'guia-duda' }, h('p', null, 'Este número no se leyó con seguridad. Compáralo con la foto.'), interruptor('Sí, el número está bien', g.numeroOk, v => { g.numeroOk = v; calla(); }));
      const cual = quien === OTRA && con && campo('¿Cuál transportadora?', { maxlength: '60', autocapitalize: 'words', value: otra, 'data-campo': 'otra', oninput: e => { otra = e.target.value; cambia(); } });
      guia.hidden = quien === EN_PERSONA || (no && !con);
      datos.replaceChildren(...[
        opciones('¿Con quién va?', TRANSPORTADORAS.filter(t => !(despachado && t === EN_PERSONA)).map(t => [t, t]), quien, v => { quien = v; guardar(); const y = datos.closest('dialog').scrollTop; pintar(); datos.closest('dialog').scrollTop = y; datos.querySelector('input:checked')?.focus({ preventScroll: true }); }),
        cual, guia, duda, ...(con ? extras(cambia) : [])].filter(Boolean));
    }
    // Lo demás que trae la guía: se corrige aquí y lo que quede vacío no sale en el correo.
    const extras = cambia => {
      const c = (k, rotulo, o) => campo(rotulo, { ...o, value: g.leido[k], 'data-campo': k, oninput: e => { g.leido[k] = e.target.value; if (k === 'destinatario') revisarNombre(); cambia(); } });
      const alerta = h('div', { class: 'guia-duda', hidden: true });
      const revisarNombre = () => {
        const n = g.leido.destinatario.trim(); g.otroCliente = !!n && !parecido(n, p.cliente); alerta.hidden = !g.otroCliente;
        if (g.otroCliente && !alerta.childNodes.length) alerta.append(h('p', null, `Ojo: puede ser la guía de otro pedido. Este es de ${p.cliente || 'un cliente sin nombre'}.`), interruptor('Sí, es la guía de este pedido', g.clienteOk, v => { g.clienteOk = v; calla(); }));
      };
      revisarNombre();
      return [c('destinatario', 'Destinatario', { maxlength: '100', autocapitalize: 'words' }), alerta, c('ciudad', 'Ciudad', { maxlength: '80', autocapitalize: 'words' }), c('direccion', 'Dirección', { maxlength: '200' }),
        c('fecha', 'Fecha', { type: 'date', min: sumarDias(hoy(), -365), max: sumarDias(hoy(), 2) }), h('p', { class: 'ayuda' }, 'Lo que dejes vacío no sale en el correo.')];
    };
    const faltan = () => despachado ? (p.correo ? [] : ['correo']) : faltantes(p);
    function pintarPie() {
      const con = conFoto(), falta = faltan();
      if (falta.length && (con || (quien && quien !== EN_PERSONA))) {
        const nodo = despachado ? [boton('Agregar el correo', 'btn-1', () => ir('#/editar/' + encodeURIComponent(p.id)))] : [accionesEnvio(p, d => { cerrar(); ir(d); })];
        return pie.replaceChildren(h('p', { class: 'error', role: 'alert' }, `Para enviarlo falta: ${enLista(falta)}.`), con && h('p', { class: 'ayuda' }, 'La guía queda guardada aquí mientras no cierres la app.') || '', ...nodo);
      }
      if (despachado && !con) return pie.replaceChildren();
      pie.replaceChildren(...[!con && p.correo && interruptor('Avisarle al cliente por correo', avisar, v => { avisar = v; }), error,
        con ? h('p', { class: 'ayuda centrado' }, `Le llega a ${p.correo}`) : null,
        con ? boton('Enviar correo', 'btn-1', enviar) : boton('Despachar', 'btn-1', async () => {
          if (!quien) return falla('Elige cómo se envía.');
          const n = quien === EN_PERSONA ? '' : numero.trim();
          if (await aplicar(p, 'despachado', { transportadora: quien, ...(n ? { guia: n } : {}), avisar }, refrescar)) { borradores.delete(p.id); cerrar(); }
        })].filter(Boolean));
    }

    // ---- Enviar ----
    async function enviar() {
      const de = k => datos.querySelector(`[data-campo=${k}]`), transportadora = yaGuardada ? p.transportadora : quien === OTRA ? otra.trim() : quien, guia = yaGuardada ? p.guia : numero.replace(/\s+/g, '').toUpperCase();
      if (!transportadora) return falla(quien === OTRA ? 'Escribe cuál transportadora.' : 'Elige con quién va.', quien === OTRA ? de('otra') : datos.querySelector('input'));
      if (!yaGuardada) {
        if (!guia) return falla('Falta el número de guía.', de('guia'));
        if (!/^(?=.*\d{4})[A-Z0-9][A-Z0-9-]{3,38}[A-Z0-9]$/.test(guia)) return falla('Ese número de guía no se ve completo. Revísalo.', de('guia'));
        if (g.dudosa && !g.numeroOk) return falla('Compara el número con la foto y confirma que está bien.', datos.querySelector('.guia-duda input'));
      }
      if (g.otroCliente && !g.clienteOk) return falla('Confirma que es la guía de este pedido.', [...datos.querySelectorAll('.guia-duda:not([hidden]) input')].at(-1));
      calla(); const mio = g;
      let r;
      try { r = await api('pedido-guia', { espera: 60000, cuerpo: { id: p.id, desde: p.estado, transportadora, guia, foto: g.foto.split(',')[1], leido: Object.fromEntries(Object.entries(g.leido).map(([k, v]) => [k, v.trim()]).filter(x => x[1])) } }); }
      catch (e) {
        if (e.estado === 409 && e.datos.pedido) { recordar(e.datos.pedido); cerrarHojas(); await refrescar(); return decir('No se envió: este pedido cambió en otro celular. Mira cómo quedó.'); }
        if (e.codigo !== 'sesion') falla(e.codigo === 'sin_red' ? 'No se supo si salió. ' + e.message + ' No se manda dos veces.' : e.message);
        return;
      }
      recordar(r.pedido); cerrarHojas(); if (r.correo !== 'fallo') borradores.delete(p.id); await refrescar();
      if (r.correo === 'fallo') { // quedó despachado: la hoja se abre otra vez para repetir solo el correo
        borradores.set(p.id, mio); hojaDespacho(r.pedido, { aplicar, recordar, refrescar, ir });
        return decir('El pedido quedó despachado, pero el correo no salió. Toca «Enviar correo» otra vez.');
      }
      decir(r.correo === 'no' ? 'Ese correo ya se le había enviado al cliente.' : despachado ? 'Correo enviado con la guía.' : 'Pedido despachado y correo enviado.');
    }

    if (g && !yaGuardada && quien === EN_PERSONA) quien = '';
    pintar();
    return [h('p', { class: 'centrado' }, `${p.cliente || 'Sin nombre'}${p.ciudad ? ' · ' + p.ciudad : ''}`), caja, datos, pie];
  }).addEventListener('close', () => { turno++; lector().then(m => m.descansar(), () => {}); });
}
