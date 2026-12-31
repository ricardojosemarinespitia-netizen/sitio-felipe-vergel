// Conversión de compra (Google Ads, GA4 y Meta), una sola vez por pedido.
// Con PSE el pago suele volver PENDING: se guarda la transacción (sin datos del
// cliente) y se vuelve a consultar a Wompi en la misma visita o al regresar.
(function(){
  var KEY="fv_pend_tx", VIDA=72*3600*1000, API="https://production.wompi.co/v1/transactions/",
      BOLD=(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?"":"https://exquisite-pasca-848b8b.netlify.app")+"/.netlify/functions/bold-estado?ref=";
  // Estado de un pago: APPROVED, PENDING, DECLINED o "" si no se pudo saber. Los de Bold van como "bold:REF".
  function estado(tx,signal){
    var b=/^bold:/.test(tx);
    return fetch(b?BOLD+encodeURIComponent(tx.slice(5)):API+encodeURIComponent(tx),{signal:signal}).then(function(r){return r.json()}).then(function(j){
      if(!b)return (j&&j.data&&j.data.status)||"";
      var s=(j&&j.estado)||"";
      return /^(REJECTED|FAILED|VOIDED)$/.test(s)?"DECLINED":/^(PROCESSING|NO_TRANSACTION_FOUND)$/.test(s)?"PENDING":s;
    });
  }
  function leer(){try{var l=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(l)?l.filter(function(x){return Date.now()-x.ts<VIDA}):[]}catch(e){return []}}
  function escribir(l){try{l.length?localStorage.setItem(KEY,JSON.stringify(l)):localStorage.removeItem(KEY)}catch(e){}}
  function unaVez(k){try{if(localStorage.getItem(k))return false;localStorage.setItem(k,"1")}catch(e){}return true}
  function resumen(p){return {ref:p.ref,total:p.total,shipping:p.shipping||0,cart:(p.cart||[]).map(function(i){return {id:i.id,sku:i.sku,name:i.name,price:i.price,qty:i.qty}})}}
  function disparar(p){
    if(!p||!p.ref)return;
    var c=p.cart||[];
    if(typeof gtag==="function" && unaVez("fv_gads_"+p.ref)){
      try{
        gtag('event','conversion',{send_to:'AW-18585551346/5rn3CMTsjc0dEPKDpJ5F',value:p.total,currency:'COP',transaction_id:p.ref});
        gtag('event','purchase',{transaction_id:p.ref,value:p.total,currency:'COP',shipping:p.shipping||0,items:c.map(function(i){return {item_id:i.sku||i.id,item_name:i.name,price:i.price,quantity:i.qty}})});
      }catch(e){}
    }
    if(typeof fbq==="function" && unaVez("fv_meta_"+p.ref)){
      try{fbq('track','Purchase',{content_ids:c.map(function(i){return i.sku||i.id}),content_type:'product',num_items:c.reduce(function(s,i){return s+i.qty},0),value:p.total,currency:'COP'},{eventID:p.ref})}catch(e){}
    }
  }
  function guardar(txId,p){
    if(!txId||!p||!p.ref)return;
    var l=leer().filter(function(x){return x.tx!==txId});
    l.push({tx:txId,ts:Date.now(),pedido:resumen(p)});
    escribir(l);
  }
  var enCurso=false, alAprobar=null, alRechazar=null;
  // Pago rechazado después de esperar al banco: el carrito vuelve, si no hay otro empezado.
  function devolverCarrito(tx){try{var g=JSON.parse(localStorage.getItem("fv_carrito_espera")||"null");if(!g||g.tx!==tx)return;if(!localStorage.getItem("fv_checkout_cart")){if(g.cart)localStorage.setItem("fv_checkout_cart",g.cart);if(g.info&&!localStorage.getItem("fv_customer_info"))localStorage.setItem("fv_customer_info",g.info)}localStorage.removeItem("fv_carrito_espera")}catch(e){}}
  function revisar(){
    var l=leer(); if(!l.length||enCurso)return;
    enCurso=true;
    Promise.all(l.map(function(x){
      return estado(x.tx).then(function(s){
        if(!s||s==="PENDING")return;
        // Relee antes de quitar: otra pestaña pudo resolverlo primero.
        escribir(leer().filter(function(y){return y.tx!==x.tx}));
        if(s==="APPROVED"){try{localStorage.removeItem("fv_carrito_espera")}catch(e){}disparar(x.pedido);if(alAprobar)alAprobar(x.pedido)}
        else{devolverCarrito(x.tx);if(alRechazar)alRechazar(x.pedido)}
      }).catch(function(){});
    })).then(function(){enCurso=false});
  }
  function vigilar(){ // cada 15 s durante 10 minutos, mientras la página siga abierta
    var n=0,t=setInterval(function(){if(++n>40||!leer().length)return clearInterval(t);revisar()},15000);
  }
  window.FVCompra={estado:estado,disparar:disparar,guardar:guardar,revisar:revisar,vigilar:vigilar,alAprobar:function(f){alAprobar=f},alRechazar:function(f){alRechazar=f}};
  window.addEventListener("load",function(){setTimeout(function(){revisar();if(leer().length)vigilar()},1500)});
  document.addEventListener("visibilitychange",function(){if(!document.hidden)revisar()});
})();
