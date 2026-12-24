// En celular: total, envío, entrega, botón de compra y salida por WhatsApp siempre a la vista.
(function () {
  var pagar = document.getElementById('btnPay'), datos = document.getElementById('btnContinue');
  var boton = pagar || datos;
  if (!boton) return;
  var css = document.createElement('style');
  css.textContent = '#discountToggleBtn{min-height:44px}#discountCode{font-size:16px!important;min-width:0}#applyDiscountBtn{min-height:44px;touch-action:manipulation}' +
    '.pm-barra{display:none}@media(max-width:900px){.pm-barra{display:block;position:fixed;left:0;right:0;bottom:0;z-index:80;background:var(--crema);border-top:1px solid var(--linea);box-shadow:0 -10px 24px -18px rgba(43,33,27,.5);padding:8px 14px calc(8px + env(safe-area-inset-bottom));font-family:Jost,-apple-system,sans-serif}' +
    '.pm-barra[hidden]{display:none}.pm-info{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px;font-size:max(12px,var(--minimo,0px));color:var(--tinta-soft)}.pm-info b{font-size:17px;font-weight:500;color:var(--tinta)}' +
    '.pm-fila{display:flex;gap:8px}.pm-fila a,.pm-fila button{min-height:46px;display:flex;align-items:center;justify-content:center;border-radius:2px;font:500 11px Jost,sans-serif;letter-spacing:calc(.14em*var(--aire,1));text-transform:uppercase;text-decoration:none;cursor:pointer}' +
    '.pm-ir{flex:1;border:0;background:var(--verde);color:#fff}.pm-wa{padding:0 14px;border:1px solid var(--verde);color:var(--verde)}body.pm-con{padding-bottom:104px}body.pm-con .wa-float,body.pm-con .call-float{display:none!important}}';
  document.head.appendChild(css);
  var barra = document.createElement('div');
  barra.className = 'pm-barra';
  barra.innerHTML = '<div class="pm-info"><span class="pm-envio"></span><b class="pm-total"></b></div><div class="pm-fila"><button type="button" class="pm-ir"></button><a class="pm-wa" target="_blank" rel="noopener">WhatsApp</a></div>';
  document.body.appendChild(barra);
  var ir = barra.querySelector('.pm-ir'), wa = barra.querySelector('.pm-wa');
  ir.textContent = pagar ? 'Finalizar y pagar' : 'Continuar al pago';
  ir.addEventListener('click', function () { boton.click(); });
  function texto(id) { var e = document.getElementById(id); return e ? e.textContent.trim() : ''; }
  function pintar() {
    var carrito = [];
    try { carrito = JSON.parse(localStorage.getItem('fv_checkout_cart') || '[]'); } catch (e) {}
    var vista = document.getElementById('checkoutView');
    var oculta = !carrito.length || (vista && vista.style.display === 'none');
    barra.hidden = oculta;
    document.body.classList.toggle('pm-con', !oculta);
    var envio = texto('sumShipping');
    barra.querySelector('.pm-envio').textContent = (envio && envio !== '—' ? 'Envío ' + envio + ' · ' : '') + 'entrega en 8 días hábiles';
    barra.querySelector('.pm-total').textContent = texto('sumTotal');
    ir.disabled = boton.disabled;
    // Transferencia y WhatsApp salen por el mismo botón: la barra dice lo mismo y no lo repite.
    var porWa = !!pagar && pagar.classList.contains('btn-wa');
    if (pagar) ir.textContent = pagar.textContent.trim();
    wa.style.display = porWa ? 'none' : '';
    var msg = 'Hola Felipe! Quiero terminar mi compra:\n\n' + carrito.map(function (i) { return '• ' + i.qty + '× ' + i.name + ' (' + i.color + ')'; }).join('\n') + '\n\nTotal en la página: ' + texto('sumTotal');
    var url = 'https://wa.me/573116214726?text=' + encodeURIComponent(msg);
    if (wa.getAttribute('data-url') !== url) { wa.href = url; wa.setAttribute('data-url', url); }
  }
  pintar();
  setInterval(pintar, 600);
})();
