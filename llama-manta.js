/* Llama viva del hero Candelabro Manta (felipevergel.com).
   Cada llama se calcula pixel a pixel en una rejilla pequena (forma de lagrima, base azulada,
   nucleo blanco-amarillo, punta naranja) y se compone con halo, luz sobre la cera y brasa de la
   mecha en un canvas por vela, compuesto sobre la foto en modo normal (la llama tapa las letras de atras, como la foto).
   Movimiento: ruido de varias octavas (vaivén lento + temblor + respiracion), lengueteo que sube
   por la punta y rafagas ocasionales; cada vela con su propia semilla (no van sincronizadas).
   Estado estatico (sin JS, reduced-motion o antes de arrancar): la foto con su llama real.
   Al arrancar: .hm-viva cruza en 0,6 s la llama fotografica con la animada.
   Pausa fuera de pantalla (IntersectionObserver) y con la pestana oculta. Un solo rAF. */
(function () {
  'use strict';
  var sec = document.getElementById('heroManta');
  if (!sec || !window.requestAnimationFrame || !window.matchMedia) return;
  var esc = sec.querySelector('.hm-escena');
  var frente = esc && esc.querySelector('.hc-capa-frente');
  if (!esc) return;
  var prueba = document.createElement('canvas');
  if (!prueba.getContext || !prueba.getContext('2d')) return;

  var mqV = matchMedia('(max-aspect-ratio: 23/20)');
  var mqR = matchMedia('(prefers-reduced-motion: reduce)');

  /* Medidas en px de cada foto. x,y = punta de la mecha (donde nace la llama); w,h = ancho y alto
     de la llama; cr = radio de la vela (para la luz sobre la cera); s = semilla. */
  var ESC = {
    h: { W: 1536, H: 1024, ll: [
      { x: 526, y: 256, w: 13.5, h: 34.5, cr: 58, s: 11.3, pf: 0.32 },
      { x: 1046, y: 243, w: 13.5, h: 38.5, cr: 56, s: 47.9, pf: 0.32 } ] },
    v: { W: 1080, H: 1919, ll: [
      { x: 326, y: 509, w: 30, h: 101, cr: 104, s: 23.7 },
      { x: 751, y: 730, w: 31, h: 93, cr: 112, s: 71.1 } ] }
  };
  // pf = cuanto se apaga la punta (la foto de escritorio esta mas expuesta: punta mas llena)
  // caja del canvas alrededor de la mecha, en alturas de llama
  var BX = 2.9, BY_ARRIBA = 1.95, BY_ABAJO = 0.75;
  // region de la rejilla de la llama (en alturas de llama)
  var RG_ARRIBA = 1.32, RG_ABAJO = 0.14;

  /* ---------- ruido 1D (gradiente) ---------- */
  function hash(i) {
    i = (i << 13) ^ i;
    return 1 - ((i * (i * i * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824;
  }
  function ruido(x) {
    var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    var a = hash(i) * f, b = hash(i + 1) * (f - 1);
    return (a + (b - a) * u) * 2;
  }
  function fbm(x) { return ruido(x) * 0.57 + ruido(x * 2.03 + 17.1) * 0.29 + ruido(x * 4.11 + 41.7) * 0.14; }
  function ss(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  /* ---------- tablas ---------- */
  // color segun intensidad (cuerpo de cuerpo negro aproximado y saturado como en la foto)
  // (se compone en modo normal: el borde es naranja claro con poca opacidad, nunca oscurece la foto)
  var PARADAS = [[0, 255, 112, 22], [0.2, 255, 138, 38], [0.4, 255, 180, 80],
    [0.6, 255, 222, 156], [0.8, 255, 243, 212], [1, 255, 252, 244]];
  var RAMPA = new Uint8Array(256 * 3);
  (function () {
    for (var i = 0; i < 256; i++) {
      var t = i / 255, k = 0;
      while (k < PARADAS.length - 2 && t > PARADAS[k + 1][0]) k++;
      var a = PARADAS[k], b = PARADAS[k + 1], u = (t - a[0]) / (b[0] - a[0]);
      for (var c = 0; c < 3; c++) RAMPA[i * 3 + c] = Math.round(a[c + 1] + (b[c + 1] - a[c + 1]) * u);
    }
  })();
  // perfil de ancho (lagrima: base redonda, maximo ~30 % de la altura, punta afilada)
  var NPERF = 256, PERF = new Float32Array(NPERF);
  (function () {
    var mx = 0, i, t;
    for (i = 0; i < NPERF; i++) { t = i / (NPERF - 1); PERF[i] = Math.pow(t, 0.36) * Math.pow(1 - t, 0.9); if (PERF[i] > mx) mx = PERF[i]; }
    for (i = 0; i < NPERF; i++) PERF[i] /= mx;
  })();
  function perfil(v) { // v: 0 = mecha, 1 = punta
    var t = (v + 0.11) / 1.13;
    if (t <= 0 || t >= 1) return 0;
    return PERF[(t * (NPERF - 1)) | 0];
  }
  // borde suave de la llama segun distancia normalizada al eje (d = 1 en el borde)
  var NBOR = 512, NUCLEO = new Float32Array(NBOR), ANILLO = new Float32Array(NBOR);
  function tablaBorde(k) {
    var BORDE = new Float32Array(NBOR);
    for (var i = 0; i < NBOR; i++) {
      var d = i / NBOR * 2.2;
      BORDE[i] = (1 / (1 + Math.exp((d - 0.93) / k))) * (1 - 0.22 * d * d / 1.6);
      NUCLEO[i] = Math.exp(-d * d * 4.5);
      ANILLO[i] = Math.exp(-(d - 0.8) * (d - 0.8) * 9);
      if (BORDE[i] < 0) BORDE[i] = 0;
    }
    return BORDE;
  }

  /* ---------- sprites de luz (se dibujan una vez) ---------- */
  function sprite(paradas) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (var i = 0; i < paradas.length; i++) g.addColorStop(paradas[i][0], paradas[i][1]);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return c;
  }
  var SP_HALO = sprite([[0, 'rgba(255,168,78,.34)'], [0.22, 'rgba(255,150,60,.2)'], [0.5, 'rgba(255,128,40,.075)'], [0.78, 'rgba(255,110,30,.02)'], [1, 'rgba(255,100,20,0)']]);
  var SP_CERCA = sprite([[0, 'rgba(255,214,150,.5)'], [0.35, 'rgba(255,180,90,.22)'], [0.7, 'rgba(255,150,60,.06)'], [1, 'rgba(255,140,50,0)']]);
  var SP_CERA = sprite([[0, 'rgba(255,196,120,.55)'], [0.45, 'rgba(255,170,90,.26)'], [1, 'rgba(255,150,70,0)']]);
  var SP_BRASA = sprite([[0, 'rgba(255,190,90,1)'], [0.3, 'rgba(255,110,25,.75)'], [1, 'rgba(200,50,0,0)']]);

  /* ---------- una llama ---------- */
  function Llama(cfg) {
    this.cfg = cfg;
    this.cv = document.createElement('canvas');
    this.cv.className = 'hm-llama';
    this.cv.setAttribute('aria-hidden', 'true');
    this.ctx = this.cv.getContext('2d');
    this.off = document.createElement('canvas');
    this.octx = this.off.getContext('2d');
    this.s = cfg.s;
    this.rafaga = { ini: 4 + (cfg.s % 5), dur: 1, dir: 1, fuerza: 1 };
  }
  Llama.prototype.colocar = function (W, H, escalaCss, dpr) {
    var c = this.cfg, bw = c.h * BX, bh = c.h * (BY_ARRIBA + BY_ABAJO);
    var st = this.cv.style;
    st.left = ((c.x - bw / 2) / W * 100) + '%';
    st.top = ((c.y - c.h * BY_ARRIBA) / H * 100) + '%';
    st.width = (bw / W * 100) + '%';
    st.height = (bh / H * 100) + '%';
    // resolucion del canvas: tamano en pantalla x dpr (acotado)
    var k = escalaCss * dpr;
    this.k = k;
    this.cv.width = Math.max(8, Math.round(bw * k));
    this.cv.height = Math.max(8, Math.round(bh * k));
    // rejilla de la llama: ~1 celda por pixel de pantalla, acotada
    var rw = Math.max(c.w * 3.4, c.h * 0.95), rh = c.h * (RG_ARRIBA + RG_ABAJO);
    var gh = Math.round(Math.min(88, Math.max(40, rh * k * 0.85)));   // la llama es suave: la rejilla no necesita mas
    var gw = Math.round(gh * rw / rh);
    this.rw = rw; this.rh = rh; this.gw = gw; this.gh = gh;
    this.off.width = gw; this.off.height = gh;
    this.img = this.octx.createImageData(gw, gh);
    this.buf = new Uint32Array(this.img.data.buffer);
    // suavidad del borde: el desenfoque de la foto es ~1,5 px; en celdas se ve igual en cualquier tamano
    this.borde = tablaBorde(Math.min(0.2, Math.max(0.1, 1.4 / (c.w * 0.5))));
  };
  Llama.prototype.estado = function (t) {
    var s = this.s, r = this.rafaga, e = 0;
    if (t > r.ini + r.dur) { // programa la proxima rafaga
      r.ini = t + 3.5 + 6.5 * (0.5 + 0.5 * ruido(t * 0.37 + s));
      r.dur = 0.9 + 0.8 * (0.5 + 0.5 * ruido(t * 0.71 + s * 2));
      r.dir = ruido(t * 1.3 + s) > 0 ? 1 : -1;
      r.fuerza = 0.6 + 0.4 * Math.abs(ruido(t * 2.1 + s * 3));
    }
    if (t > r.ini) { var p = (t - r.ini) / r.dur; e = Math.sin(Math.PI * p); e = e * e * r.fuerza; }
    var temblor = ruido(t * 9.7 + s * 5) * 0.6 + ruido(t * 15.3 + s * 7) * 0.4;
    return {
      e: e,
      // inclinacion de la punta (fraccion de la altura)
      lean: 0.058 * fbm(t * 0.3 + s) + 0.016 * ruido(t * 1.9 + s * 3) + e * r.dir * (0.11 + 0.05 * ruido(t * 6 + s)),
      // respiracion de altura
      hs: 1 + 0.07 * fbm(t * 0.65 + s * 1.7) + 0.022 * temblor + e * (0.12 * Math.sin(t * 23 + s) - 0.06),
      // lengueteo de la punta (amplitud) y su fase
      flut: 0.045 + 0.07 * Math.max(0, ruido(t * 0.5 + s * 4)) + e * 0.26,
      fase: t * (2.5 + 0.5 * ruido(t * 0.2 + s)) + s,
      // brillo
      ib: 1 + 0.045 * temblor + 0.04 * fbm(t * 0.9 + s * 9) - e * 0.1
    };
  };
  Llama.prototype.pintar = function (t) {
    var c = this.cfg, P = this.estado(t);
    var gw = this.gw, gh = this.gh, rw = this.rw, rh = this.rh, buf = this.buf;
    var H = c.h * P.hs, ws = 1 / Math.sqrt(P.hs); // conserva el volumen: mas alta = mas delgada
    var semi = c.w * 0.54 * ws;
    var cel = rh / gh;                   // px de foto por celda
    var y0 = c.h * RG_ARRIBA;            // la mecha esta a y0 px bajo el borde superior de la rejilla
    var cx0 = rw / 2;
    var fade = c.pf || 0.5, BORDE = this.borde;
    buf.fill(0);
    for (var j = 0; j < gh; j++) {
      var alto = y0 - (j + 0.5) * cel;   // px sobre la mecha
      var v = alto / H;
      var pr = perfil(v);
      if (pr <= 0.004) continue;
      // eje de la llama: inclinacion (curva, la base no se mueve) + lengueteo que sube
      var vv = v > 0 ? v : 0;
      var eje = cx0 + P.lean * H * Math.pow(vv, 1.7)
        + P.flut * c.w * vv * vv * vv * Math.sin(6.2832 * (1.25 * v - P.fase * 0.55))
        + 0.25 * P.flut * c.w * vv * vv * Math.sin(6.2832 * (2.6 * v - P.fase * 1.3) + 1.7);
      var r = semi * pr * (1 + 0.04 * P.e * Math.sin(t * 31 + v * 9));
      // luminosidad por altura: base oscura (zona azul), cuerpo pleno, punta que se apaga
      var lum = (0.3 + 0.7 * ss(-0.04, 0.24, v)) * (1 - fade * ss(0.62, 1.04, v)) * P.ib * 1.12;
      var punta = ss(0.55, 1.02, v);
      var azul = (1 - ss(0.04, 0.3, v)) * ss(-0.1, 0.02, v);
      var oscuro = 0.7 * (1 - ss(0.02, 0.26, v));
      var ri = 1 / r;
      // columnas que tocan la llama (+ borde suave)
      var xa = Math.max(0, Math.floor((eje - r * 2.1) / cel)), xb = Math.min(gw - 1, Math.ceil((eje + r * 2.1) / cel));
      var fila = j * gw;
      for (var i = xa; i <= xb; i++) {
        var d = Math.abs((i + 0.5) * cel - eje) * ri;
        if (d >= 2.2) continue;
        var di = (d * (NBOR / 2.2)) | 0;
        var I = BORDE[di] * lum;
        if (oscuro > 0) I *= 1 - oscuro * NUCLEO[di];
        if (I > 1) I = 1;
        var bl = azul > 0 ? azul * ANILLO[di] * 0.36 : 0;
        if (I < 0.004 && bl < 0.004) continue;
        var q = (I * 255) | 0, k3 = q * 3;
        var R = RAMPA[k3], G = RAMPA[k3 + 1], B = RAMPA[k3 + 2];
        if (punta > 0) { G = G * (1 - 0.14 * punta); B = B * (1 - 0.45 * punta); }
        // azul de la base (emision tenue que solo suma)
        var a = I * 1.7 + bl * 0.5; if (a > 1) a = 1;
        if (bl > 0) { R = R * (1 - bl) + 70 * bl; G = G * (1 - bl) + 105 * bl; B = B * (1 - bl) + 255 * bl; }
        buf[fila + i] = ((a * 255) << 24) | ((B & 255) << 16) | ((G & 255) << 8) | (R & 255);
      }
    }
    this.octx.putImageData(this.img, 0, 0);

    // ---- composicion en el canvas visible (todo aditivo) ----
    var x = this.ctx, k = this.k, W = this.cv.width, Hc = this.cv.height;
    var bx = W / 2, by = c.h * BY_ARRIBA * k;           // mecha en px del canvas
    var tipx = bx + P.lean * H * k * 0.6;              // la luz sigue a la llama
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, W, Hc);
    x.globalCompositeOperation = 'lighter';
    var ib = P.ib;
    // halo amplio: pared, vidrio y aire calido alrededor (varia con el parpadeo)
    x.globalAlpha = Math.min(1, 0.85 * ib * ib);
    var hw = c.h * 1.4 * k, hh = c.h * 1.7 * k;
    x.drawImage(SP_HALO, tipx - hw, by - H * 0.42 * k - hh, hw * 2, hh * 2);
    // halo cercano (bloom de la lente)
    x.globalAlpha = Math.min(1, 0.75 * ib);
    var nw = c.w * 1.25 * k, nh = H * 0.82 * k;
    x.drawImage(SP_CERCA, tipx - nw, by - H * 0.48 * k - nh, nw * 2, nh * 2);
    // luz sobre la cera (borde superior translucido de la vela)
    x.globalAlpha = Math.min(1, 0.5 * ib);
    var cw = c.cr * 0.62 * k, ch = c.cr * 0.16 * k;
    x.drawImage(SP_CERA, bx + P.lean * H * k * 0.25 - cw, by + c.h * 0.08 * k - ch, cw * 2, ch * 2);
    // llama: cubre lo de atras (letras incluidas) como una llama real muy brillante
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in x) x.imageSmoothingQuality = 'high';
    x.drawImage(this.off, bx - rw / 2 * k, by - y0 * k, rw * k, rh * k);
    x.globalCompositeOperation = 'lighter';
    // brasa en la punta de la mecha
    x.globalAlpha = Math.min(1, 0.55 + 0.25 * ib + 0.2 * ruido(t * 13 + this.s));
    var br = Math.max(1.2, c.w * 0.11 * k);
    x.drawImage(SP_BRASA, bx - br - c.w * 0.03 * k, by + c.h * 0.02 * k - br, br * 2, br * 2);
    x.globalAlpha = 1;
  };

  /* ---------- orquestacion ---------- */
  var llamas = [], modo = null, raf = 0, visible = true, activo = false, t0 = 0, ultimo = 0;
  var stats = { cuadros: 0, ms: 0, max: 0, paso: 1 };

  function montar() {
    var m = mqV.matches ? 'v' : 'h';
    if (m !== modo) {
      llamas.forEach(function (l) { l.cv.remove(); });
      llamas = ESC[m].ll.map(function (c) { return new Llama(c); });
      llamas.forEach(function (l) { esc.insertBefore(l.cv, frente || null); });
      modo = m;
    }
    medir();
  }
  function medir() {
    var e = ESC[modo], ancho = esc.getBoundingClientRect().width;
    if (!ancho) return;
    var dpr = Math.min(window.devicePixelRatio || 1, ancho * (window.devicePixelRatio || 1) > 1400 ? 1.5 : 2);
    llamas.forEach(function (l) { l.colocar(e.W, e.H, ancho / e.W, dpr); });
  }
  function cuadro(ahora) {
    raf = 0;
    if (!activo || !visible) return;
    raf = requestAnimationFrame(cuadro);
    // si el equipo es lento, baja a 30 cps
    if (stats.paso === 2 && ahora - ultimo < 28) return;
    ultimo = ahora;
    var a = performance.now(), t = (ahora - t0) / 1000;
    for (var i = 0; i < llamas.length; i++) llamas[i].pintar(t);
    var d = performance.now() - a;
    stats.cuadros++; stats.ms += d; if (d > stats.max) stats.max = d;
    if (stats.cuadros === 90 && stats.ms / 90 > 5) stats.paso = 2;
  }
  function seguir() { if (!raf && activo && visible) raf = requestAnimationFrame(cuadro); }

  function arrancar() {
    if (activo || mqR.matches) return;
    activo = true;
    montar();
    t0 = performance.now() - 3000;     // ya "encendida": evita una rafaga justo al cargar
    for (var i = 0; i < llamas.length; i++) llamas[i].pintar(3);
    // primer cuadro pintado -> cruce con la llama de la foto
    requestAnimationFrame(function () { if (activo) sec.classList.add('hm-viva'); });
    seguir();
  }
  function parar() {
    activo = false;
    if (raf) cancelAnimationFrame(raf); raf = 0;
    sec.classList.remove('hm-viva');
  }

  function escucha(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }
  escucha(mqR, function () { if (mqR.matches) parar(); else arrancar(); });
  escucha(mqV, function () { if (activo) montar(); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (activo) medir(); }).observe(esc);
  else window.addEventListener('resize', function () { if (activo) medir(); });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting && !document.hidden;
      seguir();
    }).observe(sec);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { visible = false; } else { visible = true; seguir(); }
  });

  window.FVLlama = { stats: function () { return { cuadros: stats.cuadros, msMedio: stats.cuadros ? stats.ms / stats.cuadros : 0, msMax: stats.max, cps30: stats.paso === 2 }; }, parar: parar, arrancar: arrancar };

  // arranca cuando las velas sin llama y el parche ya estan decodificados (sin salto)
  var esperar = [].slice.call(esc.querySelectorAll('.hm-velas-sin img, .hm-parche img'));
  Promise.all(esperar.map(function (im) {
    return (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
  })).then(function () { arrancar(); });
})();
