// perfil.js — Sistema de cuentas personales · Felipe Vergel Arte en Vidrio
(function(){
'use strict';
const SK='fv_perfil', SH='fv_historial_pedidos';
const get=()=>{try{return JSON.parse(localStorage.getItem(SK)||'null')}catch(e){return null}};
const set=d=>{try{localStorage.setItem(SK,JSON.stringify(d))}catch(e){}};
const getHist=()=>{try{return JSON.parse(localStorage.getItem(SH)||'[]')}catch(e){return[]}};
const fmt=n=>n!=null?new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n):'—';
const fmtD=s=>{try{return new Date(/^\d{4}-\d\d-\d\d$/.test(s)?s+'T12:00':s).toLocaleDateString('es-CO',{year:'numeric',month:'long',day:'numeric'})}catch(e){return s||''}};
// Escapa texto antes de meterlo en una plantilla HTML. El nombre y la foto
// vienen de la cuenta de Google del visitante y el historial vive en
// localStorage: son datos de fuera, no se pegan crudos en innerHTML.
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
function ini(n,e){if(n){const p=n.trim().split(/\s+/);return p.length>=2?(p[0][0]+p[1][0]).toUpperCase():p[0].slice(0,2).toUpperCase()}return(e||'?')[0].toUpperCase()}
function aBg(e){let h=0;for(let i=0;i<(e||'').length;i++)h=(h<<5)-h+e.charCodeAt(i)|0;return['#8A391B','#572932','#7a4b32','#5a4a4a','#855b4a'][Math.abs(h)%5]}

// ── CSS ──────────────────────────────────────────────────────
function injectCSS(){
  if(document.getElementById('fvPerfilCSS'))return;
  const s=document.createElement('style');
  s.id='fvPerfilCSS';
  s.textContent=`
#fvPerfilPanel{position:fixed;inset:0;z-index:400;pointer-events:none}
#fvPerfilPanel.open{pointer-events:auto}
#fvPOverlay{position:absolute;inset:0;background:rgba(26,35,34,.52);opacity:0;transition:opacity .3s;cursor:pointer}
#fvPerfilPanel.open #fvPOverlay{opacity:1}
#fvPDrawer{position:absolute;top:0;right:0;bottom:0;width:min(390px,100%);background:var(--crema,#FAF4ED);display:flex;flex-direction:column;transform:translateX(110%);transition:transform .38s cubic-bezier(.4,0,.2,1);box-shadow:-20px 0 60px -16px rgba(26,35,34,.22);z-index:1}
#fvPerfilPanel.open #fvPDrawer{transform:translateX(0)}
#fvPClose{position:absolute;top:14px;right:14px;z-index:3;width:44px;height:44px;border-radius:50%;background:rgba(43,33,27,.55);border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--crema);padding:0}
#fvPClose:hover{background:var(--verde-dark)}
#fvPClose svg{width:18px;height:18px}
#fvPBody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#fvPBody::-webkit-scrollbar{display:none}
#fvPDrawer{font-family:'Jost',sans-serif;color:var(--tinta)}
.fvp-top{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:250px;padding:72px 24px 24px;background:var(--verde-dark);color:var(--crema);overflow:hidden}
.fvp-top>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.fvp-top::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(43,33,27,.12) 0%,rgba(43,33,27,.62) 48%,rgba(43,33,27,.96) 100%)}
.fvp-top>div{position:relative;z-index:1}
.fvp-eti{font-size:var(--t-xs);letter-spacing:var(--track-ui);text-transform:uppercase;font-weight:500}
.fvp-top .fvp-eti{color:var(--crema-rosa)}
.fvp-name{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:34px;line-height:1.08;margin:6px 0 8px;overflow-wrap:anywhere}
.fvp-email,.fvp-since{font-size:var(--t-sm);line-height:1.5;color:var(--crema-2);overflow-wrap:anywhere}
.fvp-sec{padding:26px 24px;border-bottom:1px solid var(--linea)}
.fvp-sec-t{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:26px;line-height:1.1;margin:0 0 14px;color:var(--verde-dark)}
.fvp-pct{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:26px;line-height:1.15;color:var(--verde-dark);margin:0 0 14px}
.fvp-pct b{font-weight:600;font-size:46px;line-height:1;color:var(--verde)}
.fvp-code{padding:14px 16px;border:1px solid var(--linea);border-radius:var(--radius-sm);background:#fff;font-weight:600;font-size:18px;letter-spacing:.04em;color:var(--verde-dark);text-align:center;user-select:all}
.fvp-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;padding:12px 20px;border-radius:var(--radius-sm);border:1px solid var(--verde);background:var(--verde);color:#fff;font-family:'Jost',sans-serif;font-size:var(--t-sm);font-weight:500;letter-spacing:var(--track-ui);text-transform:uppercase;text-decoration:none;cursor:pointer;transition:background .2s}
.fvp-btn:hover{background:var(--verde-dark);border-color:var(--verde-dark)}
.fvp-code+.fvp-btn{margin-top:10px}
.fvp-btn-2{background:transparent;color:var(--verde-dark);border-color:var(--verde-dark)}
.fvp-btn-2:hover{color:#fff}
.fvp-nota{font-size:var(--t-sm);line-height:1.55;color:var(--tinta-soft);margin:12px 0 0}
.fvp-nota:first-of-type{margin-top:0}
.fvp-code~.fvp-nota{margin-top:12px}
.fvp-order{padding:16px 0;border-top:1px solid var(--linea)}
.fvp-order:last-child{padding-bottom:0}
.fvp-ofila{display:flex;align-items:baseline;justify-content:space-between;gap:14px}
.fvp-oitems{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:21px;line-height:1.2;color:var(--verde-dark)}
.fvp-ototal{font-size:var(--t-md);font-weight:500;color:var(--verde-dark);white-space:nowrap}
.fvp-odet{font-size:var(--t-sm);line-height:1.5;color:var(--tinta-soft);margin-top:4px;overflow-wrap:anywhere}
.fvp-odet b{font-weight:500;color:var(--verde)}
.fvp-pie{padding:24px 24px calc(28px + env(safe-area-inset-bottom,0px))}
/* Nav button — todas las páginas */
#navProfile{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;border:1.5px solid var(--linea,#E8DDD0);background:var(--crema,#FAF4ED);cursor:pointer;transition:all .25s;padding:0;flex-shrink:0;color:var(--tinta-soft,#6B5F5A)}
#navProfile:hover{border-color:var(--cobre,#C66E4E);background:var(--crema-2,#F5E8D8)}
/* index.html: hero transparente */
.nav:not(.scrolled) #navProfile{border-color:rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:rgba(255,255,255,.9)}
.nav:not(.scrolled) #navProfile:hover{background:rgba(255,255,255,.2);border-color:rgba(255,255,255,.55)}
  `;
  document.head.appendChild(s);
}

// ── Panel HTML ───────────────────────────────────────────────
function injectPanel(){
  if(document.getElementById('fvPerfilPanel'))return;
  const d=document.createElement('div');
  d.id='fvPerfilPanel';
  d.innerHTML=
    `<div id="fvPOverlay"></div>`+
    `<div id="fvPDrawer" role="dialog" aria-label="Mi perfil">`+
      `<button id="fvPClose" aria-label="Cerrar perfil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`+
      `<div id="fvPBody"></div>`+
    `</div>`;
  document.body.appendChild(d);
  document.getElementById('fvPOverlay').addEventListener('click',close);
  document.getElementById('fvPClose').addEventListener('click',close);
}

// ── Open / Close ─────────────────────────────────────────────
function open(){
  const p=document.getElementById('fvPerfilPanel');
  if(!p)return;
  p.classList.add('open');
  document.body.style.overflow='hidden';
  const perfil=get();
  document.getElementById('fvPBody').innerHTML=perfil?buildIn(perfil):buildOut();
  if(perfil)wireIn();else wireOut();
}
function close(){
  const p=document.getElementById('fvPerfilPanel');
  if(!p)return;
  p.classList.remove('open');
  document.body.style.overflow='';
}

// ── Build HTML: logged in ────────────────────────────────────
const FOTO='<img src="img/lampara-triada/hero-720.webp" alt="" decoding="async">';
function buildCodigo(p){
  const t='<h3 class="fvp-sec-t">Tu código de descuento</h3>',c=p.codigoDescuento||'';
  if(p.verificado&&p.usado)return t+'<p class="fvp-nota">Ya lo usaste en una compra. Gracias por tener una pieza hecha en el taller.</p>';
  // Solo se muestra lo que confirmó el servidor. Una cuenta guardada antes se vuelve a abrir para traer lo real.
  if(!p.verificado||!c)return t+'<p class="fvp-nota" style="margin-bottom:16px">Entra de nuevo para ver tu código y tus pedidos.</p>'+(document.getElementById('clubOverlay')||window.fvCirculo?'<button type="button" class="fvp-btn" id="fvPOpenClub">Entrar a mi cuenta</button>':'<a href="/index.html" class="fvp-btn">Ir al inicio</a>');
  const pct=p.pct||Number((/^FV(10|15|20)-/.exec(c)||[])[1])||10;
  return `<p class="fvp-pct"><b>${pct}&#8239;%</b> de descuento</p>
    <div class="fvp-code" id="fvPCode">${esc(c)}</div>
    <button type="button" class="fvp-btn" id="fvPCopy">Copiar código</button>
    <p class="fvp-nota">${pct===10?'Para una sola compra. Se suma al 4&#8239;% por pagar con transferencia.':'Sirve para una sola compra y no se suma a otros descuentos.'}</p>`;
}
function buildIn(p){
  // Los pedidos de la cuenta mandan; los de este navegador solo completan los que aún no llegan allá.
  const propios=Array.isArray(p.pedidos)?p.pedidos:[];
  const hist=propios.concat(getHist().slice().reverse().filter(o=>!propios.some(x=>x.ref===o.ref))).slice(0,5);
  const pagado=e=>e==='APROBADO'||e==='APPROVED';
  const ordersHTML=hist.length===0
    ?`<p class="fvp-nota" style="margin-bottom:16px">Aún no tienes pedidos.</p><a href="index.html#catalogo" class="fvp-btn fvp-btn-2" id="fvPVer">Ver las piezas</a>`
    :hist.map(o=>`<div class="fvp-order"><div class="fvp-ofila"><span class="fvp-oitems">${(o.items||[]).map(i=>esc(i.name)+(i.qty>1?' × '+esc(i.qty):'')).join(', ')}</span><span class="fvp-ototal">${esc(fmt(o.total))}</span></div><div class="fvp-odet"><b>${propios.includes(o)?esc(o.estado):pagado(o.estado)?'Pago aprobado':'Por confirmar'}</b> · ${esc(fmtD(o.fecha))}</div><div class="fvp-odet">Pedido ${esc(o.ref)}</div></div>`).join('');
  return `
  <div class="fvp-top">${FOTO}<div>
    <div class="fvp-eti">Círculo Felipe Vergel</div>
    <h2 class="fvp-name">${esc(p.nombre||'Coleccionista')}</h2>
    <div class="fvp-email">${esc(p.email)}</div>
    ${p.desde?`<div class="fvp-since">Miembro desde ${esc(fmtD(p.desde))}</div>`:''}
  </div></div>
  <div class="fvp-sec">${buildCodigo(p)}</div>
  <div class="fvp-sec"><h3 class="fvp-sec-t">Mis pedidos</h3>${ordersHTML}</div>
  <div class="fvp-pie"><button type="button" class="fvp-btn fvp-btn-2" id="fvPLogout">Cerrar sesión</button></div>`;
}

// ── Build HTML: not logged in ────────────────────────────────
function buildOut(){
  const isIndex=!!document.getElementById('clubOverlay');
  return `
  <div class="fvp-top">${FOTO}<div><div class="fvp-eti">Círculo Felipe Vergel</div><h2 class="fvp-name">Únete al Círculo</h2></div></div>
  <div class="fvp-sec">
    <p class="fvp-nota bf-solo">Black Friday: toda la tienda tiene 15&#8239;%. Únete con tu nombre y correo y recibe <strong>20&#8239;% de descuento</strong> para una compra (no se acumulan).</p>
    <p class="fvp-nota bf-no">Recibe 10&#8239;% en tu primera compra y entérate antes que nadie de las piezas nuevas.</p>
    <p style="margin:18px 0 0">${isIndex||window.fvCirculo
      ?`<button type="button" class="fvp-btn" id="fvPOpenClub">Unirme al Círculo</button>`
      :`<a href="index.html" class="fvp-btn">Ir al inicio</a>`}</p>
    <p class="fvp-nota">¿Ya eres miembro? Tu código está en el correo que te enviamos al unirte.</p>
  </div>`;
}

// ── Wire events (logged in) ──────────────────────────────────
function wireIn(){
  const cb=document.getElementById('fvPCopy');
  if(cb) cb.addEventListener('click',function(){
    const code=document.getElementById('fvPCode').textContent;
    const listo=()=>{cb.textContent='Copiado';setTimeout(()=>{cb.textContent='Copiar código'},2200)};
    const aMano=()=>{const ta=document.createElement('textarea');ta.value=code;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);if(ok)listo()};
    if(navigator.clipboard)navigator.clipboard.writeText(code).then(listo,aMano);else aMano();
  });
  const vr=document.getElementById('fvPVer');
  if(vr) vr.addEventListener('click',close);
  wireOut();
  const lb=document.getElementById('fvPLogout');
  if(lb) lb.addEventListener('click',()=>{
    if(confirm('¿Cerrar sesión? Tu historial de pedidos se conservará en este dispositivo.')){
      try{localStorage.removeItem(SK)}catch(e){}
      close();
      renderBtn(null);
    }
  });
}
// ── Wire events (not logged in) ──────────────────────────────
function wireOut(){
  const oc=document.getElementById('fvPOpenClub');
  if(oc) oc.addEventListener('click',()=>{
    close();
    const co=document.getElementById('clubOverlay');
    if(co){try{sessionStorage.removeItem('fv_club_seen')}catch(e){}; setTimeout(()=>co.classList.add('show'),250);}
    else if(window.fvCirculo&&window.fvCirculo.abrir)setTimeout(()=>window.fvCirculo.abrir(),250);
  });
}

// ── Nav button ───────────────────────────────────────────────
function renderBtn(perfil){
  const btn=document.getElementById('navProfile');
  if(!btn)return;
  if(perfil){
    const bg=aBg(perfil.email), in2=ini(perfil.nombre,perfil.email);
    btn.innerHTML=perfil.avatar
      ?`<img src="${esc(perfil.avatar)}" alt="${esc(perfil.nombre||'')}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;display:block;border:2px solid var(--crema-rosa,#F3CFB3)">`
      :`<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:${bg};color:#fff;font-size:max(11px,var(--minimo,0px));font-weight:800;font-family:'Jost',sans-serif">${esc(in2)}</span>`;
    btn.title=perfil.nombre||perfil.email;
    btn.setAttribute('aria-label','Mi perfil — '+(perfil.nombre||perfil.email));
  }else{
    btn.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    btn.title='Únete al Círculo';
    btn.setAttribute('aria-label','Únete al Círculo de coleccionistas');
  }
}

// ── Init ─────────────────────────────────────────────────────
function init(){
  injectCSS();
  injectPanel();
  renderBtn(get());
  const btn=document.getElementById('navProfile');
  if(btn) btn.addEventListener('click',()=>{
    const p=get();
    if(p){open();return;}
    const co=document.getElementById('clubOverlay');
    if(co){try{sessionStorage.removeItem('fv_club_seen')}catch(e){}; co.classList.add('show');}
    else open();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
}

// ── Public API ───────────────────────────────────────────────
window.FVPerfil={
  save(data){
    const ex=get();
    const m=Object.assign({},ex||{},data);
    if(m.email)m.email=m.email.toLowerCase().trim();
    // Otro correo = otra cuenta: no hereda código, fecha ni pedidos del anterior.
    if(ex&&ex.email&&m.email!==ex.email)return set(Object.assign({},data,{email:m.email})),renderBtn(get());
    if(m.email&&!m.codigoDescuento){
      try{const c=localStorage.getItem('fv_club_codigo_'+m.email);if(c)m.codigoDescuento=c;}catch(e){}
    }
    set(m);renderBtn(m);
  },
  // Respuesta del servidor al entrar con Google: es la información real de la cuenta.
  desdeServidor(j){
    set({nombre:j.nombre||'',email:String(j.email||'').toLowerCase(),avatar:j.avatar||'',metodoLogin:'google',codigoDescuento:j.codigo||'',pct:j.pct||0,usado:!!j.usado,desde:j.desde||'',pedidos:j.pedidos||null,verificado:true});
    renderBtn(get());
  },
  get,
  addOrder(order){
    try{const h=getHist();h.push(order);localStorage.setItem(SH,JSON.stringify(h.slice(-20)));}catch(e){}
  },
  open,close
};

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();
})();
