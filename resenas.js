// Opiniones de clientes en la ficha. Solo se publican opiniones reales, aprobadas y de compradores.
// VISTA LOCAL: en localhost se muestran dos EJEMPLOS marcados como tal y el envio no sale del equipo.
// Para publicar falta el servidor (guardar, comprobar la compra y aprobar). Fuera de localhost la seccion se oculta.
(function () {
  var sec = document.getElementById('opiniones');
  if (!sec) return;
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || !document.getElementById('pName')) { sec.hidden = true; return; }
  var $ = function (id) { return document.getElementById(id); };
  var OPINIONES = [
    { nota: 5, texto: 'Aquí se leerá lo que escriba un cliente sobre su pieza.', nombre: 'Ejemplo A', ejemplo: true },
    { nota: 4, texto: 'Así se ve una segunda opinión, con cuatro estrellas.', nombre: 'Ejemplo B', ejemplo: true }
  ];
  function estrellas(n) {
    var s = document.createElement('span');
    s.className = 'op-estrellas'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + ' de 5 estrellas');
    var r = Math.round(n); s.textContent = '★★★★★'.slice(0, r) + '☆☆☆☆☆'.slice(r);
    return s;
  }
  var lista = $('opLista');
  if (!OPINIONES.length) {
    var v = document.createElement('p'); v.className = 'op-vacio'; v.textContent = 'Sé la primera persona en opinar.'; $('opNums').appendChild(v);
  } else {
    var prom = OPINIONES.reduce(function (t, o) { return t + o.nota; }, 0) / OPINIONES.length;
    var res = $('opResumen');
    res.appendChild(estrellas(prom));
    var txt = prom.toFixed(1).replace('.', ',') + ' · ' + OPINIONES.length + (OPINIONES.length === 1 ? ' opinión' : ' opiniones') + (OPINIONES[0].ejemplo ? ' (ejemplo)' : '');
    res.appendChild(document.createTextNode(txt));
    $('opNums').append(estrellas(prom), ' ' + txt);
    var ver = $('opVer');
    var mostrar = function (si) { lista.hidden = !si; ver.setAttribute('aria-expanded', String(si)); ver.textContent = si ? 'Ocultar opiniones' : 'Ver opiniones'; };
    ver.hidden = false;
    ver.addEventListener('click', function () { mostrar(lista.hidden); });
    // La pagina lleva <base href="/">: un "#opiniones" suelto saltaria al inicio.
    res.addEventListener('click', function (e) { e.preventDefault(); mostrar(true); sec.scrollIntoView({ behavior: 'smooth' }); });
    res.hidden = false;
  }
  OPINIONES.forEach(function (o) {
    var d = document.createElement('article'), p = document.createElement('p'), q = document.createElement('small');
    d.className = 'op-item'; p.textContent = o.texto; q.textContent = o.nombre + (o.ejemplo ? ' · no es una opinión real' : ' · compra verificada');
    d.append(estrellas(o.nota), p, q); lista.appendChild(d);
  });
  var nota = 0, notas = $('opNotas');
  [1, 2, 3, 4, 5].forEach(function (n) {
    var l = document.createElement('label'), i = document.createElement('input');
    i.type = 'radio'; i.name = 'opNota'; i.value = n; i.setAttribute('aria-label', n + (n === 1 ? ' estrella' : ' estrellas'));
    i.addEventListener('change', function () { nota = n; [].forEach.call(notas.children, function (x, k) { x.classList.toggle('on', k < n); }); });
    l.append(i, '★'); notas.appendChild(l);
  });
  var form = $('opForm'), abrir = $('opAbrir');
  abrir.addEventListener('click', function () { form.hidden = !form.hidden; abrir.setAttribute('aria-expanded', String(!form.hidden)); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var foto = $('opFoto').files[0], a = '';
    if (!nota) a = 'Elige cuántas estrellas le das.';
    else if ($('opTexto').value.trim().length < 10) a = 'Cuéntanos un poco más sobre tu pieza.';
    else if (!$('opNombre').value.trim()) a = 'Escribe tu nombre.';
    else if (!/^\S+@\S+\.\S+$/.test($('opCorreo').value.trim())) a = 'Escribe el correo con el que compraste.';
    else if (foto && (!/^image\//.test(foto.type) || foto.size > 5242880)) a = 'La foto debe ser una imagen de máximo 5 MB.';
    $('opAviso').textContent = a;
    if (a) return;
    form.hidden = true; abrir.hidden = true;
    $('opGracias').textContent = 'Gracias, ' + $('opNombre').value.trim() + '. Revisaremos tu opinión y aparecerá aquí.';
    $('opGracias').hidden = false;
  });
})();
