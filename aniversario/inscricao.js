/* Campo fixo "Receba a programação": entra no corpo de todas as páginas, antes do rodapé.
   Uma linha por página: <script src="https://gnarlyeventos.com.br/aniversario/inscricao.js?v=3" defer></script>
   A pasta da página escolhe o título, a cor e as festas já marcadas. Os dados vão para o Worker cupons-niver
   (/inscrever), que guarda e repassa ao Brevo. Para não mostrar numa página: <body data-sem-inscricao>.
   Para pôr o formulário dentro de outro lugar (janela da Nostalgias): GnarlyInscricao.monta(elemento, "2000"). */
(function(){
"use strict";
if(window.__gnarlyInsc||document.body.hasAttribute("data-sem-inscricao"))return;window.__gnarlyInsc=1;
var BASE="https://cupons.gnarlyeventos.com.br",API=BASE+"/inscrever";
var FESTAS=[["antr","A Night To Remember"],["nostalgias","Nostalgias 2000"],["michael","Festa do Michael"],["lovatic","Lovatic"],["harry","Harry Styles"]];
/* cidades onde já fazemos festa: aparecem como opção ao tocar no campo da cidade */
var CIDADES=["São Paulo","Rio de Janeiro","Belo Horizonte","Americana","Baixada Santista","Balneário Camboriú","Belém","Brasília","Campinas","Curitiba","Florianópolis","Fortaleza","Goiânia","Juiz de Fora","Manaus","Maringá","Porto Alegre","Recife","Salvador","São José do Rio Preto","São Luís","Vila Velha"];
var pasta=(location.pathname.split("/").filter(Boolean)[0]||"inicio").toLowerCase();
if(pasta==="antr2k"&&/nostalgias/i.test(location.hash))pasta="2000";
/* por página: título, festas já marcadas e cor de destaque */
var PG={
  antr:{t:"Receba a programação da A Night To Remember",f:["antr"],c:"#6a2bd9"},
  antr2k:{t:"Receba a programação das festas",f:["antr","nostalgias"],c:"#6a2bd9"},
  "2000":{t:"Receba a programação da Nostalgias 2000",f:["nostalgias"],c:"#e6007e"},
  michael:{t:"Receba a programação da Festa do Michael",f:["michael"],c:"#8a6d1f"},
  lovatic:{t:"Receba a programação da Lovatic",f:["lovatic"],c:"#c2185b"},
  harry:{t:"Receba a programação da Festa do Harry Styles",f:["harry"],c:"#1f7a4d"},
  bloco:{t:"Receba a programação do bloco e das festas",f:["antr","nostalgias"],c:"#d7382f"},
  carnaval:{t:"Receba a programação do Carnaval e das festas",f:["antr","nostalgias"],c:"#d7382f"}
},GERAL={t:"Receba a programação das festas",f:[],c:"#1212f0"};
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
".gi-plana{max-width:none;margin:0;padding:0}.gi-plana .gi-caixa{border:0;box-shadow:none;border-radius:0;padding:8px 10px}"+
".gi-cid{position:relative}.gi-lista{position:absolute;z-index:5;left:0;right:0;top:100%;margin:4px 0 0;padding:4px;list-style:none;max-height:210px;overflow:auto;background:#fff;border:2px solid #111;border-radius:10px;box-shadow:0 4px 0 #111}"+
".gi-lista button{display:block;width:100%;text-align:left;font:inherit;font-weight:700;font-size:.95rem;padding:9px 10px;border:0;border-radius:7px;background:none;color:#111;cursor:pointer}.gi-lista button:hover,.gi-lista button:focus{background:#eee}"+
".gi-dica{margin:5px 0 0!important;font-size:.78rem!important;color:#444!important}"+
".gi-erro{margin:10px 0 0!important;font-weight:800;color:#b00020!important}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function sem(t){return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}
var onde=null;
function cidadeDaConexao(){return onde||(onde=fetch(BASE+"/onde").then(function(r){return r.json()}).then(function(j){return j&&j.cidade||""}).catch(function(){return ""}))}
function monta(alvo,chave,plana){
var P=PG[chave]||GERAL,origem=chave||"inicio";
var sec=document.createElement("section");sec.className="gi"+(plana?" gi-plana":"");sec.setAttribute("aria-label","Receber a programação por e-mail");sec.style.setProperty("--gi-cor",P.c);
sec.innerHTML='<div class="gi-caixa"><h2>'+esc(P.t)+'</h2><p>'+(P.f.length?'Datas novas e abertura de ingressos na sua cidade.':'Datas novas e abertura de ingressos, só das festas e da cidade que você escolher.')+'</p>'+
  '<form novalidate><label class="gi-r">Seu primeiro nome<input class="gi-nome" type="text" autocomplete="given-name" maxlength="30" style="margin-top:5px"></label>'+
  '<label class="gi-r">Seu e-mail<input class="gi-mail" type="email" inputmode="email" autocomplete="email" maxlength="120" style="margin-top:5px"></label>'+
  '<label class="gi-r">Sua cidade</label><div class="gi-cid"><input class="gi-cidade" type="text" autocomplete="off" maxlength="40" aria-label="Sua cidade" aria-autocomplete="list"><ul class="gi-lista" hidden></ul></div>'+
  '<p class="gi-dica">Toque para escolher uma cidade com festa ou digite a sua.</p>'+
  (P.f.length?'':'<label class="gi-r">Quais festas?</label><div class="gi-chips">'+FESTAS.map(function(f){return '<button type="button" data-f="'+f[0]+'" aria-pressed="false">'+esc(f[1])+'</button>'}).join("")+'<button type="button" data-f="todas" aria-pressed="false">Todas</button></div>')+
  '<p class="gi-erro" role="alert" hidden></p><button class="gi-ok" type="submit">Quero receber</button>'+
  '<small>Usamos seu nome e e-mail só para avisar das festas. Todo e-mail tem um link para sair quando quiser. <a href="https://gnarlyeventos.com.br/#politicas">Políticas</a></small></form></div>';
alvo(sec);
var $=function(q){return sec.querySelector(q)},erro=$(".gi-erro"),cid=$(".gi-cidade"),lista=$(".gi-lista"),mexeu=false;
/* cidade sugerida pela conexão; se vier errada, tocar no campo abre as cidades com festa, ou a pessoa digita */
cidadeDaConexao().then(function(c){if(c&&!cid.value&&!mexeu)cid.value=c});
function mostra(filtro){
  var f=sem(filtro||""),ops=CIDADES.filter(function(c){return !f||sem(c).indexOf(f)>=0});
  lista.innerHTML=ops.map(function(c){return '<li><button type="button">'+esc(c)+'</button></li>'}).join("");
  lista.hidden=!ops.length;
}
cid.addEventListener("focus",function(){try{cid.select()}catch(_){}mostra("")});
cid.addEventListener("click",function(){if(lista.hidden)mostra("")});
cid.addEventListener("input",function(){mexeu=true;mostra(cid.value)});
cid.addEventListener("keydown",function(e){if(e.key==="Escape")lista.hidden=true});
lista.addEventListener("mousedown",function(e){e.preventDefault()});
lista.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;mexeu=true;cid.value=b.textContent;lista.hidden=true});
cid.addEventListener("blur",function(){setTimeout(function(){lista.hidden=true},150)});
var chips=sec.querySelector(".gi-chips");
if(chips)chips.onclick=function(e){
  var b=e.target.closest("button");if(!b)return;
  var on=b.getAttribute("aria-pressed")!=="true",todos=chips.querySelectorAll("button");
  if(b.dataset.f==="todas"){for(var i=0;i<todos.length;i++)todos[i].setAttribute("aria-pressed",on)}
  else{b.setAttribute("aria-pressed",on);if(!on)chips.querySelector('[data-f="todas"]').setAttribute("aria-pressed","false")}
};
sec.querySelector("form").onsubmit=function(e){
  e.preventDefault();lista.hidden=true;
  var nome=$(".gi-nome").value.replace(/\s+/g," ").trim(),mail=$(".gi-mail").value.trim().toLowerCase(),cidade=cid.value.replace(/\s+/g," ").trim();
  var festas=chips?[].slice.call(chips.querySelectorAll('button[aria-pressed="true"]')).map(function(b){return b.dataset.f}).filter(function(f){return f!=="todas"}):P.f.slice();
  var msg=nome.length<2?"Escreva o seu primeiro nome.":!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)?"Confira o e-mail.":cidade.length<2?"Escreva a sua cidade.":!festas.length?"Escolha pelo menos uma festa.":"";
  if(msg){erro.textContent=msg;erro.hidden=false;return}
  erro.hidden=true;var ok=$(".gi-ok");ok.disabled=true;ok.textContent="Enviando…";
  var falha=function(t){erro.textContent=t||"Não deu para salvar agora. Tente de novo em instantes.";erro.hidden=false;ok.disabled=false;ok.textContent="Quero receber"};
  fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nome:nome,email:mail,cidade:cidade,festas:festas,origem:origem})})
    .then(function(r){return r.json().then(function(j){return {s:r.status,j:j||{}}})})
    .then(function(x){
      if(x.s!==200||!x.j.ok)return falha(x.s===429?"Muitas inscrições por aqui hoje. Tente amanhã.":"");
      var nomes=FESTAS.filter(function(f){return festas.indexOf(f[0])>=0}).map(function(f){return f[1]}).join(", ");
      sec.querySelector(".gi-caixa").innerHTML='<h2>Pronto, '+esc(nome)+'!</h2><p>Você vai receber no '+esc(mail)+' a programação de <b>'+esc(nomes)+'</b> em <b>'+esc(cidade)+'</b>.</p><small>Para sair, é só usar o link que vem em todo e-mail.</small>';
      try{if(window.gtag)gtag("event","inscricao_programacao",{pagina:origem,cidade:cidade,festas:festas.join(",")})}catch(_){}
    }).catch(function(){falha()});
};
return sec;
}
window.GnarlyInscricao={monta:function(el,chave){return monta(function(s){el.appendChild(s)},chave,true)}};
/* campo fixo da página */
var fixo=monta(function(s){var antes=document.querySelector("footer")||document.querySelector(".legal");if(antes&&antes.parentNode)antes.parentNode.insertBefore(s,antes);else document.body.appendChild(s)},pasta,false);
fixo.id="programacao";
})();
