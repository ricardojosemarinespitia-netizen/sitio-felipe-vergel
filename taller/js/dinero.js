import { h, icono, boton, opciones, campo, campoPesos, fechaBotones, hoja, decir, cargando, vacio, fallo, pesos, hoy, uuid, fechaCorta, mesLargo, mesCorto, moverMes, plural, CANALES } from './base.js';
import { api, catalogo } from './api.js';

// Concepto → categoría: un solo toque elige las dos cosas.
const CONCEPTOS = [
  ['infraestructura', 'Taller', ['Arriendo', 'Mantenimiento']], ['servicios', 'Servicios', ['Luz', 'Plataformas']], ['materiales', 'Materiales', ['Vidrio', 'Insumos', 'Empaques']],
  ['personal', 'Personal', ['Asistente']], ['marketing', 'Mercadeo', ['Pauta', 'Fotografía']], ['otros', 'Otros', ['Otros']]];
const NOMBRE_CAT = Object.fromEntries(CONCEPTOS.map(([k, n]) => [k, n]));
let porAnio = false, anio = null; // Resumen: un mes o el año completo
let mes = null; // el mes que se está mirando se comparte entre Gastos y Resumen
export const olvidarMes = () => { mes = anio = null; porAnio = false; };

function selectorMes(cambia) {
  mes ||= hoy().slice(0, 7);
  const t = h('h2', { 'aria-live': 'polite' }), sig = h('button', { type: 'button', class: 'redondo', 'aria-label': 'Mes siguiente', onclick: () => mover(1) }, icono('adelante'));
  const pinta = () => { t.textContent = mesLargo(mes); sig.disabled = mes >= hoy().slice(0, 7); }, mover = n => { mes = moverMes(mes, n); pinta(); cambia(); };
  pinta(); return h('div', { class: 'mes' }, h('button', { type: 'button', class: 'redondo', 'aria-label': 'Mes anterior', onclick: () => mover(-1) }, icono('atras')), t, sig);
}

function selectorAnio(cambia) {
  const este = hoy().slice(0, 4); anio ||= (mes || este).slice(0, 4);
  const t = h('h2', { 'aria-live': 'polite' }), sig = h('button', { type: 'button', class: 'redondo', 'aria-label': 'Año siguiente', onclick: () => mover(1) }, icono('adelante'));
  const pinta = () => { t.textContent = 'Año ' + anio; sig.disabled = anio >= este; }, mover = n => { anio = String(Number(anio) + n); pinta(); cambia(); };
  pinta(); return h('div', { class: 'mes' }, h('button', { type: 'button', class: 'redondo', 'aria-label': 'Año anterior', onclick: () => mover(-1) }, icono('atras')), t, sig);
}

export function verGastos({ vista, vigente, ir }) {
  const caja = h('div', null, cargando()); let turno = 0;
  async function cargar() {
    const yo = ++turno; caja.replaceChildren(cargando());
    try {
      const { gastos = [] } = await api('gastos', { params: { mes } }); if (yo !== turno || !vigente()) return;
      if (!gastos.length) return caja.replaceChildren(vacio('Sin gastos este mes', 'Anota el arriendo, la luz, el vidrio y lo demás para saber cuánto te queda.'));
      gastos.sort((a, z) => String(z.fecha).localeCompare(String(a.fecha)));
      caja.replaceChildren(h('p', { class: 'cifra' }, h('span', null, plural(gastos.length, 'gasto', 'gastos')), h('strong', null, pesos(gastos.reduce((s, g) => s + g.valor, 0)))),
        h('ul', { class: 'panel gastos' }, gastos.map(g => h('li', { class: 'linea' }, h('div', { class: 'crece' }, h('p', null, g.concepto || NOMBRE_CAT[g.categoria]), h('p', { class: 'suave' }, [NOMBRE_CAT[g.categoria], fechaCorta(g.fecha), g.notas].filter(Boolean).join(' · '))), h('strong', null, pesos(g.valor)),
          h('button', { type: 'button', class: 'redondo', 'aria-label': `Borrar ${g.concepto} de ${pesos(g.valor)}`, onclick: () => borrar(g) }, icono('quitar'))))));
    } catch (e) { if (yo === turno && vigente() && e.codigo !== 'sesion') caja.replaceChildren(fallo(e, cargar)); }
  }
  const borrar = g => hoja('¿Borrar este gasto?', cerrar => [h('p', { class: 'grande' }, pesos(g.valor)), h('p', { class: 'centrado' }, `${g.concepto} · ${fechaCorta(g.fecha)}`),
    boton('Sí, borrar', 'btn-peligro', async () => {
      try { await api('gasto-borrar', { cuerpo: { id: g.id } }); cerrar(); decir('Gasto borrado.'); cargar(); }
      catch (e) { cerrar(); if (e.estado === 404) { decir('Ese gasto ya estaba borrado.'); cargar(); } else if (e.codigo !== 'sesion') decir('No se borró. ' + e.message); }
    }), boton('No, dejarlo', 'btn-2', cerrar)]);
  vista.append(selectorMes(cargar), boton('Agregar gasto', 'btn-1', () => ir('#/gasto-nuevo'), 'vender'), caja); cargar();
  return { titulo: 'Gastos', refrescar: cargar };
}

const gastoVacio = () => ({ idem: uuid(), concepto: '', categoria: '', valor: 0, fecha: hoy(), dia: hoy(), notas: '' });
let g = gastoVacio();
export const olvidarGasto = () => { g = gastoVacio(); };
export function verGastoNuevo({ vista, ir }) {
  const error = h('p', { class: 'error', role: 'alert', hidden: true });
  const grupos = h('fieldset', { class: 'grupo' }, h('legend', null, '¿En qué se fue?'), CONCEPTOS.map(([cat, nombre, cs]) => h('div', { class: 'subgrupo' }, h('p', { id: 'sg-' + cat }, nombre), h('div', { class: 'fichas', role: 'group', 'aria-labelledby': 'sg-' + cat },
    cs.map(c => h('label', { class: 'ficha' }, h('input', { type: 'radio', name: 'concepto', checked: g.concepto === c, onchange: () => { g.concepto = c; g.categoria = cat; error.hidden = true; } }), h('span', null, c)))))));
  vista.append(h('div', { class: 'panel' }, grupos), h('div', { class: 'panel' }, campoPesos('Valor', g.valor, v => { g.valor = v; error.hidden = true; }), fechaBotones(g.fecha, f => { g.fecha = f; }),
    h('details', { class: 'mas', open: !!g.notas }, h('summary', null, 'Agregar una nota'), campo('Nota (opcional)', { maxlength: '200', value: g.notas, oninput: e => { g.notas = e.target.value; } }))), error,
    boton('Guardar gasto', 'btn-1', async () => {
      const m = !g.concepto ? 'Elige en qué se fue.' : !g.valor ? 'Falta el valor.' : '';
      if (m) { error.textContent = m; error.hidden = false; return; }
      const { idem, concepto, categoria, valor, fecha } = g, notas = g.notas.trim();
      try { await api('gasto-nuevo', { cuerpo: { idem, fecha, categoria, concepto, valor, ...(notas ? { notas } : {}) } }); olvidarGasto(); mes = fecha.slice(0, 7); ir('#/gastos', true); decir(`Gasto guardado: ${concepto}, ${pesos(valor)}.`); }
      catch (e) { if (e.codigo !== 'sesion') { error.textContent = e.message; error.hidden = false; } }
    }));
  return { titulo: 'Agregar gasto', atras: '#/gastos' };
}

const numero = v => Number(v && typeof v === 'object' ? v.total ?? v.ventas ?? v.valor : v) || 0;
const barra = (clase, valor, max) => { const r = h('span', { class: 'barra ' + clase }); r.style.width = max > 0 && valor > 0 ? Math.max(1, valor / max * 100) + '%' : '0'; return h('span', { class: 'riel', 'aria-hidden': 'true' }, r); };
function reparto(titulo, datos, nombres) {
  const f = Object.entries(datos || {}).map(([k, v]) => [nombres[k] || (k ? k[0].toUpperCase() + k.slice(1).replace(/[-_]/g, ' ') : 'Sin categoría'), numero(v)]).filter(x => x[1] > 0).sort((a, z) => z[1] - a[1]);
  const max = f.length ? f[0][1] : 0;
  return f.length > 0 && h('section', { class: 'panel' }, h('h3', null, titulo), h('ul', { class: 'reparto' }, f.map(([n, v]) => h('li', null, h('span', null, n), h('strong', null, pesos(v)), barra('b-ventas', v, max)))));
}
function meses(lista) {
  const ms = [...(lista || [])].sort((a, z) => a.mes.localeCompare(z.mes)).filter(m => !porAnio || m.ventas || m.gastos), max = Math.max(0, ...ms.flatMap(m => [m.ventas, m.gastos]));
  if (!max) return null;
  return h('section', { class: 'panel' }, h('h3', null, 'Mes a mes'), h('p', { class: 'leyenda' }, h('span', { class: 'punto b-ventas' }), 'Vendiste', h('span', { class: 'punto b-gastos' }), 'Gastaste'),
    h('ul', { class: 'meses' }, ms.map(m => h('li', { class: !porAnio && m.mes === mes ? 'este' : '' }, h('span', { class: 'mes-n' }, mesCorto(m.mes)), h('div', null,
      h('div', { class: 'par' }, barra('b-ventas', m.ventas, max), h('span', null, h('span', { class: 'bf-sr' }, 'Vendiste '), pesos(m.ventas))), h('div', { class: 'par' }, barra('b-gastos', m.gastos, max), h('span', null, h('span', { class: 'bf-sr' }, 'Gastaste '), pesos(m.gastos))))))));
}
export function verResumen({ vista, vigente }) {
  const caja = h('div', null, cargando()); let turno = 0;
  async function cargar() {
    const yo = ++turno; caja.replaceChildren(cargando());
    try {
      const [r, c] = await Promise.all([api('resumen', { params: porAnio ? { anio } : { mes } }), catalogo().catch(() => ({ categorias: [] }))]); if (yo !== turno || !vigente()) return;
      const cats = Object.fromEntries([...c.categorias.map(x => [x.id, x.nombre]), ['otros', 'Otra cosa']]);
      caja.replaceChildren(...[h('section', { class: 'balance' }, h('p', null, r.queda < 0 ? 'Te faltó' : 'Te quedó'), h('strong', null, pesos(Math.abs(r.queda))), h('dl', null, h('div', null, h('dt', null, 'Vendiste'), h('dd', null, pesos(r.ventas))), h('div', null, h('dt', null, 'Gastaste'), h('dd', null, pesos(r.gastos))))),
        h('p', { class: 'ayuda' }, r.num_pedidos ? `${plural(r.num_pedidos, 'pedido pagado', 'pedidos pagados')} en el ${porAnio ? 'año' : 'mes'}.` : `Todavía no hay ventas pagadas en este ${porAnio ? 'año' : 'mes'}.`, r.por_verificar_valor > 0 && ` Falta confirmar ${pesos(r.por_verificar_valor)}, que no está sumado.`),
        reparto('Por dónde vendiste', r.por_canal, CANALES), reparto('Qué vendiste', r.por_categoria, cats), meses(r.meses)].filter(Boolean));
    } catch (e) { if (yo === turno && vigente() && e.codigo !== 'sesion') caja.replaceChildren(fallo(e, cargar)); }
  }
  const periodo = h('div'), elegir = () => { periodo.replaceChildren(porAnio ? selectorAnio(cargar) : selectorMes(cargar)); cargar(); };
  vista.append(opciones('Ver', [['mes', 'Por mes'], ['anio', 'Año completo']], porAnio ? 'anio' : 'mes', v => { porAnio = v === 'anio'; elegir(); }, 'periodo'), periodo, caja); elegir();
  return { titulo: 'Resumen', refrescar: cargar };
}
