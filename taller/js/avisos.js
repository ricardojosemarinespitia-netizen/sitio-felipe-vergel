import { h, boton, decir, hoja, cargando } from './base.js';
import { api, sesion } from './api.js';

const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const soporta = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let invitacion = null, repintar = () => {};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invitacion = e; repintar(); });
addEventListener('appinstalled', () => { invitacion = null; repintar(); });

const conLimite = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tarde')), ms))]);
const registro = () => conLimite(navigator.serviceWorker.ready, 8000);
const bytes = t => Uint8Array.from(atob((t + '==='.slice((t.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

async function activar() {
  if (await Notification.requestPermission() !== 'granted') return decir('No diste permiso para los avisos.');
  try {
    const r = await registro(), { clave } = await api('push-clave'), llave = bytes(clave);
    let s = await r.pushManager.getSubscription();
    // si la clave del servidor cambió, la suscripción vieja ya no sirve
    if (s && s.options.applicationServerKey && String(new Uint8Array(s.options.applicationServerKey)) !== String(llave)) { await s.unsubscribe(); s = null; }
    s ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: llave });
    await api('push-alta', { cuerpo: { subscription: s.toJSON() } });
    decir('Listo. Este celular recibe los avisos.');
  } catch (e) { if (e.codigo !== 'sesion') decir(e.codigo ? 'No se activaron. ' + e.message : 'El celular no dejó activar los avisos. Vuelve a intentar.'); }
}
export async function desactivar(callado) {
  try {
    const r = await conLimite(navigator.serviceWorker.ready, 1500), s = await r.pushManager.getSubscription(); if (!s) return;
    const { endpoint } = s; await s.unsubscribe(); // primero en el celular: así deja de sonar aunque falle el servidor
    await api('push-baja', { cuerpo: { endpoint } });
  } catch { /* la suscripción muerta la limpia el servidor */ }
  if (!callado) decir('Este celular ya no recibe avisos.');
}
async function suscrito() { try { return Notification.permission === 'granted' && !!(await (await conLimite(navigator.serviceWorker.ready, 1500)).pushManager.getSubscription()); } catch { return false; } }

const lista = (...p) => h('ol', { class: 'instrucciones' }, p.map(t => h('li', null, t)));
const enIphone = () => lista('Abre esta página en Safari.', 'Toca el botón Compartir (el cuadrito con la flecha hacia arriba).', 'Baja y elige «Agregar a inicio».', 'Abre «Taller» desde el ícono nuevo, entra y vuelve a esta pantalla para activar los avisos.');
const enAndroid = () => lista('Abre esta página en Chrome.', 'Toca los tres puntos de arriba a la derecha.', 'Elige «Instalar app» o «Agregar a la pantalla principal».', 'Abre «Taller» desde el ícono nuevo.');

export function verAvisos({ vista, vigente, salir }) {
  const caja = h('section', { class: 'panel' }, h('h3', null, 'Avisos en este celular'), cargando()), inst = h('section', { class: 'panel' });
  async function pintar() {
    if (!vigente()) return;
    const cab = h('h3', null, 'Avisos en este celular');
    if (!soporta()) caja.replaceChildren(cab, h('p', null, iOS && !instalada() ? 'En iPhone los avisos solo funcionan con la app instalada. Sigue los pasos de abajo.' : 'Este navegador no puede recibir avisos. La app funciona igual; solo tienes que abrirla para ver lo nuevo.'), iOS && h('p', { class: 'ayuda' }, 'Necesitas iOS 16.4 o más reciente.'));
    else if (Notification.permission === 'denied') caja.replaceChildren(cab, h('p', null, 'Los avisos están bloqueados. Para activarlos, abre los ajustes del celular, busca «Taller» o tu navegador, entra a Notificaciones y permítelas.'));
    else {
      const si = await suscrito(); if (!vigente()) return;
      caja.replaceChildren(cab, h('p', null, si ? 'Activados. Te avisamos cuando entre un pedido y cuando haya un pago por aprobar.' : 'Entérate cuando entre un pedido y cuando haya un pago por aprobar, aunque la app esté cerrada.'),
        si ? boton('Desactivar avisos', 'btn-2', async () => { await desactivar(); await pintar(); }) : boton('Activar avisos', 'btn-1', async () => { await activar(); await pintar(); }));
    }
    const detalle = (t, f, abierto) => h('details', { class: 'mas', open: abierto }, h('summary', null, t), f());
    inst.replaceChildren(...[h('h3', null, instalada() ? 'App instalada' : 'Instalar la app'), instalada() ? h('p', null, 'Ya la tienes en tu pantalla de inicio.') : h('p', null, 'Queda con su ícono, como cualquier otra.'),
      invitacion && !instalada() && boton('Instalar', 'btn-1', async () => { const i = invitacion; invitacion = null; i.prompt(); await i.userChoice; pintar(); }), detalle('En iPhone', enIphone, iOS && !instalada()), detalle('En Android', enAndroid, !iOS && !instalada() && !invitacion)].filter(Boolean));
  }
  repintar = pintar; pintar();
  const s = sesion();
  vista.append(caja, inst, h('section', { class: 'panel' }, h('h3', null, 'Tu sesión'), h('p', null, [s && s.nombre, s && s.correo].filter(Boolean).join(' · ')), boton('Salir de este celular', 'btn-2', () => hoja('¿Salir?', cerrar => [h('p', { class: 'centrado' }, 'Para volver a entrar te llega otro código al correo.'), boton('Sí, salir', 'btn-1', async () => { await desactivar(true); cerrar(); salir(); }), boton('No', 'btn-2', cerrar)]))));
  return { titulo: 'Avisos' };
}
