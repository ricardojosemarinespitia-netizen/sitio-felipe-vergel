/* El cliente llena sus datos de entrega. Enlace: /envio/#<id>.<firma>  (servidor: datos-envio)
   El botón «Editar mis datos» del correo agrega .<clave>: con ella el formulario abre lleno.
   Escrito sin sintaxis reciente para que abra en el navegador de Instagram de celulares viejos.
   Nada se guarda en el celular. */
(function () {
  "use strict";
  var REMOTO = "https://exquisite-pasca-848b8b.netlify.app";
  var URL_FN = (/^(www\.)?felipevergel\.com$/.test(location.hostname) ? REMOTO : "") + "/.netlify/functions/datos-envio";
  var $ = function (id) { return document.getElementById(id); };
  var partes = /^#([0-9a-f-]{36})\.([A-Za-z0-9_-]{43})(?:\.([A-Za-z0-9_-]{43}))?$/i.exec(location.hash);
  var CAMPOS = ["nombre", "documento", "celular", "correo", "departamento", "municipio", "direccion"];
  var ocupado = false, GUARDAR = "Enviar mis datos";

  function mostrar(id) {
    ["cargando", "aviso", "forma"].forEach(function (x) { $(x).hidden = x !== id; });
    window.scrollTo(0, 0);
  }
  function aviso(titulo, texto, boton, hacer, whatsapp) {
    $("avisoTitulo").textContent = titulo; $("avisoTexto").textContent = texto;
    $("avisoBoton").hidden = !boton; $("avisoBoton").textContent = boton || ""; $("avisoBoton").onclick = hacer || null;
    $("avisoWa").hidden = !whatsapp;
    mostrar("aviso"); $("avisoTitulo").focus();
  }
  // Siempre termina en listo({estado, ...respuesta}); estado 0 = sin conexión.
  function pedir(cuerpo, listo) {
    var x = new XMLHttpRequest();
    x.open("POST", URL_FN); x.timeout = 25000; x.setRequestHeader("Content-Type", "application/json");
    x.onloadend = function () {
      var d = null;
      try { d = JSON.parse(x.responseText); } catch (e) { /* respuesta incompleta */ }
      if (!d || typeof d !== "object") d = {};
      d.estado = d.ok || d.error ? x.status : 0;
      listo(d);
    };
    cuerpo.id = partes[1]; cuerpo.firma = partes[2];
    x.send(JSON.stringify(cuerpo));
  }
  /** Lo que no tiene arreglo en esta pantalla. true = ya se mostró. */
  function cerrado(r) {
    if (r.estado === 404) aviso("Este enlace no sirve", "Puede que esté incompleto. Ábrelo otra vez desde el mensaje o pídenos uno nuevo.", "", null, true);
    else if (r.estado === 409) aviso("Este pedido ya no recibe cambios", "Si algo de la entrega está mal, escríbenos y lo revisamos.", "", null, true);
    else return false;
    return true;
  }

  function abrir() {
    if (!partes) return cerrado({ estado: 404 });
    mostrar("cargando");
    var consulta = { accion: "consultar" };
    if (partes[3]) consulta.clave = partes[3];
    pedir(consulta, function (r) {
      if (cerrado(r)) return;
      if (r.estado !== 200) return aviso("No pudimos abrir tu pedido", (r.estado && r.mensaje) || "Revisa tu conexión y vuelve a intentar.", "Intentar de nuevo", abrir, true);
      $("titulo").textContent = (r.nombre ? r.nombre + ", ¿a" : "¿A") + " dónde enviamos tu pedido?";
      var lista = $("piezas"); lista.textContent = ""; lista.hidden = !(r.piezas || []).length;
      (r.piezas || []).forEach(function (p) {
        var li = document.createElement("li");
        li.textContent = (p.cantidad > 1 ? p.cantidad + " × " : "") + p.nombre + (p.color ? ", " + p.color : "");
        lista.appendChild(li);
      });
      if (r.datos) { llenar(r.datos); mostrar("forma"); }
      else if (r.completo) aviso("Ya tenemos tus datos", "No tienes que hacer nada más. Si algo cambió, los puedes llenar otra vez.", "Cambiar mis datos", function () { mostrar("forma"); $("titulo").focus(); });
      else mostrar("forma");
    });
  }

  // ── Departamento y municipio (/colombia.js) ──
  function opcion(valor, texto) { var o = document.createElement("option"); o.value = valor; o.textContent = texto; return o; }
  var LUGARES = typeof COLOMBIA === "object" ? COLOMBIA : {};
  Object.keys(LUGARES).sort(function (a, b) { return a.localeCompare(b, "es"); }).forEach(function (d) { $("departamento").appendChild(opcion(d, d)); });
  function municipios() {
    var m = $("municipio"), l = LUGARES[$("departamento").value] || [];
    m.textContent = ""; m.disabled = !l.length;
    m.appendChild(opcion("", l.length ? "Elige tu municipio" : "Primero elige el departamento"));
    l.forEach(function (x) { m.appendChild(opcion(x, /^bogota/i.test(x) ? "Bogotá" : x)); });
    if (l.length === 1) m.value = l[0];
  }
  $("departamento").addEventListener("change", function () { municipios(); marcar("municipio", ""); });

  function llenar(d) {
    ["nombre", "documento", "celular", "correo", "direccion"].forEach(function (c) { $(c).value = d[c] || ""; });
    var p = String(d.ciudad || "").split(", "), bog = /^bogot/i.test(p[0]);
    var dep = Object.keys(LUGARES).filter(function (x) { return bog ? /^bogot/i.test(x) : x === p.slice(1).join(", "); })[0] || "";
    $("departamento").value = dep; municipios();
    if (!bog && dep) $("municipio").value = p[0];
    $("titulo").textContent = "Revisa y corrige tus datos";
    $("enviar").textContent = GUARDAR = "Guardar los cambios";
  }

  function marcar(id, mensaje) {
    $(id + "E").textContent = mensaje; $(id + "E").hidden = !mensaje;
    if (mensaje) $(id).setAttribute("aria-invalid", "true"); else $(id).removeAttribute("aria-invalid");
  }
  function revisar(v) {
    var n = v.celular.replace(/\D/g, "").length;
    return {
      nombre: v.nombre ? "" : "Escribe tu nombre.",
      documento: !v.documento ? "Escribe tu cédula." : !/^[A-Za-z0-9 .-]+$/.test(v.documento) || v.documento.replace(/[^A-Za-z0-9]/g, "").length < 5 ? "Revisa tu cédula: parece incompleta." : "",
      celular: !v.celular ? "Escribe tu celular." : n < 7 || n > 15 || !/^[\d\s()+.-]+$/.test(v.celular) ? "Revisa tu celular: parece incompleto." : "",
      correo: !v.correo ? "Escribe tu correo." : /^[A-Za-z0-9._%+'-]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(v.correo) ? "" : "Revisa tu correo: parece incompleto.",
      departamento: v.departamento ? "" : "Elige tu departamento.",
      municipio: v.municipio || !v.departamento ? "" : "Elige tu municipio.",
      direccion: v.direccion ? "" : "Escribe tu dirección."
    };
  }
  CAMPOS.forEach(function (c) { ["input", "change"].forEach(function (e) { $(c).addEventListener(e, function () { marcar(c, ""); }); }); });

  $("forma").addEventListener("submit", function (e) {
    e.preventDefault();
    if (ocupado) return;
    var v = {}, primero = "", general = $("errorGeneral");
    CAMPOS.forEach(function (c) { v[c] = $(c).value.trim(); });
    var mal = revisar(v);
    CAMPOS.forEach(function (c) { marcar(c, mal[c]); if (mal[c] && !primero) primero = c; });
    general.hidden = true;
    if (primero) return $(primero).focus();
    ocupado = true; $("enviar").setAttribute("aria-busy", "true"); $("enviar").textContent = "Enviando…";
    var ciudad = /^bogot/i.test(v.departamento) ? "Bogotá, D.C." : v.municipio + ", " + v.departamento;
    pedir({ accion: "enviar", nombre: v.nombre, documento: v.documento, celular: v.celular, correo: v.correo, direccion: v.direccion, ciudad: ciudad, meta: $("medir").checked }, function (r) {
      ocupado = false; $("enviar").removeAttribute("aria-busy"); $("enviar").textContent = GUARDAR;
      if (r.estado === 200) { $("forma").reset(); municipios(); return aviso("Listo, recibimos tus datos", r.correo ? "Te enviamos la confirmación a " + v.correo + ". Si algo quedó mal, desde ese correo lo puedes editar." : "Gracias. Ya sabemos a dónde enviar tu pedido y puedes cerrar esta página."); }
      if (cerrado(r)) return;
      general.textContent = (r.estado && r.mensaje) || "No se enviaron. Revisa tu conexión y vuelve a intentar: lo que escribiste sigue aquí.";
      general.hidden = false; general.scrollIntoView({ block: "center" });
    });
  });

  window.addEventListener("hashchange", function () { location.reload(); });
  abrir();
})();
