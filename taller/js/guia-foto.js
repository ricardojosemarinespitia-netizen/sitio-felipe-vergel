// Lee la foto de la guía en el propio celular: código de barras (zxing) y texto en español (tesseract).
// La foto no sale de aquí. Los programas pesados están en /taller/lector/ y solo se piden al analizar.
import { interpretar } from './guia-texto.js';

const L = '/taller/lector/';
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pincel = c => c.getContext('2d', { willReadFrequently: true });
const soltar = (...cs) => cs.forEach(c => { if (c) c.width = c.height = 0; }); // el iPhone tiene poca memoria para lienzos

// ---- Programas ----
const guiones = new Map();
function guion(archivo) { // <script> y no import(): si falla por falta de red se puede volver a pedir
  if (!guiones.has(archivo)) guiones.set(archivo, new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = L + archivo; s.onload = ok;
    s.onerror = () => { s.remove(); guiones.delete(archivo); no(new Error('lector')); };
    document.head.append(s);
  }));
  return guiones.get(archivo);
}
let barrasP, textoP, obrero, avance = () => {};
const barras = () => barrasP ||= guion('zxing.js').then(() => window.ZXingWASM.prepareZXingModule({ overrides: { locateFile: f => L + f }, fireImmediately: true })).catch(e => { barrasP = null; throw e; });
const texto = () => textoP ||= (async () => {
  await guion('tesseract.min.js');
  // Se piden antes por aparte: si no hay internet se sabe aquí y no se queda esperando para siempre.
  await Promise.all(['worker.min.js', 'tesseract-core-simd-lstm.js', 'tesseract-core-simd-lstm.wasm', 'spa.traineddata.gz'].map(async f => { const r = await fetch(L + f); if (!r.ok) throw new Error('lector'); await r.arrayBuffer(); }));
  let caido; const cae = new Promise((_, no) => { caido = no; });
  const w = await Promise.race([window.Tesseract.createWorker('spa', 1, { workerPath: L + 'worker.min.js', corePath: L + 'tesseract-core-simd-lstm.js', langPath: L.slice(0, -1), workerBlobURL: false, cacheMethod: 'none', logger: m => { if (m.status === 'recognizing text') avance(m.progress); }, errorHandler: e => caido(new Error(String(e))) }),
    cae, new Promise((_, no) => setTimeout(() => no(new Error('lector')), 60000))]);
  obrero = w; return w;
})().catch(e => { textoP = null; throw e; });
/** Empieza a traer los programas mientras se toma la foto. */
export const preparar = () => { barras().catch(() => {}); texto().catch(() => {}); };
/** Libera la memoria al cerrar la hoja. */
export function descansar() { const p = textoP; textoP = null; if (p) p.then(w => w.terminate(), () => {}); obrero = null; }

// ---- Foto ----
/** Abre el archivo ya derecho (el navegador aplica el giro que anota la cámara). */
export async function abrirFoto(archivo) {
  const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('foto')); r.readAsDataURL(archivo); });
  const i = new Image();
  await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error('foto')); i.src = url; });
  if (!i.naturalWidth || Math.min(i.naturalWidth, i.naturalHeight) < 200) throw new Error('foto');
  const k = Math.min(1, 3200 / Math.max(i.naturalWidth, i.naturalHeight)), c = lienzo(i.naturalWidth * k, i.naturalHeight * k);
  pincel(c).drawImage(i, 0, 0, c.width, c.height); i.src = '';
  return c;
}
/** Gira `grados` en el sentido del reloj sin recortar, con el lado mayor de la foto en `lado`. */
function girar(c, grados, lado) {
  const k = Math.min(1, lado / Math.max(c.width, c.height)), a = grados * Math.PI / 180, w = c.width * k, h = c.height * k;
  const r = lienzo(Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))), x = pincel(r);
  x.fillStyle = '#777'; x.fillRect(0, 0, r.width, r.height); x.imageSmoothingQuality = 'high';
  x.translate(r.width / 2, r.height / 2); x.rotate(a); x.drawImage(c, -w / 2, -h / 2, w, h); return r;
}
/** JPEG para el correo: derecho, legible y liviano. Devuelve la dirección data:. */
export function paraCorreo(c, grados = 0) {
  let lado = 1800, r, url;
  for (const [l, q] of [[1800, .82], [1800, .7], [1500, .7], [1200, .65]]) {
    if (!r || l !== lado) { soltar(r); r = girar(c, Math.round(grados / 90) * 90, l); lado = l; }
    url = r.toDataURL('image/jpeg', q); if (url.length < 1.3e6) break;
  }
  soltar(r); return url;
}
/** Luz (0 a 255) y nitidez de la foto, para dar un consejo. */
function calidad(c) {
  const p = girar(c, 0, 1000), { data: d, width: w, height: h } = pincel(p).getImageData(0, 0, p.width, p.height), g = new Float32Array(w * h), cuenta = new Uint32Array(256);
  for (let i = 0; i < g.length; i++) { g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; cuenta[g[i] | 0]++; }
  let n = 0, luz = 255; while (luz > 0 && (n += cuenta[luz]) < g.length * .05) luz--;
  // el borde más fuerte de cada cuadro: en una foto movida o fuera de foco ninguno es fuerte
  const fuertes = [];
  for (let y = 1; y + 40 < h; y += 40) for (let x = 1; x + 40 < w; x += 40) {
    let m = 0; for (let j = y; j < y + 40; j += 2) for (let i = x; i < x + 39; i += 2) { const k = j * w + i, v = Math.max(Math.abs(g[k] - g[k + 1]), Math.abs(g[k] - g[k + w])); if (v > m) m = v; }
    fuertes.push(m);
  }
  soltar(p); fuertes.sort((a, b) => b - a);
  return { luz, nitidez: (fuertes[Math.floor(fuertes.length * .08)] || 0) / Math.max(30, luz) };
}
/** Quita sombras y manchas de luz: cada punto se compara con el papel que tiene alrededor. */
function emparejar(c) {
  const x = pincel(c), im = x.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height, T = 32, cw = Math.ceil(w / T) + 1, ch = Math.ceil(h / T) + 1;
  const g = new Uint8Array(w * h); for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  const papel = new Float32Array(cw * ch), hist = new Uint16Array(256);
  for (let b = 0; b < ch; b++) for (let a = 0; a < cw; a++) {
    hist.fill(0); let n = 0;
    for (let y = Math.max(0, b * T - T); y < Math.min(h, b * T + T); y += 3) for (let i = Math.max(0, a * T - T); i < Math.min(w, a * T + T); i += 3) { hist[g[y * w + i]]++; n++; }
    let v = 255, s = 0; while (v > 0 && (s += hist[v]) < n * .2) v--; papel[b * cw + a] = Math.max(v, 12);
  }
  for (let y = 0; y < h; y++) {
    const fy = y / T, b = fy | 0, ry = fy - b;
    for (let i = 0; i < w; i++) {
      const fx = i / T, a = fx | 0, rx = fx - a, o = b * cw + a;
      const p = (papel[o] * (1 - rx) + papel[o + 1] * rx) * (1 - ry) + (papel[Math.min(o + cw, papel.length - 1)] * (1 - rx) + papel[Math.min(o + cw + 1, papel.length - 1)] * rx) * ry, k = (y * w + i) * 4;
      d[k] = d[k + 1] = d[k + 2] = Math.min(255, g[y * w + i] / p * 245);
    }
  }
  x.putImageData(im, 0, 0); return c;
}

// ---- Lectura ----
const FORMATOS = ['Code128', 'Code39', 'Code93', 'ITF', 'Codabar', 'EAN13', 'EAN8', 'UPCA', 'QRCode', 'PDF417', 'DataMatrix'];
async function leerCodigos(c) {
  await barras();
  const lee = async x => (await window.ZXingWASM.readBarcodes(pincel(x).getImageData(0, 0, x.width, x.height), { formats: FORMATOS, tryHarder: true, tryInvert: false, maxNumberOfSymbols: 8 })).filter(r => r.isValid && r.text);
  let r = await lee(c);
  if (!r.some(x => !/^(EAN|UPC)/.test(x.format))) { const e = emparejar(girar(c, 0, 2200)); r = r.concat(await lee(e)); soltar(e); }
  return r.map(x => ({ texto: x.text, formato: x.format, angulo: /QR|Matrix/.test(x.format) ? null : Math.round(Math.atan2(x.position.topRight.y - x.position.topLeft.y, x.position.topRight.x - x.position.topLeft.x) * 2 / Math.PI) * 90, largo: Math.hypot(x.position.topRight.y - x.position.topLeft.y, x.position.topRight.x - x.position.topLeft.x) }));
}
async function leerTexto(c, opciones) {
  const w = await texto(), { data } = await w.recognize(c, opciones || {}, { blocks: true, text: false }), ps = [];
  let l = 0;
  for (const b of data.blocks || []) for (const p of b.paragraphs) for (const f of p.lines) { l++; for (const x of f.words) ps.push({ t: x.text, c: x.confidence, x0: x.bbox.x0, y0: x.bbox.y0, x1: x.bbox.x1, y1: x.bbox.y1, l }); }
  return ps;
}
const claras = ps => ps.filter(p => p.c > 70 && /[\p{L}\d]{3}/u.test(p.t)).length;

/** Dónde está el papel en la foto (lo claro y grande), para no leer la mesa y ver la letra más grande. null si no es claro. */
function papel(c) {
  const p = girar(c, 0, 240), w = p.width, h = p.height, d = pincel(p).getImageData(0, 0, w, h).data, g = new Uint8Array(w * h), H = new Uint32Array(256); soltar(p);
  for (let i = 0; i < g.length; i++) H[g[i] = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])]++; // el papel es claro y sin color
  let tot = 0, sb = 0, nb = 0, max = -1, corte = 128; for (let i = 0; i < 256; i++) tot += i * H[i];
  for (let i = 0; i < 256; i++) { nb += H[i]; sb += i * H[i]; const nf = g.length - nb; if (!nb || !nf) continue; const v = nb * nf * (sb / nb - (tot - sb) / nf) ** 2; if (v > max) { max = v; corte = i; } }
  const visto = new Uint8Array(g.length); let mejor = null;
  for (let s = 0; s < g.length; s++) {
    if (visto[s] || g[s] <= corte) continue;
    const pila = [s]; visto[s] = 1; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    while (pila.length) { const i = pila.pop(), x = i % w, y = (i / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const j of [x && i - 1, x < w - 1 && i + 1, y && i - w, y < h - 1 && i + w]) if (j && !visto[j] && g[j] > corte) { visto[j] = 1; pila.push(j); } }
    if (!mejor || n > mejor.n) mejor = { n, x0, x1: x1 + 1, y0, y1: y1 + 1 };
  }
  const area = mejor && (mejor.x1 - mejor.x0) * (mejor.y1 - mejor.y0);
  if (!area || area < g.length * .05 || area > g.length * .9 || mejor.n < area * .5) return null;
  const k = c.width / w; return { x: Math.max(0, mejor.x0 - 2) * k, y: Math.max(0, mejor.y0 - 2) * k, w: Math.min(w, mejor.x1 - mejor.x0 + 4) * k, h: Math.min(h, mejor.y1 - mejor.y0 + 4) * k };
}
function recortar(c, r, lado, max = 1.8) {
  const k = Math.min(max, lado / Math.max(r.w, r.h)), x = lienzo(r.w * k, r.h * k), p = pincel(x);
  p.fillStyle = '#777'; p.fillRect(0, 0, x.width, x.height); p.imageSmoothingQuality = 'high'; p.drawImage(c, r.x, r.y, r.w, r.h, 0, 0, x.width, x.height); return x;
}
/** Grados que le faltan a la hoja para quedar derecha (de -15 a 15): con los renglones a nivel, las filas quedan muy claras o muy oscuras. */
function torcida(c) {
  const p = girar(c, 0, 900), w = p.width, h = p.height, d = pincel(emparejar(p)).getImageData(0, 0, w, h).data, xs = [], ys = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (d[i] < 150 && d[i + w * 4] >= 150) { xs.push(x - w / 2); ys.push(y - h / 2); } } // bordes de abajo de cada letra
  soltar(p);
  const nota = g => { const s = Math.sin(g * Math.PI / 180), k = Math.cos(g * Math.PI / 180), F = new Float32Array(w + h + 2 | 0), o = (w + h) / 2; for (let i = 0; i < xs.length; i++) F[(xs[i] * s + ys[i] * k + o) | 0]++; let v = 0; for (const f of F) v += f * f; return v; };
  let m = 0, v = 0; for (let g = -15; g <= 15; g++) { const n = nota(g); if (n > v) { v = n; m = g; } }
  for (const paso of [.5, .25]) for (const g of [m - paso, m + paso]) { const n = nota(g); if (n > v) { v = n; m = g; } }
  return m;
}
const CAMPOS = ['empresa', 'guia', 'destinatario', 'ciudad', 'direccion', 'fecha'], llenos = g => CAMPOS.filter(k => g[k]).length + (g.segura ? 2 : 0);

/**
 * Lee la guía de un lienzo de abrirFoto(). alAvanzar(0..1).
 * Devuelve lo de interpretar() más {giro, luz, nitidez, consejo}.
 */
export async function leerGuia(c, { hoy, alAvanzar = () => {} }) {
  alAvanzar(.03);
  const [codigos] = await Promise.all([leerCodigos(c), guion('../../colombia.js').catch(() => {})]), cal = calidad(c);
  const ciudades = typeof COLOMBIA === 'object' ? [...new Set(Object.values(COLOMBIA).flat())] : []; // la misma lista del sitio
  const linea = codigos.filter(x => x.angulo != null).sort((a, b) => b.largo - a.largo)[0];
  const consejo = cal.luz < 50 ? 'Está muy oscura. Acércate a una ventana o prende la luz.' : cal.nitidez < .2 ? 'Salió borrosa. Apoya la guía en la mesa, toca la pantalla para enfocar y no muevas el celular.' : '';
  // Con una foto casi negra o del todo borrosa no vale la pena esperar la lectura.
  if (cal.luz < 30 || (cal.nitidez < .12 && !codigos.length)) return { ...interpretar({ palabras: [], codigos: [], hoy }), ...cal, consejo, giro: 0, codigos: codigos.length };
  await texto(); alAvanzar(.15); const empezo = performance.now(), hayTiempo = () => performance.now() - empezo < 25000;
  let hecho = .15, mejor = null, giro = linea ? -linea.angulo : 0; const inicio = giro;
  const leer = async (x, peso) => { const desde = hecho; avance = v => alAvanzar(Math.min(.95, desde + v * peso)); const p = await leerTexto(x); avance = () => {}; hecho = Math.min(.95, desde + peso); return p; };
  /** Lee la foto girada: solo el papel, o toda si `entera`. */
  const probar = async (grados, lado, peso, entera, aumento = 3) => {
    let g = girar(c, grados, 3200), r = papel(g); const hoja = r ? recortar(g, r, 1200) : g, dif = torcida(hoja); if (hoja !== g) soltar(hoja);
    if (Math.abs(dif) >= .5) { soltar(g); grados += dif; g = girar(c, grados, 3200); r = papel(g); }
    if (entera) r = null;
    // Un pantallazo o un recorte pequeño se agranda: con letra de 9 puntos no se distingue casi nada.
    const chica = Math.max(c.width, c.height) < 1300 ? aumento : 0;
    const x = r ? recortar(g, r, lado, chica || 1.8) : chica ? recortar(g, { x: 0, y: 0, w: g.width, h: g.height }, lado, chica) : girar(g, 0, lado); soltar(g); emparejar(x);
    return { x, recorte: !!r, giro: grados, palabras: await leer(x, peso) };
  };
  const evaluar = async t => {
    const g = interpretar({ palabras: t.palabras, codigos, hoy, ciudades });
    // Sin código de barras el número solo vale si dos lecturas distintas coinciden.
    if (g.releer) {
      const s = g.releer, m = Math.round(s.alto * .6), z = recortar(t.x, { x: s.x0 - m, y: s.y0 - m, w: s.x1 - s.x0 + 2 * m, h: s.y1 - s.y0 + 2 * m }, 1e5);
      g.segura = (await leerTexto(z)).map(p => p.t).join('').replace(/\D/g, '').endsWith(g.guia); soltar(z);
    }
    soltar(t.x); delete g.releer; const n = claras(t.palabras);
    // Dos lecturas de la misma guía se completan entre sí.
    if (mejor && g.guia && g.guia === mejor.guia) for (const [a, z] of [[g, mejor], [mejor, g]]) for (const k of ['destinatario', 'ciudad', 'direccion', 'fecha']) if (!a[k]) a[k] = z[k];
    if (!mejor || llenos(g) > llenos(mejor) || (llenos(g) === llenos(mejor) && n > mejor.n)) mejor = { ...g, giro: t.giro, n, recorte: t.recorte };
  };
  // ¿Hacia dónde está el texto? El código de barras da la inclinación; falta saber si está de cabeza.
  let t = await probar(giro, 2200, .4);
  if (claras(t.palabras) < 10) {
    let n = claras(t.palabras), g = inicio;
    for (const s of [180, 90, 270]) { const v = await probar(inicio + s, 1300, .1); soltar(v.x); const m = claras(v.palabras); if (m > Math.max(4, n)) { n = m; g = inicio + s; } if (n > 20) break; }
    if (g !== inicio) { soltar(t.x); giro = g; t = await probar(giro, 2200, .25); }
  }
  const recorte = t.recorte; await evaluar(t);
  if (mejor.parece && recorte && llenos(mejor) < 8 && hayTiempo()) await evaluar(await probar(giro, 2000, .2, true)); // el recorte pudo dejar algo por fuera
  if (mejor.parece && mejor.empresa && llenos(mejor) < 8 && hayTiempo()) await evaluar(await probar(giro, recorte ? 2900 : 2600, .2, false, 2.3)); // a otro tamaño se leen otras cosas
  alAvanzar(1);
  const { n, ...g } = mejor;
  return { ...g, ...cal, consejo, codigos: codigos.length, palabrasClaras: n };
}
