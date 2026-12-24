// Ventana flotante del Círculo en la pieza, los datos de envío y el pago: la persona se
// registra (correo o Google) y sigue donde iba, sin pasar por la portada.
// Se abre desde cualquier elemento con data-circulo. El servidor (vip-codigo) crea el código.
(function () {
  'use strict';
  var API = 'https://exquisite-pasca-848b8b.netlify.app/.netlify/functions/vip-codigo';
  var CLIENTE = '897813963659-orsrno4atrftfhfn17niedute4k32d57.apps.googleusercontent.com';
  var LISTO = 'fv_codigo_listo';
  var embebido = /Instagram|FBAN|FBAV|FB_IAB|FBIOS/i.test(navigator.userAgent || ''); // ahí Google bloquea su ventana
  var d, volver, codigo = '', cliente = null, ocupado = false;
  var $ = function (s) { return d.querySelector(s); };

  function pedir(cuerpo, ms) {
    var ctl = 'AbortController' in window ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, ms || 15000);
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { ok: r.ok, estado: r.status, j: j || {} }; }); })
      .finally(function () { clearTimeout(t); });
  }
  function guardar(c) { try { localStorage.setItem(LISTO, c); } catch (e) {} }
  function recordar(correo, c) {
    try {
      var l = JSON.parse(localStorage.getItem('fv_club_registrados') || '[]');
      if (l.indexOf(correo) < 0) { l.push(correo); localStorage.setItem('fv_club_registrados', JSON.stringify(l)); }
      if (c) localStorage.setItem('fv_club_codigo_' + correo, c); sessionStorage.setItem('fv_club_seen', '1');
    } catch (e) {}
  }

  function armar() {
    // Mismo diseño y textos de la ventana de la portada (circulo.css sale de index.html).
    d = document.createElement('div'); d.className = 'club-overlay'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'cirT');
    d.innerHTML = "<div class=\"club-modal\" tabindex=\"-1\"> <button type=\"button\" class=\"club-close\" id=\"cirX\" aria-label=\"Cerrar y seguir con mi compra\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button> <div class=\"club-scroll\"> <div class=\"club-photo\" id=\"cirFoto\"> <picture><source srcset=\"/img/lampara-triada/lampara-triada-01.webp\" type=\"image/webp\"><img src=\"/img/lampara-triada/lampara-triada-01.jpg\" alt=\"\" class=\"on\" width=\"1600\" height=\"2400\"></picture> <picture><source srcset=\"/img/candelabro-arco/candelabro-arco-01.webp\" type=\"image/webp\"><img src=\"/img/candelabro-arco/candelabro-arco-01.jpg\" alt=\"\" width=\"1600\" height=\"2400\"></picture> <picture><source srcset=\"/img/lampara-triada/lampara-triada-03.webp\" type=\"image/webp\"><img src=\"/img/lampara-triada/lampara-triada-03.jpg\" alt=\"\" width=\"1600\" height=\"2400\"></picture> <h2 class=\"club-cover\" id=\"cirT\"> <span class=\"club-cover-masthead\">Círculo Felipe Vergel</span> <span class=\"club-cover-oferta\"> <span class=\"club-cover-num\">10<span class=\"club-cover-pct\">&#8239;%</span></span> <span class=\"club-cover-linea\">de descuento al unirte</span> <span class=\"club-cover-nota\">Lanzamientos, piezas únicas y eventos, antes que nadie</span> </span> </h2> </div> <div class=\"club-zone\"> <div class=\"club-content\" id=\"cir1\"> <p class=\"club-kicker\">Círculo Felipe Vergel</p> <p class=\"club-oferta-m\"><span><b>10&#8239;%</b> de descuento al unirte</span></p> <h3 class=\"club-h\">Entérate antes que nadie</h3> <p class=\"club-intro\" id=\"cirI\"><span>Únete al Círculo y recibe un código del 10&#8239;% de descuento, y primero los lanzamientos, el acceso anticipado a piezas únicas y las invitaciones a los eventos privados con Felipe.</span></p> <button type=\"button\" class=\"club-google\" id=\"cirG\"> <svg width=\"18\" height=\"18\" viewBox=\"0 0 48 48\"><path fill=\"#FFC107\" d=\"M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6 8-11.3 8a12 12 0 1 1 0-24c3 0 5.8 1.1 8 3l5.7-5.7C33.6 5.7 29 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z\"/><path fill=\"#FF3D00\" d=\"M6.3 14.7l6.6 4.8C14.6 15 18.9 12 24 12c3 0 5.8 1.1 8 3l5.7-5.7C33.6 5.7 29 4 24 4 16.3 4 9.7 8.4 6.3 14.7z\"/><path fill=\"#4CAF50\" d=\"M24 44c5 0 9.5-1.9 13-5l-6-5c-2 1.4-4.4 2-7 2-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.5 16.2 44 24 44z\"/><path fill=\"#1976D2\" d=\"M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.3-4 5.7l6.1 5C42.1 35.9 44 30.4 44 24c0-1.3-.1-2.4-.4-3.5z\"/></svg> Continuar con Google </button> <p class=\"club-divider\">o con tu correo</p> <form novalidate class=\"club-form\" id=\"cirF\"> <label class=\"club-label\" for=\"cirN\">Tu nombre</label> <input type=\"text\" id=\"cirN\" placeholder=\"Cómo te llamas\" required autocomplete=\"given-name\"> <label class=\"club-label\" for=\"cirM\">Tu correo</label> <input type=\"email\" id=\"cirM\" placeholder=\"tu@correo.com\" required autocomplete=\"email\" inputmode=\"email\"> <button type=\"submit\" id=\"cirS\">Unirme al Círculo</button> <p class=\"club-err\" id=\"cirE\" role=\"alert\" hidden></p></form> <button type=\"button\" class=\"club-skip\" id=\"cirNo\">Ahora no, seguir con mi compra</button> <p class=\"club-mini\">Tu nombre y correo solo se usan para enviarte novedades (Ley 1581 de 2012). Consultas o borrado: <a href=\"mailto:felipevergelarteenvidrio@gmail.com\" style=\"color:inherit;text-decoration:underline;overflow-wrap:anywhere\">felipevergelarteenvidrio@gmail.com</a></p> </div> <div class=\"club-content club-success\" id=\"cir2\" hidden> <div class=\"check\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\"/></svg></div> <h3 class=\"club-h\">¡Bienvenido al Círculo!</h3> <p class=\"club-intro\" id=\"cirP\"><span>Este es tu código personal: 10&#8239;% de descuento en una compra, en cualquier pieza.</span></p> <p class=\"club-code-label\" id=\"cirL\">Tu código personal</p> <div class=\"code-box\" id=\"cirC\">·······</div> <p class=\"club-done-nota\" id=\"cirNota\">Te enviamos una copia al correo.</p> <button type=\"button\" class=\"club-ver\" id=\"cirU\">Ver la tienda</button> </div></div></div></div>";
    var fotos = d.querySelectorAll('#cirFoto img'), k = 0;
    if (!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) setInterval(function () {
      if (!d.classList.contains('show')) return;
      k = (k + 1) % fotos.length; [].forEach.call(fotos, function (f, n) { f.classList.toggle('on', n === k); });
    }, 5000);
    document.body.appendChild(d);
    $('#cirX').onclick = $('#cirNo').onclick = cerrar;
    d.addEventListener('click', function (e) { if (e.target === d) cerrar(); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') return cerrar();
      if (e.key !== 'Tab') return;
      var f = [].filter.call(d.querySelectorAll('button,input,a'), function (x) { return x.offsetParent && !x.disabled; }), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    if (embebido) $('#cirG').hidden = $('.club-divider').hidden = true;
    else {
      var g = document.createElement('script'); g.src = 'https://accounts.google.com/gsi/client'; g.async = true; document.head.appendChild(g);
      $('#cirG').onclick = conGoogle;
    }
    $('#cirF').onsubmit = function (e) {
      e.preventDefault();
      var n = $('#cirN').value.trim(), m = $('#cirM').value.trim().toLowerCase();
      if (!n) { error('Escribe tu nombre.'); $('#cirN').focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { error('Revisa tu correo: parece incompleto.'); $('#cirM').focus(); return; }
      registrar(n, m);
    };
    $('#cirU').onclick = function () { var c = codigo; cerrar(); if (c && window.fvUsarCodigo) window.fvUsarCodigo(c); };
  }
  function error(t) { var e = $('#cirE'); e.textContent = t || ''; e.hidden = !t; }
  function esperar(si) { ocupado = si; $('#cirS').disabled = $('#cirG').disabled = si; $('#cirS').textContent = si ? 'Un momento…' : 'Unirme al Círculo'; }

  function conGoogle() {
    error('');
    if (!window.google || !google.accounts || !google.accounts.oauth2) return error('Google está cargando. Intenta otra vez o usa tu correo.');
    if (!cliente) cliente = google.accounts.oauth2.initTokenClient({
      client_id: CLIENTE, scope: 'email profile openid',
      callback: function (r) {
        if (!r || !r.access_token) return error('Google no nos dio tu correo. Escríbelo abajo.');
        if (ocupado) return;
        esperar(true);
        // El servidor le pregunta a Google de quién es la cuenta y devuelve su código real.
        pedir({ accion: 'entrar', token: r.access_token }).then(function (x) {
          var j = x.j;
          if (!x.ok || !j.ok) return error(j.guardado ? 'Guardamos tu correo, pero no pudimos crear tu código. Intenta otra vez en unos minutos.' : 'No pudimos abrir tu cuenta. Intenta de nuevo o usa tu correo.');
          recordar(j.email, j.codigo || '');
          if (window.FVPerfil) window.FVPerfil.desdeServidor(j);
          var nom = (j.nombre || '').split(' ')[0];
          if (j.codigo) paso(j.nuevo ? '¡Bienvenido al Círculo!' : 'Hola de nuevo' + (nom ? ', ' + nom : ''), 'Este es tu código del ' + j.pct + ' %, para una sola compra.', j.codigo);
          else paso('Hola de nuevo' + (nom ? ', ' + nom : ''), 'Tu código ya lo usaste en una compra. Gracias por tener una pieza hecha en el taller.', '');
        }).catch(function () { error('No pudimos abrir tu cuenta. Revisa tu conexión e intenta otra vez.'); }).then(function () { esperar(false); });
      },
      error_callback: function (e) { if (!e || e.type !== 'popup_closed') error('No se pudo abrir Google. Usa tu correo.'); }
    });
    cliente.requestAccessToken({ prompt: 'select_account' });
  }

  function registrar(nombre, correo) {
    if (ocupado) return;
    error(''); esperar(true);
    pedir({ accion: 'solicitar', origen: 'circulo', nombre: nombre, email: correo, metodo: 'email', web: '' }).then(function (r) {
      var j = r.j;
      if (r.ok && j.ok && (j.codigo || j.ya)) {
        recordar(correo, j.codigo || '');
        if (window.FVPerfil) window.FVPerfil.save(j.codigo ? { nombre: nombre, email: correo, avatar: '', metodoLogin: 'email', codigoDescuento: j.codigo, verificado: true, pct: j.pct, usado: false, desde: new Date().toISOString() } : { nombre: nombre, email: correo, metodoLogin: 'email' });
        // A quien ya estaba no se le muestra el código: solo sabemos el correo, no quién lo escribió.
        if (j.ya) return paso('Ya eres parte del Círculo', j.usado ? 'Tu código ya lo usaste en una compra. Gracias por tener una pieza hecha en el taller.' : j.correo ? 'Te enviamos tu código otra vez a ' + correo + '. Cópialo y escríbelo al pagar.' : 'Tu código está en el correo que te enviamos cuando te uniste. Búscalo como «Felipe Vergel».', '');
        return paso('¡Bienvenido al Círculo!', 'Este es tu código del ' + j.pct + ' %, para una sola compra.' + (j.correo ? ' También te lo enviamos al correo.' : ' Guárdalo.'), j.codigo);
      }
      error(r.estado === 429 ? 'Hiciste muchos intentos seguidos. Espera unos minutos.' : j.guardado ? 'Guardamos tu correo, pero no pudimos crear tu código. Intenta otra vez en unos minutos.' : 'No pudimos registrarte. Intenta otra vez en unos minutos.');
    }).catch(function () { error('No pudimos registrarte. Revisa tu conexión e intenta otra vez.'); }).then(function () { esperar(false); });
  }
  function paso(t, p, c) {
    codigo = c; if (c) guardar(c);
    $('#cir2 .club-h').textContent = t; $('#cir2 .club-h').id = 'cirH'; $('#cirL').hidden = !c; $('#cirNota').hidden = true; $('#cirP').textContent = p; $('#cirC').textContent = c; $('#cirC').hidden = !c;
    $('#cirU').textContent = c && window.fvUsarCodigo ? 'Usar mi descuento' : 'Seguir comprando';
    if (c && !window.fvUsarCodigo) $('#cirP').textContent += ' Se aplicará solo cuando vayas a pagar.';
    $('#cir1').hidden = true; $('#cir2').hidden = false; d.setAttribute('aria-labelledby', 'cirH'); $('#cirU').focus();
  }
  function abrir(e) {
    if (e) e.preventDefault();
    if (!d) armar();
    volver = document.activeElement; error('');
    $('#cir1').hidden = false; $('#cir2').hidden = true; d.setAttribute('aria-labelledby', 'cirT');
    d.classList.add('show'); document.body.style.overflow = 'hidden'; $('.club-modal').focus();
  }
  function cerrar() { d.classList.remove('show'); document.body.style.overflow = ''; if (volver && volver.focus) volver.focus(); }

  var enlace = document.createElement('style');
  enlace.textContent = 'button[data-circulo]{padding:0;border:0;background:none;font:inherit;color:var(--cobre-dark);text-decoration:underline;text-underline-offset:3px;cursor:pointer}';
  document.head.appendChild(enlace);
  var hoja = document.createElement('link'); hoja.rel = 'stylesheet'; hoja.href = '/circulo.css?v=1'; document.head.appendChild(hoja);
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-circulo]'); if (b) abrir(e); });
  window.fvCirculo = {
    abrir: abrir,
    // Código recibido antes en la pieza: si sigue sirviendo se aplica solo; si no, se olvida.
    pendiente: function () {
      var c = ''; try { c = localStorage.getItem(LISTO) || ''; } catch (e) {}
      if (!c || !window.fvUsarCodigo) return;
      pedir({ accion: 'verificar', codigo: c }, 8000).then(function (r) {
        if (r.ok && r.j.estado === 'valido') window.fvUsarCodigo(c);
        else if (r.j.estado) try { localStorage.removeItem(LISTO); } catch (e) {}
      }, function () {});
    }
  };
  if (window.fvAlCargarCirculo) window.fvAlCargarCirculo();
})();
