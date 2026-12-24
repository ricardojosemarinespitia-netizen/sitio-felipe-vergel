// Conversación con el servidor y sesión. Nada de clientes ni pedidos se guarda en el celular: solo la sesión.
const REMOTO = 'https://exquisite-pasca-848b8b.netlify.app';
const BASE = (/^(www\.)?felipevergel\.com$/.test(location.hostname) ? REMOTO : '') + '/.netlify/functions/app-ventas';
const CLAVE = 'fv_taller_sesion';

let sesionActual = null;
try { sesionActual = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin almacenamiento */ }
export function sesion() {
  if (sesionActual && sesionActual.vence && new Date(sesionActual.vence) < new Date()) guardarSesion(null);
  return sesionActual && sesionActual.token ? sesionActual : null;
}
export function guardarSesion(s) {
  sesionActual = s;
  try { s ? localStorage.setItem(CLAVE, JSON.stringify(s)) : localStorage.removeItem(CLAVE); } catch { /* dura hasta cerrar */ }
}
let alVencer = () => {};
export const cuandoVenza = f => { alVencer = f; };

export class ErrorApi extends Error { constructor(codigo, mensaje, estado, datos) { super(mensaje); this.codigo = codigo; this.estado = estado; this.datos = datos || {}; } }

const POR_ESTADO = { 400: 'Falta un dato o hay uno que no sirve. Revísalo.', 404: 'No se encontró. Puede que ya no exista.', 409: 'Esto cambió en otro celular. Ya ves lo más reciente.', 429: 'Muchos intentos seguidos. Espera unos minutos.' };
export async function api(accion, { cuerpo, params, espera = 25000 } = {}) {
  const q = new URLSearchParams({ accion, ...(params || {}) }), s = sesion(), publica = accion === 'entrar' || accion === 'verificar';
  const corte = new AbortController(), limite = setTimeout(() => corte.abort(), espera);
  let r, d;
  try {
    r = await fetch(BASE + '?' + q, { method: cuerpo ? 'POST' : 'GET', cache: 'no-store', credentials: 'omit', signal: corte.signal,
      headers: { ...(cuerpo ? { 'Content-Type': 'application/json' } : {}), ...(s && !publica ? { Authorization: 'Bearer ' + s.token } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    d = await r.json().catch(() => null);
  } catch {
    throw new ErrorApi('sin_red', navigator.onLine === false ? 'Revisa tu conexión y vuelve a intentar.' : 'El servidor no respondió. Vuelve a intentar.', 0);
  } finally { clearTimeout(limite); }
  if (r.ok && !d) throw new ErrorApi('sin_red', 'La respuesta llegó incompleta. Vuelve a intentar.', 0);
  if (r.status === 401 && !publica) {
    // si mientras tanto ya se entró de nuevo, no se bota la sesión buena
    if (s && sesionActual && sesionActual.token === s.token) { guardarSesion(null); alVencer(s.correo); }
    throw new ErrorApi('sesion', 'Tu sesión venció. Entra de nuevo.', 401);
  }
  if (!r.ok || !d || d.ok === false) throw new ErrorApi((d && d.error) || 'error', (d && typeof d.mensaje === 'string' && d.mensaje) || POR_ESTADO[r.status] || 'Algo falló en el servidor. Vuelve a intentar.', r.status, d);
  return d;
}

let catalogoP;
export function catalogo() {
  catalogoP ||= fetch('/taller/catalogo.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { catalogoP = null; throw new ErrorApi('sin_red', 'No se pudo abrir el catálogo de piezas.', 0); });
  return catalogoP;
}
