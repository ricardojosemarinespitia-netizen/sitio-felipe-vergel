// De lo que se lee en la foto (palabras con su sitio y códigos de barras) a los datos de la guía.
// Regla: nunca inventar. Lo que no se leyó con claridad queda vacío y lo dudoso sale marcado.
// Sin navegador: se prueba con node.
export const TRANSPORTADORAS_GUIA = ['Servientrega', 'Interrapidísimo', 'Coordinadora', 'Envía', 'TCC', 'Deprisa', '4-72'];
// Cómo se reconoce cada una en el papel y cuántos dígitos suele tener su guía.
const MARCAS = { Servientrega: [/SERVIENTREGA/, 9, 11], Interrapidísimo: [/INTER ?RAP[I1L]D[I1L]S[I1L]MO/, 10, 12], Coordinadora: [/COORDINADORA/, 11, 11], Envía: [/COLVANES|ENV[I1L]A\.CO|^ENV[I1L]A$/, 12, 12], TCC: [/\bTCC\b/, 8, 9], Deprisa: [/DEPRISA/, 9, 12], '4-72': [/\b4 ?- ?72\b|SERVICIOS POSTALES NACIONALES/, 13, 13] };

export const llano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
/** Número postal internacional (RA123456785CO): trae dígito de control. */
export function esPostal(t) {
  const m = /^[A-Z]{2}(\d{8})(\d)[A-Z]{2}$/.exec(t); if (!m) return false;
  const r = 11 - [8, 6, 4, 2, 3, 5, 9, 7].reduce((s, p, i) => s + p * m[1][i], 0) % 11;
  return (r === 10 ? 0 : r === 11 ? 5 : r) === Number(m[2]);
}

// ---- Renglones partidos por columnas ----
function trozos(palabras) {
  const filas = new Map(), res = [];
  for (const p of palabras) if (p.t.trim() && p.y1 > p.y0) (filas.get(p.l) || filas.set(p.l, []).get(p.l)).push(p);
  for (const f of filas.values()) {
    f.sort((a, b) => a.x0 - b.x0);
    const alto = f.map(p => p.y1 - p.y0).sort((a, b) => a - b)[f.length >> 1];
    let t = [];
    const cerrar = () => { if (t.length) res.push({ ps: t, texto: t.map(p => p.t).join(' '), x0: t[0].x0, x1: t.at(-1).x1, y0: Math.min(...t.map(p => p.y0)), y1: Math.max(...t.map(p => p.y1)), alto }); t = []; };
    for (const p of f) { if (t.length && (p.x0 - t.at(-1).x1 > alto * 1.4 || /^[|\[\]]+$/.test(p.t))) cerrar(); if (!/^[|\[\]_]+$/.test(p.t)) t.push(p); }
    cerrar();
  }
  for (const s of res) s.n = llano(s.texto);
  return res.sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
}
const cruzan = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0;
const aLaDerecha = (ss, s) => ss.filter(o => o !== s && o.x0 >= s.x1 && Math.abs((o.y0 + o.y1) / 2 - (s.y0 + s.y1) / 2) < s.alto * .8).sort((a, b) => a.x0 - b.x0)[0];
const debajo = (ss, s, n = 1) => ss.filter(o => o !== s && o.y0 > (s.y0 + s.y1) / 2 && o.y0 - s.y1 < s.alto * (n + 1.2) && (cruzan(o, s) || Math.abs(o.x0 - s.x0) < s.alto * 2)).sort((a, b) => a.y0 - b.y0).slice(0, n);
/** Confianza de la peor palabra de `s` que está dentro de `valor`. */
const confianza = (s, valor) => { const v = llano(valor); return Math.min(100, ...s.ps.filter(p => { const t = llano(p.t).replace(/[^A-Z0-9]/g, ''); return t.length > 1 && v.replace(/[^A-Z0-9 ]/g, '').includes(t); }).map(p => p.c)); };

// ---- Número de guía ----
const R_GUIA = /\b(?:GU[I1L]A|REMESA|TRACKING)\b/;
function numeroEn(t) {
  const postal = /\b[A-Z]{2} ?\d{3} ?\d{3} ?\d{3} ?[A-Z]{2}\b/.exec(t); if (postal) return postal[0].replace(/ /g, '');
  for (const m of t.matchAll(/\d[\d .-]{5,22}\d/g)) {
    if (/^(20\d\d[-. ]\d\d?[-. ]\d\d?|\d\d?[-. ]\d\d?[-. ]20\d\d)/.test(m[0])) continue;
    const d = m[0].replace(/\D/g, ''); if (d.length >= 7 && d.length <= 14) return d;
  }
  return '';
}
function numerosDeTexto(ss) {
  const r = new Map();
  for (const s of ss) {
    const m = R_GUIA.exec(s.n); if (!m) continue;
    const cerca = [[s, s.n.slice(m.index)], ...[aLaDerecha(ss, s), ...debajo(ss, s, 2)].filter(Boolean).map(o => [o, o.n])];
    for (const [o, t] of cerca) {
      if (o !== s && /\b(NIT|TEL|CEL|PBX|CC|FECHA|FACTURA|REF)\b/.test(t)) continue;
      const n = numeroEn(t); if (n) { r.set(n, { n, c: confianza(o, n), caja: o }); break; }
    }
  }
  return [...r.values()];
}
// El QR de Servientrega es un enlace de rastreo con la guía adentro.
const numeroDeEnlace = t => (/^https?:.*[?&](?:id|guia|numero|numeroguia)=(\d{8,13})\b/i.exec(t) || [])[1] || '';
const distintos = (a, b) => a.length !== b.length ? 99 : [...a].filter((x, i) => x !== b[i]).length;
function decidirGuia(ss, codigos, empresa) {
  const [, min, max] = MARCAS[empresa] || [0, 0, 0], cabe = n => empresa ? n.length >= min && n.length <= max || esPostal(n) : esPostal(n);
  const T = numerosDeTexto(ss), limpios = codigos.filter(c => !/^(EAN|UPC|ISBN)/i.test(c.formato)).map(c => numeroDeEnlace(c.texto) || llano(c.texto).replace(/[\s*]/g, ''));
  const B = [...new Set(limpios.filter(b => /^[A-Z]{0,3}\d{7,22}[A-Z]{0,3}$/.test(b)))];
  // 1. El código y lo escrito dicen lo mismo (el código puede traer además el número de la pieza).
  for (const t of T) if (limpios.some(b => b === t.n || (cabe(t.n) && !cabe(b) && b.startsWith(t.n)))) return { guia: t.n, segura: true };
  if (min === max) for (const t of T) for (const b of B) if (b.length > max && t.n.length >= 7 && b.indexOf(t.n) + t.n.length === max) return { guia: b.slice(0, max), segura: true }; // al texto le faltó el comienzo
  // El código trae de más y el número impreso, sin la palabra «guía», es su comienzo.
  const sueltos = ss.flatMap(s => { const n = numeroEn(s.n); return n ? [n] : []; });
  for (const b of B) { const n = sueltos.find(x => cabe(x) && b !== x && b.startsWith(x)); if (n && !cabe(b)) return { guia: n, segura: true }; }
  // 2. Al texto le faltó o le cambió un dígito: el código de barras trae control y manda.
  for (const t of T) { const b = B.find(x => distintos(x, t.n) <= 2 || (cabe(x) && t.n.length >= 7 && x.includes(t.n))); if (b) return { guia: b, segura: true }; }
  // 3. Solo uno de los dos.
  const buenos = B.filter(b => cabe(b) && ![...T.map(t => t.n), ...sueltos].some(n => n !== b && n.includes(b))); // si lo impreso trae más dígitos que el código, no se sabe cuál es
  if (buenos.length === 1 && !T.length) return { guia: buenos[0], segura: true };
  // Servientrega imprime el número solo, sin la palabra «guía», y lo repite: si dos veces se leyó igual, es ese.
  if (!T.length && !B.length && empresa) {
    const solos = ss.filter(s => /^[\d ]+$/.test(s.n)).map(s => [s.n.replace(/ /g, ''), s]).filter(([n]) => cabe(n) && !(empresa !== 'Coordinadora' && /^3\d{9}$/.test(n)));
    const dos = solos.find(([n], i) => solos.some(([m], j) => j !== i && m === n)); if (dos) return { guia: dos[0], segura: true };
    if (solos.length === 1) return { guia: solos[0][0], segura: false, releer: solos[0][1] };
  }
  if (T.length === 1 && !B.length) return { guia: T[0].n, segura: false, releer: cabe(T[0].n) && T[0].c >= 70 ? T[0].caja : null };
  return { guia: (buenos[0] || (T[0] && T[0].n) || B.find(b => b.length <= 14) || ''), segura: false };
}

// ---- Destinatario, dirección, ciudad y fecha ----
const R_DEST = /^(DESTINATARI[OA]|PARA|CONSIGNATARIO|ENTREGAR A|RECIBE)\b ?[:.]?/, R_REM = /^(REMITENTE|DE|ORIGEN|ENVIA|DATOS DEL (REMITENTE|ENVIO))\b ?[:.]?/;
const R_ROTULO = /^(NOMBRE|DIRECCI|TEL|CEL|CIUDAD|DPTO|DEPART|DESTINO|ORIGEN|FECHA|PESO|VALOR|VR|UNID|PIEZAS|KILOS|CC|NIT|C\.C|COD|SERVICIO|DICE|CONTEN|OBSERV|FIRMA|REMITENTE|DESTINATARI|PARA|REF|TOTAL|GU[I1L]A|ENTREGA|ESTANDAR)/;
const R_CALLE = /^(CALLE|CLL?|CARRERA|CRA|KRA?|CR|AV|AVENIDA|DIAGONAL|DG|TRANSVERSAL|TV|TRV|MANZANA|MZ|KM|VEREDA|VIA|URB|CONJUNTO|EDIFICIO|BOCAGRANDE|BARRIO)\b/;
const MENORES = new Set(['de', 'del', 'la', 'las', 'los', 'y']);
const bonito = t => t.toLowerCase().replace(/[\p{L}\d.]+/gu, (x, i) => /^([a-z]\.)+[a-z]?\.?$|^\d+[a-z]$/.test(x) ? x.toUpperCase() : i && MENORES.has(x) ? x : x[0].toUpperCase() + x.slice(1));
const limpiar = t => t.replace(/_/g, ' ').replace(/^[^\p{L}\d]+|[^\p{L}\d.)]+$/gu, '').replace(/\s+/g, ' ');

function valorTras(s, re, ss) { // lo que sigue al rótulo, en el mismo renglón, al lado o debajo
  const m = re.exec(s.n), resto = m ? limpiar(s.texto.slice(m.index + m[0].length)) : '';
  if (resto.replace(/[^\p{L}\d]/gu, '').length > 1) return [resto, s];
  const o = aLaDerecha(ss, s), d = debajo(ss, s)[0];
  for (const x of [o, d]) if (x && !R_ROTULO.test(x.n)) return [limpiar(x.texto), x];
  return ['', s];
}
const claro = ([t, s], min = 55) => t && confianza(s, t) >= min ? t : '';
function destino(ss) {
  const cab = ss.find(s => /^DESTINATARI/.test(s.n)) || ss.find(s => R_DEST.test(s.n)); if (!cab) return {};
  const tope = Math.min(Infinity, ...ss.filter(s => R_REM.test(s.n) && s.x0 > cab.x1 && Math.abs(s.y0 - cab.y0) < cab.alto * 1.5).map(s => s.x0));
  const fin = Math.min(cab.y1 + cab.alto * 14, ...ss.filter(s => /^(REMITENTE|DATOS DEL|OBSERV|DICE CONT)/.test(s.n) && s.y0 > cab.y1 && s.x0 < cab.x1 + cab.alto * 8).map(s => s.y0));
  const zona = ss.filter(s => s !== cab && s.x0 >= cab.x0 - cab.alto * 2.5 && s.x0 < tope && s.y0 > cab.y0 - cab.alto * .5 && (s.y0 + s.y1) / 2 < fin && !(s.y0 < cab.y1 - cab.alto * .5 && s.x0 < cab.x1));
  const con = re => { const s = zona.find(x => re.test(x.n)); return s && claro(valorTras(s, re, zona)); };
  const enLinea = limpiar(cab.texto.slice((R_DEST.exec(cab.n) || [''])[0].length));
  const nombreValido = t => /\p{L}{3}/u.test(t || '') && !/\d/.test(t) && !R_ROTULO.test(llano(t)) && !R_CALLE.test(llano(t)) ? t : '';
  const suelto = zona.find(s => s.y0 > cab.y0 && !R_ROTULO.test(s.n) && s.n.length > 4);
  const nombre = nombreValido(con(/^NOMBRE[^:]*(:|SOCIAL)|^NOMBRE/)) || nombreValido(claro([enLinea, cab])) || nombreValido(suelto && claro([limpiar(suelto.texto), suelto]));
  const calle = con(/^DIRECCI[O0]N ?:?/) || (x => x && claro([limpiar(x.texto), x]))(zona.find(s => R_CALLE.test(s.n) && /\d/.test(s.n)));
  return { nombre, calle: calle && /\d/.test(calle) ? calle : '', ciudad: con(/^(CIUDAD|DESTINO)( DESTINO| DE DESTINO)? ?:?/) };
}
/** Servientrega: «Dir:» va ENCIMA de «Destinatario:» y puede seguir en otro renglón. La del remitente queda debajo. */
function direccionEncima(ss) {
  const cab = ss.find(s => /^DESTINATARI/.test(s.n)); if (!cab) return '';
  const d = ss.filter(s => /^D[I1L]R ?[:.;]/.test(s.n) && s.y0 < cab.y0 && cab.y0 - s.y0 < cab.alto * 9).at(-1); if (!d) return '';
  const sigue = ss.filter(s => s !== d && s.y0 > (d.y0 + d.y1) / 2 && (s.y0 + s.y1) / 2 < cab.y0 && Math.abs(s.x0 - d.x0) < d.alto * 3 && !R_ROTULO.test(s.n) && s.n.length > 2 && confianza(s, s.texto) >= 60);
  const t = [d.texto.replace(/^\S+\s*[:.;]?\s*/, ''), ...sigue.map(s => s.texto)].map(limpiar).join(' ');
  return /\d/.test(t) && confianza(d, t) >= 50 ? t : '';
}
/**
 * Etiqueta de Interrapidísimo: dos bloques iguales (DE y PARA, escritos de lado) con nombre, dirección, CIUDAD / DEPARTAMENTO y COD.POSTAL.
 * El segundo es el del cliente.
 */
function bloquePara(ss) {
  const postal = ss.filter(s => /\bC[O0]D\.? ?P[O0]STAL/.test(s.n)).slice(0, 2); if (postal.length < 2) return {};
  const [de, para] = postal, margen = s => { const p = s.ps.find(x => /^C[O0]D/.test(llano(x.t))); return (p || s.ps[0]).x0; }, x = Math.max(margen(de), margen(para));
  const filas = ss.filter(s => s.y0 > (de.y0 + de.y1) / 2 && (s.y0 + s.y1) / 2 < para.y0 + para.alto * .3 && s !== de && s !== para);
  const renglones = [];
  for (const s of filas) for (const p of s.ps) { // lo escrito de lado en el margen no es del renglón
    if (p.x0 < x - para.alto * .6 || p.c < 20 && !/[\p{L}\d]/u.test(p.t)) continue;
    const r = renglones.find(r => Math.abs(r.y - (p.y0 + p.y1) / 2) < para.alto * .6); if (r) r.ps.push(p); else renglones.push({ y: (p.y0 + p.y1) / 2, ps: [p] });
  }
  const R = renglones.sort((a, b) => a.y - b.y).map(r => { const ps = r.ps.sort((a, b) => a.x0 - b.x0), c = ps.filter(p => /[\p{L}\d]{2}/u.test(p.t)).map(p => p.c); return { t: limpiar(ps.map(p => p.t).join(' ')), c: c.length ? c.reduce((a, b) => a + b, 0) / c.length : 0 }; }).filter(r => r.t);
  const k = R.findIndex((r, i) => i > 0 && /^[\p{L} .]{3,} ?[/|] ?[\p{L} .]{3,}$/u.test(r.t)); if (k < 1) return {};
  const nombre = R[0].t, calle = R.slice(1, k).map(r => r.t).join(' ').replace(/ ?, ?/g, ', ');
  return { nombre: /\d/.test(nombre) || R[0].c < 40 ? '' : nombre, ciudad: R[k].t, calle: /\d/.test(calle) && R.slice(1, k).every(r => r.c >= 45) ? calle : '' };
}
const ciudadLimpia = t => { const c = limpiar(String(t || '').split(/[\\/(|,]| - /)[0]); return /^[\p{L} .'-]{3,40}$/u.test(c) && !R_ROTULO.test(llano(c)) ? c : ''; };
/** El nombre oficial si lo leído es una ciudad de Colombia (con una letra mal leída o pegada al departamento). */
function ciudadOficial(t, lista) {
  const c = llano(t).replace(/[^A-Z ]/g, '').trim(); if (c.length < 3 || !lista.length) return t;
  const L = lista.map(x => [llano(x).replace(/[^A-Z ]/g, ''), x]), junto = /BOGOTA/.test(c) ? 'Bogotá D.C.' : '';
  if (junto) return junto;
  const igual = L.find(([n]) => n === c); if (igual) return igual[1];
  const cerca = L.filter(([n]) => n.length > 5 && cambios(n, c) === 1); if (cerca.length === 1) return cerca[0][1];
  return (L.filter(([n]) => n.length > 3 && c.startsWith(n) && (c[n.length] === ' ' || /COL?$/.test(c))).sort((a, b) => b[0].length - a[0].length)[0] || [])[1] || t;
}
/** «Calle 5 4 38-25»: el lector confunde el # con otra cosa; ninguna dirección se escribe así. */
const conNumeral = t => t.replace(/(\d ?[A-Z]?(?: (?:sur|norte|este|oeste|bis))?) (?:[^\s#\d\p{L}]\S?|4\S?|\S?4|[Il]t|No\.?|N°) ?(\d+ ?[A-Z]? ?- ?\d+)/iu, '$1 # $2').replace(/(\d ?[A-Z]) [A-Z] (\d+ ?[A-Z]? ?- ?\d+)/iu, '$1 # $2').replace(/^(Avenida \p{L}{4,}) (?:[^\s#\d\p{L}]\S?|[41HD]) (\d+ ?[A-Z]? ?- ?\d+)/iu, '$1 # $2');
/** «Ak 94106 - 55» era «Ak 9 # 106 - 55»: ninguna calle tiene cuatro cifras y el # se confunde con un 4. Si no es claro dónde iba, mejor vacía. */
const direccionPosible = t => {
  if (/^\p{L}+\.? \d+ ?[A-Z]? \d+ ?[A-Z]? ?- ?\d/u.test(t)) return ''; // se perdió el #: el número de la calle no es de fiar
  if (Number((/# (\d+) ?-/.exec(t) || [])[1]) > 299) return ''; // «# 518-60» era «# 51B-60»
  const m = /^(\p{L}+\.? )(\d{4,})([A-Z]? ?- ?\d.*)$/u.exec(t); if (!m) return /^\p{L}+\.? \d{4,}/u.test(t) ? '' : t;
  const cortes = [...m[2]].flatMap((x, i, d) => { const a = d.slice(0, i).join(''), b = d.slice(i + 1).join(''); return x === '4' && /^[1-9]\d{0,2}$/.test(a) && /^[1-9]\d{0,2}$/.test(b) ? [[a, b]] : []; });
  return cortes.length === 1 ? `${m[1]}${cortes[0][0]} # ${cortes[0][1]}${m[3]}` : '';
};
const MESES = 'ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC'.split(' ');
function fechaDe(t, hoy) {
  let m = /\b(\d\d?)[-/. ](\d\d?)[-/. ](20\d\d)\b/.exec(t), a, b, c; // primero día/mes/año: en «23/12/2026 18-22» lo de atrás es la hora
  if (m) [, c, b, a] = m;
  else if ((m = /\b(20\d\d)[-/. ](\d\d?)[-/. ](\d\d?)\b/.exec(t))) [, a, b, c] = m;
  else if ((m = /\b(\d\d?)[-/. ]([A-Z]{3})[A-Z]*[-/. ](20\d\d)\b/.exec(t)) && MESES.includes(m[2])) { c = m[1]; b = MESES.indexOf(m[2]) + 1; a = m[3]; }
  if (!a) return '';
  const f = `${a}-${String(b).padStart(2, '0')}-${String(c).padStart(2, '0')}`, d = new Date(f + 'T12:00:00Z');
  if (isNaN(d) || d.toISOString().slice(0, 10) !== f) return '';
  const dias = (new Date(hoy + 'T12:00:00Z') - d) / 864e5;
  return dias >= -1 && dias <= 90 ? f : ''; // una guía recién hecha: lo demás es otra fecha o un número mal leído
}
function fechaGuia(ss, hoy) {
  for (const s of ss) {
    const m = /\bFECHA\b(?!.{0,4}(PROG|ENTREGA|VENC|ESTIM))/.exec(s.n); if (!m) continue;
    const f = [s.n.slice(m.index), ...[aLaDerecha(ss, s), debajo(ss, s)[0]].filter(Boolean).map(o => o.n)].map(t => fechaDe(t, hoy)).find(Boolean); if (f) return f;
  }
  // Sin rótulo legible: solo si en toda la guía hay una única fecha y no es la de entrega.
  const otras = new Set(ss.filter(s => !/PROG|ENTREGA|VENC|ESTIM/.test(s.n)).map(s => fechaDe(s.n, hoy)).filter(Boolean));
  return otras.size === 1 ? [...otras][0] : '';
}

/**
 * palabras: [{t, c:0-100, x0,y0,x1,y1, l:renglón}] con la guía derecha. codigos: [{texto, formato}].
 * segura=false: hay que pedirle a Felipe que compare el número. releer: renglón que conviene leer otra vez.
 */
export function interpretar({ palabras, codigos, hoy, ciudades = [] }) {
  const ss = trozos(palabras), todo = ss.map(s => s.n), dice = re => todo.some(t => re.test(t));
  const vistas = Object.keys(MARCAS).filter(k => dice(MARCAS[k][0]));
  if (codigos.some(c => /^https?:\/\/[^/]*servientrega/i.test(c.texto)) && !vistas.length) vistas.push('Servientrega');
  // La etiqueta de Interrapidísimo casi no trae su nombre: se conoce por el número (12 cifras, empieza por 7) y sus casillas.
  const casillas = [/\bCAS[I1L]?L?L?A\b|\bCASI?L/, /\bPUERTA\b/, /C[O0]D\.? ?VTA/, /\bBOLSA\b/, /VALOR ?A ?COBRAR/, /\bNODO\b/].filter(dice).length;
  if (!vistas.length && casillas >= 2 && [...codigos.map(c => c.texto), ...todo].some(t => /(^|\D)7\d{11}(\D|$)/.test(t))) vistas.push('Interrapidísimo');
  const postal = codigos.some(c => esPostal(llano(c.texto)));
  const empresa = vistas.length === 1 ? vistas[0] : !vistas.length && postal ? '4-72' : '';
  const g = decidirGuia(ss, codigos, empresa), d = destino(ss);
  if (!d.calle) d.calle = direccionEncima(ss);
  if (empresa === 'Interrapidísimo') { const b = bloquePara(ss); for (const k of ['nombre', 'calle', 'ciudad']) d[k] ||= b[k]; }
  const senas = [/\bGU[I1L]A\b|\bREMESA\b/, /REMITENTE/, /DESTINATARI/, /\bPESO\b|\bKILOS\b/, /VALOR DECL|VR DECL|DICE CONTENER/, /ORIGEN|DESTINO/].filter(dice).length;
  const parece = senas >= 2 || (vistas.length > 0 && !!g.guia) || postal;
  let ciudad = ciudadLimpia(d.ciudad);
  if (!ciudad) { const s = ss.find(x => /^(CIUDAD )?(DE )?DESTINO\b/.test(x.n)); if (s) ciudad = ciudadLimpia(claro(valorTras(s, /^(CIUDAD )?(DE )?DESTINO ?:?/, ss))); }
  if (!ciudad && empresa === 'Interrapidísimo') { // imprime CIUDAD\\DEPTO\\COL en grande
    const s = ss.find(x => /^[A-Z. \\/|]{7,}COL?$/.test(limpiar(x.n))), c = s && ciudadOficial(limpiar(s.texto).split(/[\\/|]/)[0], ciudades); if (c && ciudades.includes(c)) ciudad = c;
  }
  return { parece, empresa: parece ? empresa : '', guia: parece ? g.guia : '', segura: parece && g.segura, releer: (parece && g.releer) || null,
    destinatario: parece && d.nombre ? bonito(d.nombre) : '', direccion: parece && d.calle ? direccionPosible(conNumeral(bonito(d.calle.replace(/^(CL|CR|KR|AK|AC|DG|TV|CRA|CLL|KRA)(\d)/i, '$1 $2').replace(/\b(AP|APTO|TO|TR|INT|CASA|LC|OF)(\d)/gi, '$1 $2')))) : '', ciudad: parece && ciudad ? bonito(ciudadOficial(ciudad, ciudades)) : '', fecha: parece ? fechaGuia(ss, hoy) : '' };
}

// ---- ¿Es la guía de este pedido? ----
function cambios(a, b) { // letras de diferencia, para perdonar un error de lectura
  let f = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1])); f = g; }
  return f[b.length];
}
/** true si dos nombres pueden ser de la misma persona: dos palabras en común, o la única que hay. */
export function parecido(a, b) {
  const partes = t => [...new Set(llano(t).replace(/[^A-Z0-9 ]/g, ' ').split(' ').filter(x => x.length > 1 && !MENORES.has(x.toLowerCase())))], A = partes(a), B = partes(b);
  if (!A.length || !B.length) return false;
  const iguales = A.filter(x => B.some(y => x === y || (x.length > 3 && !/\d/.test(x + y) && cambios(x, y) <= (x.length > 6 ? 2 : 1)))).length;
  return iguales >= Math.min(2, A.length, B.length);
}
