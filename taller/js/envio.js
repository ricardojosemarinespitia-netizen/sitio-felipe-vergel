// Datos de envío: quién los llena, qué falta y el enlace para que los llene el cliente.
import { h, icono, boton, opciones, campo, cargando } from './base.js';
import { api } from './api.js';

export const EN_PERSONA = 'Entrega en persona';
const ABIERTOS = ['por_verificar', 'pagado', 'en_produccion'], CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const digitos = t => String(t || '').replace(/\D/g, '');
export const abierto = p => ABIERTOS.includes(p.estado);
export const enPersona = p => p.transportadora === EN_PERSONA;
export const celularCo = t => { const d = digitos(t).replace(/^00/, ''); return d.length === 10 ? '57' + d : d.length >= 11 && d.length <= 15 ? d : ''; };
/** Nombres de lo que falta para poder enviar. Vacío = está completo. */
export const faltantes = p => [[digitos(p.celular).length >= 7, 'celular'], [p.documento, 'cédula'], [p.correo, 'correo'], [p.ciudad, 'ciudad'], [p.direccion, 'dirección']].filter(x => !x[0]).map(x => x[1]);
export const enLista = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0] || '';
export const llenarYo = p => '#/editar/' + encodeURIComponent(p.id) + '/cliente/yo';

const CAMPOS = { documento: ['Cédula', { inputmode: 'numeric', maxlength: '20', autocomplete: 'off' }], celular: ['Celular', { type: 'tel', inputmode: 'tel', maxlength: '20' }], correo: ['Correo', { type: 'email', inputmode: 'email', autocapitalize: 'none', maxlength: '120' }],
  ciudad: ['Ciudad', { maxlength: '80', autocapitalize: 'words' }], direccion: ['Dirección', { maxlength: '200' }] };
const VISIBLES = { cliente: ['celular'], yo: ['documento', 'celular', 'correo', 'ciudad', 'direccion'], persona: ['documento', 'celular', 'correo'] };
export const camposContacto = c => VISIBLES.yo.map(k => c(k, CAMPOS[k][0], { ...CAMPOS[k][1] }));
export const campoNotas = c => c('notas', 'Notas', { multilinea: true, rows: '3', maxlength: '600' });

/** Qué opción le corresponde a un pedido que ya existe. */
export const modoDe = p => enPersona(p) ? 'persona' : faltantes(p).length ? 'cliente' : 'yo';

/**
 * Grupo obligatorio «Datos de envío». `d` guarda lo escrito y d.envio_modo la opción elegida.
 * revisar() devuelve null o [mensaje, campo]; valores() solo trae lo que se ve en pantalla.
 */
export function grupoEnvio(d, { conCliente, alCambiar = () => {} }) {
  if (d.envio_modo === 'cliente' && !conCliente) d.envio_modo = '';
  const caja = h('div'), nodos = {};
  const pintar = () => {
    const m = d.envio_modo;
    for (const k of Object.keys(nodos)) delete nodos[k];
    caja.replaceChildren(...[
      m === 'cliente' && h('p', { class: 'ayuda' }, 'Al guardar te sale el link para copiarlo o mandarlo. El cliente llena sus datos y se guardan solos aquí.'),
      ...(VISIBLES[m] || []).map(k => nodos[k] = campo(CAMPOS[k][0] + (m === 'yo' || (m === 'persona' && k !== 'correo') ? '' : ' (opcional)'), { ...CAMPOS[k][1], value: d[k] || '', oninput: e => { d[k] = e.target.value; alCambiar(); } }, m === 'cliente' ? 'Sirve para abrir su WhatsApp con el enlace listo.' : ''))
    ].filter(Boolean));
  };
  pintar();
  const nodo = h('div', { class: 'panel' }, opciones('Datos de envío', [conCliente && ['cliente', 'Generar link para el cliente'], ['yo', 'Llenar a mano'], ['persona', 'Se entrega en persona']].filter(Boolean), d.envio_modo, v => { d.envio_modo = v; pintar(); alCambiar(); }), caja);
  return {
    nodo,
    revisar() {
      const m = d.envio_modo, v = k => (d[k] || '').trim(), mal = (t, k) => [t, nodos[k] && nodos[k].entrada];
      if (!m) return ['Elige quién llena los datos de envío.', nodo.querySelector('input')];
      const n = digitos(v('celular')).length;
      if (m !== 'cliente' && !v('documento')) return mal('Falta la cédula.', 'documento');
      if (m !== 'cliente' && v('documento').replace(/[^A-Za-z0-9]/g, '').length < 5) return mal('Esa cédula se ve incompleta. Revísala.', 'documento');
      if (m !== 'cliente' && !v('celular')) return mal('Falta el celular.', 'celular');
      if (v('celular') && n < 7) return mal('Ese celular se ve incompleto. Revísalo.', 'celular');
      if (m === 'cliente') return null;
      if (m === 'yo' && !v('correo')) return mal('Falta el correo.', 'correo');
      if (v('correo') && !CORREO.test(v('correo'))) return mal('Ese correo no se ve completo. Revísalo.', 'correo');
      if (m === 'yo' && !v('ciudad')) return mal('Falta la ciudad.', 'ciudad');
      if (m === 'yo' && !v('direccion')) return mal('Falta la dirección.', 'direccion');
      return null;
    },
    valores: () => Object.fromEntries((VISIBLES[d.envio_modo] || []).map(k => [k, (d[k] || '').trim()]))
  };
}

/** Lo mismo pero como está hoy en el servidor: el cliente pudo llenarlos hace un momento. */
export async function pedidoFresco(p) {
  const r = await api('pedidos', { params: { q: p.referencia } });
  return (r.pedidos || []).find(x => x.id === p.id) || p;
}

const enlaces = new Map(); // no cambian mientras la app esté abierta
export const olvidarEnlaces = () => enlaces.clear();
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
}
/** Los botones para completar los datos. El enlace se pide de una vez: así WhatsApp abre con un solo toque. */
export function accionesEnvio(p, ir) {
  const caja = h('div', { class: 'envio-acciones' }), yo = boton('Llenarlos yo', 'btn-texto', () => ir(llenarYo(p)));
  const pintar = async () => {
    if (!enlaces.has(p.id)) {
      caja.replaceChildren(cargando('Preparando el enlace…'), yo);
      try { enlaces.set(p.id, (await api('pedido-enlace', { cuerpo: { id: p.id } })).enlace); }
      catch (e) { if (e.codigo !== 'sesion') caja.replaceChildren(h('p', { class: 'error', role: 'alert' }, 'No se pudo preparar el enlace. ' + e.message), boton('Intentar de nuevo', 'btn-2', pintar), yo); return; }
    }
    const url = enlaces.get(p.id), nombre = (String(p.cliente || '').trim().split(/\s+/)[0].match(/^[\p{L}'-]{2,20}$/u) || [''])[0];
    const texto = `Hola${nombre && p.cliente !== 'Sin nombre' ? ', ' + nombre : ''}. Para enviarte tu pedido de Felipe Vergel necesito tus datos de entrega. Los llenas aquí en un minuto:\n${url}\nMuchas gracias.`;
    const aMano = campo('Enlace', { readonly: true, value: url, onfocus: e => e.target.select() }, 'Mantenlo presionado para copiarlo.'); aMano.hidden = true;
    caja.replaceChildren(h('a', { class: 'btn btn-1', href: `https://wa.me/${celularCo(p.celular)}?text=${encodeURIComponent(texto)}`, target: '_blank', rel: 'noopener noreferrer' }, icono('chat'), h('span', null, 'Mandar link por WhatsApp')),
      boton('Copiar link', 'btn-2', async b => {
        const t = b.querySelector('span');
        if (await copiar(url)) { t.textContent = 'Link copiado'; setTimeout(() => { t.textContent = 'Copiar link'; }, 2500); } else { aMano.hidden = false; aMano.entrada.focus(); }
      }), aMano, yo);
  };
  pintar(); return caja;
}
export const panelEnvio = (p, ir) => h('section', { class: 'panel panel-envio' }, h('h3', null, 'Faltan los datos de envío'), h('p', { class: 'ayuda' }, `Falta: ${enLista(faltantes(p))}. Mándale el link al cliente para que los llene.`), accionesEnvio(p, ir));
