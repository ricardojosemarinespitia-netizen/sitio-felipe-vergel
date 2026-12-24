// Opiniones de clientes en la ficha. Solo salen las reales: de alguien que compró esa pieza y que Felipe aprobó.
// Servidor: fv-functions/netlify/functions/opiniones.js
(function () {
  var sec = document.getElementById('opiniones');
  if (!sec) return;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = (local ? '' : 'https://exquisite-pasca-848b8b.netlify.app') + '/.netlify/functions/opiniones';
  var pieza = typeof product === 'object' && product ? product.id : '';
  if (!document.getElementById('pName') || !pieza) { sec.hidden = true; return; }
  var $ = function (id) { return document.getElementById(id); };
  function estrellas(n) {
    var s = document.createElement('span');
    s.className = 'op-estrellas'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', String(n).replace('.', ',') + ' de 5 estrellas');
    var r = Math.round(n); s.textContent = '★★★★★'.slice(0, r) + '☆☆☆☆☆'.slice(r);
    return s;
  }
  function pintar(L) {
    var lista = $('opLista');
    if (!L.length) { var v = document.createElement('span'); v.className = 'op-vacio'; v.textContent = 'Sé la primera persona en opinar.'; $('opNums').replaceChildren(v); return; }
    var prom = Math.round(L.reduce(function (t, o) { return t + o.nota; }, 0) / L.length * 10) / 10;
    var txt = ' ' + prom.toFixed(1).replace('.', ',') + ' · ' + L.length + (L.length === 1 ? ' opinión' : ' opiniones');
    var res = $('opResumen'), ver = $('opVer');
    res.replaceChildren(estrellas(prom), document.createTextNode(txt));
    $('opNums').replaceChildren(estrellas(prom), document.createTextNode(txt));
    var mostrar = function (si) { lista.hidden = !si; ver.setAttribute('aria-expanded', String(si)); ver.textContent = si ? 'Ocultar opiniones' : 'Ver opiniones'; };
    ver.hidden = false;
    ver.addEventListener('click', function () { mostrar(lista.hidden); });
    // La página lleva <base href="/">: un "#opiniones" suelto saltaría al inicio.
    res.addEventListener('click', function (e) { e.preventDefault(); mostrar(true); sec.scrollIntoView({ behavior: 'smooth' }); });
    res.hidden = false;
    L.forEach(function (o) {
      var d = document.createElement('article'), p = document.createElement('p'), q = document.createElement('small');
      d.className = 'op-item'; p.textContent = o.texto; q.textContent = o.nombre + ' · compra verificada';
      d.append(estrellas(o.nota), p);
      if (/^[A-Za-z0-9+/=]+$/.test(o.foto || '')) { var i = new Image(); i.className = 'op-foto'; i.alt = 'Foto que envió ' + o.nombre; i.src = 'data:image/jpeg;base64,' + o.foto; d.appendChild(i); }
      d.appendChild(q); lista.appendChild(d);
    });
  }
  fetch(API + '?pieza=' + encodeURIComponent(pieza)).then(function (r) { return r.json(); })
    .then(function (j) { pintar(j.ok ? j.opiniones : []); }).catch(function () { pintar([]); });

  var nota = 0, notas = $('opNotas');
  [1, 2, 3, 4, 5].forEach(function (n) {
    var l = document.createElement('label'), i = document.createElement('input');
    i.type = 'radio'; i.name = 'opNota'; i.value = n; i.setAttribute('aria-label', n + (n === 1 ? ' estrella' : ' estrellas'));
    i.addEventListener('change', function () { nota = n; [].forEach.call(notas.children, function (x, k) { x.classList.toggle('on', k < n); }); });
    l.append(i, '★'); notas.appendChild(l);
  });
  // La foto se achica en el celular antes de enviarla (y así tampoco viaja la ubicación).
  function achicar(archivo) {
    return new Promise(function (ok, mal) {
      var u = URL.createObjectURL(archivo), i = new Image();
      i.onerror = mal;
      i.onload = function () {
        var e = Math.min(1, 1000 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * e); c.height = Math.round(i.naturalHeight * e);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var d = c.toDataURL('image/jpeg', .8); if (d.length > 520000) d = c.toDataURL('image/jpeg', .55);
        ok(d.split(',')[1]);
      };
      i.src = u;
    });
  }
  var form = $('opForm'), abrir = $('opAbrir'), boton = form.querySelector('[type=submit]');
  var avisar = function (t) { $('opAviso').textContent = t; };
  abrir.addEventListener('click', function () { form.hidden = !form.hidden; abrir.setAttribute('aria-expanded', String(!form.hidden)); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var foto = $('opFoto').files[0], a = '';
    if (!nota) a = 'Elige cuántas estrellas le das.';
    else if ($('opTexto').value.trim().length < 10) a = 'Cuéntanos un poco más sobre tu pieza.';
    else if (!$('opNombre').value.trim()) a = 'Escribe tu nombre.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('opCorreo').value.trim())) a = 'Escribe el correo con el que compraste.';
    avisar(a);
    if (a || boton.disabled) return;
    boton.disabled = true; boton.textContent = 'Enviando…';
    (foto ? achicar(foto).catch(function () { throw 'foto'; }) : Promise.resolve(null)).then(function (f) {
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pieza: pieza, nota: nota, texto: $('opTexto').value.trim(), nombre: $('opNombre').value.trim(), correo: $('opCorreo').value.trim(), foto: f }) });
    }).then(function (r) {
      if (!r.ok) throw r.status;
      form.hidden = true; abrir.hidden = true;
      $('opGracias').textContent = 'Gracias, ' + $('opNombre').value.trim() + '. Si compraste esta pieza con ese correo, Felipe revisará tu opinión y aparecerá aquí.';
      $('opGracias').hidden = false; $('opGracias').scrollIntoView({ block: 'center' });
    }).catch(function (m) {
      avisar(m === 'foto' ? 'No pudimos abrir esa foto. Prueba con otra o envía tu opinión sin foto.' : m === 400 ? 'Revisa los datos, sobre todo el correo.' : m === 429 ? 'Recibimos varios intentos seguidos. Prueba más tarde.' : 'No se pudo enviar. Revisa tu internet e inténtalo de nuevo.');
    }).then(function () { boton.disabled = false; boton.textContent = 'Enviar opinión'; });
  });
})();
