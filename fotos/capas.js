/* Capas dos álbuns de fotos nas páginas das festas.
   Uso: <div data-capas="antr"></div> (antr, nostalgias, michael, lovatic ou harry) + este arquivo.
   Lê fotos/albuns.json (montado pelo robô, scripts/facebook.mjs) e põe uma grade com os álbuns mais recentes
   (3 por linha, 9 no total; data-capas-max="6" muda a quantidade). Cada prévia abre a galeria daquele álbum em /fotos/.
   Cores e fontes vêm da página; a moldura se ajusta no style do próprio <div>:
   --gc-vao (espaço entre as prévias), --gc-raio (cantos), --gc-borda, --gc-moldura (respiro em volta da foto),
   --gc-fundo (cor da moldura) e --gc-sombra. */
(function(){
"use strict";
var eu=document.currentScript,PAG=new URL("./",eu&&eu.src?eu.src:"https://gnarlyeventos.com.br/fotos/capas.js").href;
/* no endereço de teste o robô não roda: os dados vêm da branch onde o teste do robô guarda o resultado */
var DADOS=/^teste\./.test(location.hostname)?"https://raw.githubusercontent.com/gnarly-eventos/site/fotos-teste-dados/":PAG;
var ALB=null,pedido=null;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var st=document.createElement("style");
st.textContent=".gc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gc-vao,8px);margin:0;padding:0}"+
".gc a{display:block;min-width:0;text-decoration:none;color:inherit;text-align:left;border:0;padding:0;background:none;box-shadow:none}"+
".gc img{display:block;box-sizing:border-box;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;border-radius:var(--gc-raio,8px);border:var(--gc-borda,0);padding:var(--gc-moldura,0);background:var(--gc-fundo,rgba(128,128,128,.25));box-shadow:var(--gc-sombra,none);transition:transform .15s}"+
".gc a:hover img,.gc a:focus-visible img{transform:scale(1.03)}"+
".gc b{display:block;margin:7px 0 0;font-size:14px;line-height:1.15;font-weight:800;letter-spacing:0;text-transform:none;overflow-wrap:anywhere}"+
".gc small{display:block;margin-top:2px;font-size:12px;line-height:1.2;font-weight:600;opacity:.8;letter-spacing:0;text-transform:none}";
document.head.appendChild(st);
function carrega(){
  return pedido||(pedido=fetch(DADOS+"albuns.json?v="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    ALB=(d.albuns||[]).slice().sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
  }).catch(function(){ALB=[]}));
}
function enche(el){
  var k=el.getAttribute("data-capas");
  if(k==="2000"||k==="nost")k="nostalgias";
  var l=ALB.filter(function(a){return a.f.indexOf(k)>=0&&a.capa});
  if(!l.length){el.hidden=true;return}
  var e=k==="nostalgias"?"2000":k;
  var max=+el.getAttribute("data-capas-max")||9;
  el.innerHTML='<div class="gc">'+l.slice(0,max).map(function(a){
    var novo=l.some(function(x){return x.c===a.c&&x.d.slice(5)===a.d.slice(5)&&x.d>a.d});
    var dm=a.d.slice(8,10)+"-"+a.d.slice(5,7)+(novo?"-"+a.d.slice(2,4):"");
    return '<a href="'+PAG+'?e='+e+'/'+a.c+'/'+dm+'" data-capa="'+a.id+'"><img src="'+esc(a.capa)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="300" height="400" onerror="this.style.visibility=\'hidden\'"><b>'+esc(a.cn)+'</b><small>'+a.d.slice(8,10)+'/'+a.d.slice(5,7)+'/'+a.d.slice(0,4)+'</small></a>';
  }).join("")+'</div>';
}
function procura(){
  var els=[].slice.call(document.querySelectorAll("[data-capas]:not([data-capas-ok])"));
  if(!els.length)return;
  els.forEach(function(el){el.setAttribute("data-capas-ok","")});
  carrega().then(function(){els.forEach(enche)});
}
procura();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",procura);
try{new MutationObserver(procura).observe(document.documentElement,{childList:true,subtree:true})}catch(_){}
})();
