/* Campo fixo "Receba a programação": entra no corpo de todas as páginas, antes do rodapé.
   Uma linha por página: <script src="https://gnarlyeventos.com.br/aniversario/inscricao.js?v=1" defer></script>
   A pasta da página escolhe o título, a cor e as festas já marcadas. Os dados vão para o Worker cupons-niver
   (/inscrever), que guarda e repassa ao Brevo. Para não mostrar numa página: <body data-sem-inscricao>. */
(function(){
"use strict";
if(window.__gnarlyInsc||document.body.hasAttribute("data-sem-inscricao"))return;window.__gnarlyInsc=1;
var API="https://cupons.gnarlyeventos.com.br/inscrever";
var FESTAS=[["antr","A Night To Remember"],["nostalgias","Nostalgias 2000"],["michael","Festa do Michael"],["lovatic","Lovatic"],["harry","Harry Styles"]];
var CIDADES=["São Paulo","Rio de Janeiro","Belo Horizonte","Porto Alegre","Baixada Santista","Juiz de Fora","Curitiba","Brasília","Campinas","São José do Rio Preto"];
var pasta=(location.pathname.split("/").filter(Boolean)[0]||"inicio").toLowerCase();
if(pasta==="antr2k"&&/nostalgias/i.test(location.hash))pasta="2000";
/* por página: título, festas já marcadas e cor de destaque */
var P={
  antr:{t:"Receba a programação da A Night To Remember",f:["antr"],c:"#6a2bd9"},
  antr2k:{t:"Receba a programação das festas",f:["antr","nostalgias"],c:"#6a2bd9"},
  "2000":{t:"Receba a programação da Nostalgias 2000",f:["nostalgias"],c:"#e6007e"},
  michael:{t:"Receba a programação da Festa do Michael",f:["michael"],c:"#8a6d1f"},
  lovatic:{t:"Receba a programação da Lovatic",f:["lovatic"],c:"#c2185b"},
  harry:{t:"Receba a programação da Festa do Harry Styles",f:["harry"],c:"#1f7a4d"},
  bloco:{t:"Receba a programação do bloco e das festas",f:["antr","nostalgias"],c:"#d7382f"},
  carnaval:{t:"Receba a programação do Carnaval e das festas",f:["antr","nostalgias"],c:"#d7382f"}
}[pasta]||{t:"Receba a programação das festas",f:[],c:"#1212f0"};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var css=".gi{box-sizing:border-box;max-width:560px;margin:28px auto;padding:0 14px;font-family:inherit;text-align:left}"+
".gi *{box-sizing:border-box}"+
".gi-caixa{background:#fff;color:#111;border:3px solid #111;border-radius:18px;padding:18px 16px 16px;box-shadow:0 5px 0 #111}"+
".gi h2{margin:0 0 4px;font:900 1.3rem/1.15 inherit;color:#111;text-transform:none;letter-spacing:0;text-shadow:none}"+
".gi p{margin:0 0 6px;font-size:.98rem;line-height:1.4;color:#222}"+
".gi label.gi-r{display:block;font-weight:800;font-size:.84rem;margin:11px 0 5px;color:#111}"+
".gi input[type=text],.gi input[type=email],.gi select{display:block;width:100%;font:inherit;font-size:16px;font-weight:600;padding:11px 12px;border:2px solid #111;border-radius:10px;background:#fff;color:#111;appearance:auto}"+
".gi-chips{display:flex;flex-wrap:wrap;gap:7px}"+
".gi-chips button{font:inherit;font-weight:800;font-size:.86rem;padding:8px 12px;border:2px solid #111;border-radius:999px;background:#fff;color:#111;cursor:pointer}"+
".gi-chips button[aria-pressed=true]{background:var(--gi-cor);border-color:var(--gi-cor);color:#fff}"+
".gi-ok{display:block;width:100%;margin-top:14px;font:inherit;font-weight:900;font-size:1rem;padding:14px;border:0;border-radius:12px;background:#111;color:#fff;cursor:pointer}"+
".gi-ok[disabled]{opacity:.6}"+
".gi small{display:block;margin-top:9px;font-size:.76rem;line-height:1.4;color:#444}.gi small a{color:#111;font-weight:800}"+
".gi-erro{margin:10px 0 0!important;font-weight:800;color:#b00020!important}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var sec=document.createElement("section");sec.className="gi";sec.id="programacao";sec.setAttribute("aria-label","Receber a programação por e-mail");sec.style.setProperty("--gi-cor",P.c);
sec.innerHTML='<div class="gi-caixa"><h2>'+esc(P.t)+'</h2><p>Datas novas e abertura de ingressos, só das festas e da cidade que você escolher.</p>'+
  '<form novalidate><label class="gi-r" for="gi-nome">Seu primeiro nome</label><input id="gi-nome" type="text" autocomplete="given-name" maxlength="30">'+
  '<label class="gi-r" for="gi-mail">Seu e-mail</label><input id="gi-mail" type="email" inputmode="email" autocomplete="email" maxlength="120">'+
  '<label class="gi-r" for="gi-cid">Sua cidade</label><select id="gi-cid"><option value="">Escolha a cidade</option>'+CIDADES.map(function(c){return '<option>'+esc(c)+'</option>'}).join("")+'<option value="outra">Outra cidade</option></select>'+
  '<input id="gi-outra" type="text" maxlength="40" placeholder="Qual cidade?" aria-label="Qual cidade?" style="display:none;margin-top:8px">'+
  '<label class="gi-r">Quais festas?</label><div class="gi-chips">'+FESTAS.map(function(f){return '<button type="button" data-f="'+f[0]+'" aria-pressed="'+(P.f.indexOf(f[0])>=0)+'">'+esc(f[1])+'</button>'}).join("")+'<button type="button" data-f="todas" aria-pressed="false">Todas</button></div>'+
  '<p class="gi-erro" role="alert" hidden></p><button class="gi-ok" type="submit">Quero receber</button>'+
  '<small>Usamos seu e-mail só para avisar das festas que você escolheu. Todo e-mail tem um link para sair quando quiser. <a href="https://gnarlyeventos.com.br/#politicas">Políticas</a></small></form></div>';
var antes=document.querySelector("footer")||document.querySelector(".legal");
if(antes&&antes.parentNode)antes.parentNode.insertBefore(sec,antes);else document.body.appendChild(sec);
var $=function(q){return sec.querySelector(q)},erro=$(".gi-erro");
$("#gi-cid").onchange=function(){$("#gi-outra").style.display=this.value==="outra"?"block":"none"};
sec.querySelector(".gi-chips").onclick=function(e){
  var b=e.target.closest("button");if(!b)return;
  var on=b.getAttribute("aria-pressed")!=="true",todos=sec.querySelectorAll(".gi-chips button");
  if(b.dataset.f==="todas"){for(var i=0;i<todos.length;i++)todos[i].setAttribute("aria-pressed",on)}
  else{b.setAttribute("aria-pressed",on);if(!on)sec.querySelector('[data-f="todas"]').setAttribute("aria-pressed","false")}
};
sec.querySelector("form").onsubmit=function(e){
  e.preventDefault();
  var nome=$("#gi-nome").value.replace(/\s+/g," ").trim(),mail=$("#gi-mail").value.trim().toLowerCase();
  var cid=$("#gi-cid").value==="outra"?$("#gi-outra").value.replace(/\s+/g," ").trim():$("#gi-cid").value;
  var festas=[].slice.call(sec.querySelectorAll('.gi-chips button[aria-pressed="true"]')).map(function(b){return b.dataset.f}).filter(function(f){return f!=="todas"});
  var msg=nome.length<2?"Escreva o seu nome.":!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)?"Confira o e-mail.":cid.length<2?"Escolha a sua cidade.":!festas.length?"Escolha pelo menos uma festa.":"";
  if(msg){erro.textContent=msg;erro.hidden=false;return}
  erro.hidden=true;var ok=$(".gi-ok");ok.disabled=true;ok.textContent="Enviando…";
  var falha=function(t){erro.textContent=t||"Não deu para salvar agora. Tente de novo em instantes.";erro.hidden=false;ok.disabled=false;ok.textContent="Quero receber"};
  fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nome:nome,email:mail,cidade:cid,festas:festas,origem:pasta})})
    .then(function(r){return r.json().then(function(j){return {s:r.status,j:j||{}}})})
    .then(function(x){
      if(x.s!==200||!x.j.ok)return falha(x.s===429?"Muitas inscrições por aqui hoje. Tente amanhã.":"");
      var nomes=FESTAS.filter(function(f){return festas.indexOf(f[0])>=0}).map(function(f){return f[1]}).join(", ");
      sec.querySelector(".gi-caixa").innerHTML='<h2>Pronto, '+esc(nome)+'!</h2><p>Você vai receber no '+esc(mail)+' a programação de <b>'+esc(nomes)+'</b> em <b>'+esc(cid)+'</b>.</p><small>Para sair, é só usar o link que vem em todo e-mail.</small>';
      try{if(window.gtag)gtag("event","inscricao_programacao",{pagina:pasta,cidade:cid,festas:festas.join(",")})}catch(_){}
    }).catch(function(){falha()});
};
})();
