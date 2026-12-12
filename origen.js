// Marca de origen para saber si un mensaje de WhatsApp viene de Google o de Instagram/Facebook.
(function () {
  var CLAVE = 'fv_origen', DIAS = 30, origen = '';
  try {
    var q = new URLSearchParams(location.search), ref = document.referrer || '';
    var utm = (q.get('utm_source') || '').toLowerCase();
    if (q.get('gclid') || q.get('gbraid') || q.get('wbraid') || q.get('srsltid') || utm === 'google') origen = 'Google';
    else if (q.get('fbclid') || /^(ig|fb|instagram|facebook|meta)$/.test(utm) || /instagram\.com|facebook\.com/.test(ref)) origen = 'Instagram/Facebook';
    else if (/\/\/(www\.)?google\./.test(ref)) origen = 'Google';
    if (origen) localStorage.setItem(CLAVE, JSON.stringify({ o: origen, t: Date.now() }));
    else {
      var g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (g && Date.now() - g.t < DIAS * 864e5) origen = g.o;
    }
  } catch (e) {}

  function esWa(u) { return /(^|\/\/)(wa\.me|api\.whatsapp\.com)\//.test(u); }
  function marcar(u) {
    if (!origen) return u;
    try {
      var url = new URL(u, location.href), texto = url.searchParams.get('text') || 'Hola Felipe!';
      if (texto.indexOf('(Ref: ') === -1) url.searchParams.set('text', texto + '\n\n(Ref: ' + origen + ')');
      return url.toString().replace(/\+/g, '%20');
    } catch (e) { return u; }
  }
  function medir() {
    if (typeof window.gtag === 'function') window.gtag('event', 'whatsapp_click', { origen: origen || 'directo' });
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a || !esWa(a.href)) return;
    a.href = marcar(a.href);
    medir();
  }, true);
  var abrir = window.open;
  window.open = function (u) {
    if (u && esWa(String(u))) { arguments[0] = marcar(String(u)); medir(); }
    return abrir.apply(window, arguments);
  };
})();
