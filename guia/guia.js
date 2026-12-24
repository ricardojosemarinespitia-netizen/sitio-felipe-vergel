/* Copiar el número de guía. Enlace: /guia/#<empresa>.<número>
   La dirección de cada empresa sale de esta lista, nunca del enlace. Es la misma de
   lib/rastreo.js en el servidor: si cambias una, cambia la otra (test/guia.test.mjs las compara). */
(function () {
  "use strict";
  // [nombre, página oficial, lleva el número en la dirección]
  var EMPRESAS = {
    servientrega: ["Servientrega", "https://mobile.servientrega.com/WebSitePortal/RastreoEnvioDetalle.html?Guia=", true],
    interrapidisimo: ["Interrapidísimo", "https://siguetuenvio.interrapidisimo.com/", false],
    coordinadora: ["Coordinadora", "https://coordinadora.com/rastreo/rastreo-de-guia/detalle-de-rastreo-de-guia/?guia=", true],
    envia: ["Envía", "https://envia.co/rastreo/?guia=", true],
    tcc: ["TCC", "https://tcc.com.co/rastreo/?tipo=Gu%C3%ADa&documento=", true],
    deprisa: ["Deprisa", "https://www.deprisa.com/", false],
    472: ["4-72", "https://www.4-72.com.co/", false]
  };
  var $ = function (id) { return document.getElementById(id); };

  function pintar() {
    var m = /^#([a-z0-9]{3,20})\.([A-Z0-9][A-Z0-9-]{3,38}[A-Z0-9])$/.exec(location.hash);
    $("envio").hidden = !m; $("nada").hidden = !!m;
    if (!m) return;
    var e = Object.prototype.hasOwnProperty.call(EMPRESAS, m[1]) ? EMPRESAS[m[1]] : null;
    $("empresa").textContent = e ? "Guía de " + e[0] : "Número de guía"; $("numero").textContent = m[2];
    $("ver").hidden = !e; $("copiar").textContent = "Copiar el número";
    if (e) $("ver").href = e[1] + (e[2] ? encodeURIComponent(m[2]) : "");
    $("ayuda").textContent = !e ? "Pégalo en la página de la transportadora." : e[2] ? "" : "Cópialo y pégalo en la página de " + e[0] + ".";
  }
  function elegir() { // deja el número marcado por si el navegador no deja copiar
    var r = document.createRange(), s = window.getSelection(); r.selectNodeContents($("numero")); s.removeAllRanges(); s.addRange(r);
  }
  function listo() { $("copiar").textContent = "Número copiado"; setTimeout(function () { $("copiar").textContent = "Copiar el número"; }, 2500); }
  function aMano() {
    elegir();
    var bien = false; try { bien = document.execCommand("copy"); } catch (e) { bien = false; }
    if (bien) listo(); else $("ayuda").textContent = "Mantén presionado el número para copiarlo.";
  }
  $("copiar").addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText($("numero").textContent).then(listo, aMano); else aMano();
  });
  window.addEventListener("hashchange", pintar);
  pintar();
})();
