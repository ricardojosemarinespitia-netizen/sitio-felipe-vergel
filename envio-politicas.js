/* Boton "Ver politicas de envio" + ventana explicativa en el resumen del pedido.
   Los rangos son los mismos de fvEnvio() en products.js y del servidor. */
(function(){
  var envio=document.getElementById("sumShipping");
  if(!envio||!window.HTMLDialogElement)return;
  var fila=envio.parentNode;

  var css=document.createElement("style");
  css.textContent=
   ".envio-link{display:inline-flex;align-items:center;gap:6px;margin:-4px 0 6px;padding:8px 0;min-height:36px;background:none;border:0;cursor:pointer;font-family:inherit;font-size:13px;font-weight:700;color:var(--cobre-dark);text-decoration:underline;text-underline-offset:3px}"
  +".envio-link svg{width:16px;height:16px;flex-shrink:0}"
  +".envio-dlg{width:min(420px,calc(100% - 32px));max-height:calc(100dvh - 32px);margin:auto;padding:24px 22px 20px;border:1px solid var(--linea);border-radius:6px;background:var(--crema);color:var(--tinta);font-family:'Jost',-apple-system,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.28)}"
  +".envio-dlg::backdrop{background:rgba(20,26,20,.62)}"
  +".envio-dlg h2{margin:0 40px 8px 0;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:26px;line-height:1.1;color:var(--verde-dark)}"
  +".envio-dlg p{margin:0 0 14px;font-size:14px;line-height:1.5;font-weight:var(--fino,300)}"
  +".envio-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border:0;background:none;cursor:pointer;font-size:24px;line-height:1;color:var(--tinta-soft)}"
  +".envio-tabla{list-style:none;margin:0 0 14px;padding:0;border-top:1px solid var(--linea)}"
  +".envio-tabla li{display:flex;justify-content:space-between;gap:12px;padding:11px 10px;border-bottom:1px solid var(--linea);font-size:14px;font-weight:var(--fino,300)}"
  +".envio-tabla li b{font-weight:700;color:var(--verde-dark);white-space:nowrap}"
  +".envio-tabla li.es-tuyo{background:var(--verde-dark);color:#fff;font-weight:400}"
  +".envio-tabla li.es-tuyo b{color:#fff}"
  +".envio-tuyo{padding:12px 14px;border:1px solid var(--cobre);border-radius:4px;background:var(--crema-2)}"
  +".envio-ok{width:100%;min-height:44px;border:0;border-radius:2px;background:var(--verde);color:#fff;cursor:pointer;font-family:inherit;font-size:max(12px,var(--minimo,0px));font-weight:700;letter-spacing:calc(.12em*var(--aire,1));text-transform:uppercase}";
  document.head.appendChild(css);

  var btn=document.createElement("button");
  btn.type="button";btn.className="envio-link";btn.setAttribute("aria-haspopup","dialog");
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>Ver políticas de envío';
  fila.insertAdjacentElement("afterend",btn);

  var dlg=document.createElement("dialog");
  dlg.className="envio-dlg";dlg.setAttribute("aria-labelledby","envioTit");
  dlg.innerHTML='<button type="button" class="envio-x" aria-label="Cerrar">&times;</button>'
   +'<h2 id="envioTit">Políticas de envío</h2>'
   +'<p>El valor del envío es un porcentaje de tu compra, calculado después de los descuentos.</p>'
   +'<ul class="envio-tabla">'
   +'<li data-r="1"><span>Compras hasta $180.000</span><b>25&#8239;%</b></li>'
   +'<li data-r="2"><span>De $180.001 a $310.000</span><b>15&#8239;%</b></li>'
   +'<li data-r="3"><span>Más de $310.000</span><b>10&#8239;%</b></li>'
   +'<li data-r="0"><span>Bucaramanga, Floridablanca, Girón y Piedecuesta</span><b>Gratis</b></li>'
   +'</ul>'
   +'<p class="envio-tuyo" hidden></p>'
   +'<p>Cada pieza se elabora a mano después de tu compra y se envía en <strong>8 días hábiles</strong>.</p>'
   +'<p>¿Llegó dañada? Mira la <a href="devoluciones/" target="_blank" rel="noopener" style="color:var(--verde)">política de devoluciones</a>.</p>'
   +'<button type="button" class="envio-ok">Entendido</button>';
  document.body.appendChild(dlg);

  function num(id){var e=document.getElementById(id);return e?Number(e.textContent.replace(/\D/g,""))||0:0}
  function pesos(n){return "$"+Math.round(n).toLocaleString("es-CO")}
  function marcar(){
    var fd=document.getElementById("sumDiscountRow"),d=document.getElementById("sumDiscount");
    var desc=fd&&fd.style.display!=="none"&&d&&d.textContent.trim().charAt(0)==="-"?num("sumDiscount"):0;
    var base=num("sumSubtotal")-desc, gratis=/gratis/i.test(envio.textContent);
    var r=gratis?0:base<=180000?1:base<=310000?2:3, p=[0,25,15,10][r];
    dlg.querySelectorAll("li").forEach(function(li){li.classList.toggle("es-tuyo",base>0&&li.dataset.r===String(r))});
    var t=dlg.querySelector(".envio-tuyo");
    t.hidden=!(base>0);
    t.innerHTML=gratis?"<strong>Tu pedido:</strong> envío gratis en la zona metropolitana de Bucaramanga."
      :"<strong>Tu pedido:</strong> "+p+"&#8239;% de "+pesos(base)+" = <strong>"+envio.textContent.trim()+"</strong> de envío.";
  }
  btn.addEventListener("click",function(){marcar();dlg.showModal()});
  dlg.querySelector(".envio-x").addEventListener("click",function(){dlg.close()});
  dlg.querySelector(".envio-ok").addEventListener("click",function(){dlg.close()});
  dlg.addEventListener("click",function(e){if(e.target!==dlg)return;var b=dlg.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()});
})();
