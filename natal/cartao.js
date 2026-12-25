/* Cartão da promoção de Natal (só 25/12/2026).
   Entra na página inicial e nas páginas das festas com uma linha:
   <script src="https://gnarlyeventos.com.br/natal/cartao.js?v=1" data-natal="antr" defer></script>
   data-natal: "" (inicial), antr, antr2k, michael ou lovatic.
   Some sozinho à meia-noite de 25 para 26/12. Depois disso, pode apagar este arquivo e as linhas. */
(function(){
  "use strict";
  var FIM=Date.parse("2026-12-26T00:00:00-03:00");
  if(Date.now()>=FIM)return;
  var eu=document.currentScript, onde=((eu&&eu.getAttribute("data-natal"))||"").toLowerCase();

  var css=""+
  ".nc{position:relative;display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:19px 13px 13px;border:3px solid #062b15;border-radius:14px;"+
    "background:#0c6b34;color:#fff;text-decoration:none;text-align:left;line-height:1.15;box-shadow:4px 4px 0 #062b15;overflow:hidden;-webkit-tap-highlight-color:transparent}"+
  ".nc::before{content:\"\";position:absolute;left:0;right:0;top:0;height:8px;background:repeating-linear-gradient(135deg,#d0142c 0 14px,#fff 14px 22px,#d0142c 22px 36px,#fff 36px 44px)}"+
  ".nc:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #062b15}"+
  ".nc svg{flex:none;width:40px;height:40px}"+
  ".nc .nc-t{flex:1;min-width:0}"+
  ".nc small{display:block;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#ffe27a}"+
  ".nc b{display:block;margin-top:3px;font-size:clamp(17px,5.1vw,22px);font-weight:900;color:#fff}"+
  ".nc em{display:block;margin-top:4px;font-style:normal;font-size:15px;font-weight:700;color:#fff}"+
  ".nc i{flex:none;font-style:normal;font-size:15px;font-weight:900;padding:9px 12px;border:2.5px solid #062b15;border-radius:999px;background:#fff;color:#a30f22;box-shadow:2px 2px 0 #062b15;white-space:nowrap}"+
  ".nc-li{grid-column:1/-1;list-style:none}"+
  ".nc.nc-antr{margin-top:20px}"+
  ".nc.nc-michael{margin-top:14px}"+
  /* Michael: entra junto com a animação de abertura da página, depois da "Próxima festa" */
  ".abrindo .nc.nc-michael{animation:sobe .7s cubic-bezier(.2,.7,.2,1) .8s both}"+
  ".nc.nc-lovatic{margin:0 0 14px}"+
  ".nc.nc-antr2k{max-width:420px;flex:none}"+
  ".nc.nc-janela{margin:12px 12px 4px;width:auto;max-width:none}"+
  "@media (max-width:359px){.nc{gap:9px;padding-inline:10px}.nc svg{width:32px;height:32px}.nc em{font-size:14px}.nc i{padding:8px 10px;font-size:14px}}";

  var PRESENTE='<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#062b15" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+
    '<path d="M32 20c-4-12-18-12-16-3 1 5 9 4 16 3zM32 20c4-12 18-12 16-3-1 5-9 4-16 3z" fill="#ffe27a"/>'+
    '<path d="M8 20h48v12H8z" fill="#d0142c"/><path d="M12 32h40v26H12z" fill="#e8283f"/>'+
    '<path d="M27 20h10v38H27z" fill="#ffe27a"/></g></svg>';

  function cartao(festa){
    var a=document.createElement("a");
    a.className="nc nc-"+(onde||"inicial");
    a.href="/natal/"+(festa?"?e="+festa:"");
    a.setAttribute("aria-label","Promoção de Natal: 25% de desconto na pista, só hoje, 25/12. Ver as festas.");
    a.innerHTML=PRESENTE+'<span class="nc-t"><small>Só hoje, 25/12</small><b>Promoção de Natal</b><em>25% de desconto na pista</em></span><i>Ver ›</i>';
    a.addEventListener("click",function(){
      try{if(window.gtag)window.gtag("event","clique_natal",{origem:onde||"inicial"})}catch(_){}
    });
    return a;
  }

  function por(){
    if(document.querySelector(".nc"))return;
    var q=function(s){return document.querySelector(s)}, a, alvo;
    if(onde===""){
      var ul=q(".atalhos");if(!ul)return;
      var li=document.createElement("li");li.className="largo nc-li";li.appendChild(cartao(""));
      alvo=q(".atalho.bloco");alvo=alvo&&alvo.parentNode;
      if(alvo&&alvo.parentNode===ul)ul.insertBefore(li,alvo);else ul.insertBefore(li,ul.firstChild);
    }else if(onde==="antr"){
      alvo=q("#bloco-cta")||q("#agenda");if(!alvo)return;
      alvo.parentNode.insertBefore(cartao("antr"),alvo);
    }else if(onde==="antr2k"){
      /* área de trabalho: o link acompanha a festa escolhida (ANTR ou Nostalgias) */
      alvo=q("#icons");var desk=q("#desk");if(!alvo||!desk)return;
      a=cartao("antr2k");
      a.addEventListener("click",function(){
        var f=desk.getAttribute("data-festa");
        a.href="/natal/?e="+(f==="nost"?"2000":f==="antr"?"antr":"antr2k");
      },true);
      alvo.parentNode.insertBefore(a,alvo);
      /* e no alto da janela de ingressos, que abre por cima da área de trabalho */
      var jan=q("#windows");
      if(jan){
        var naJanela=function(){
          if(Date.now()>=FIM)return;
          [].forEach.call(jan.querySelectorAll(".ev-list"),function(ul){
            var antes=ul.previousElementSibling;
            if(antes&&antes.classList.contains("nc"))return;
            var f=desk.getAttribute("data-festa"), c=cartao(f==="antr"?"antr":"2000");
            c.className="nc nc-janela";ul.parentNode.insertBefore(c,ul);
          });
        };
        new MutationObserver(naJanela).observe(jan,{childList:true,subtree:true});naJanela();
      }
    }else if(onde==="michael"){
      alvo=q(".palco .proxima");if(!alvo)return;
      alvo.parentNode.insertBefore(cartao("michael"),alvo.nextSibling);
    }else if(onde==="lovatic"){
      alvo=q("#show .setlist");if(!alvo)return;
      alvo.parentNode.insertBefore(cartao("lovatic"),alvo);
    }else return;
    var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
    /* página aberta na virada do dia: o cartão sai sozinho */
    setTimeout(function(){[].forEach.call(document.querySelectorAll(".nc"),function(c){var p=c.parentNode;(p.classList&&p.classList.contains("nc-li")?p:c).remove()})},Math.min(FIM-Date.now(),2147483647));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",por);else por();
})();
