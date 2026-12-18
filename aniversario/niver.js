/* Fluxo de aniversariante da Gnarly Eventos: um só para todas as páginas.
   Escolhe a data, pergunta o mês e mostra preço, regras e o link de aniversariante.
   As regras e os textos ficam AQUI; cada página só dá o visual, pelas classes nv-*.
   Os links de cada evento ficam em links.json (nesta pasta).

   Uso:  GnarlyNiver.monta({
           alvo: elemento, eventos: [{id, nome, cidade, ini, url, selo, sub, festaNome}],
           festaNome: "Festa do Michael Jackson", whats: "5511957293333",
           linksUrl: ".../aniversario/links.json", pergunta: "Qual festa?",
           classes: {btn:"", pri:"", zap:""}, track: function(evento, dados){}, depois: function(){} }) */
window.GnarlyNiver=(function(){
"use strict";
var TZ="America/Sao_Paulo",cache={};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(d,o){o.timeZone=TZ;return new Intl.DateTimeFormat("pt-BR",o).format(d)}
function curto(d,o){return fmt(d,o).replace(".","").toUpperCase()}
function reais(v){v=Number(v);return "R$ "+(v%1?v.toFixed(2).replace(".",","):v)}
function ms(x){return typeof x==="number"?x:new Date(x).getTime()}
function links(u){
  if(!u)return Promise.resolve({});
  return cache[u]||(cache[u]=fetch(u,{cache:"no-store"}).then(function(r){return r.ok?r.json():{}}).then(function(d){return (d&&d.eventos)||{}}).catch(function(){return {}}));
}
function monta(o){
  var alvo=o.alvo,st={ev:o.escolhido||"",resp:""},L={},cls=o.classes||{};
  var reduz=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var evs=(o.eventos||[]).map(function(e){var c={};for(var k in e)c[k]=e[k];c.ini=ms(e.ini!=null?e.ini:e.inicio);return c}).sort(function(a,b){return a.ini-b.ini});
  function track(n,d){try{if(o.track)o.track(n,d||{})}catch(_){}}
  function atual(){for(var i=0;i<evs.length;i++)if(evs[i].id===st.ev)return evs[i];return null}
  function btn(extra){return "nv-btn"+(extra?" nv-"+extra:"")+(cls.btn?" "+cls.btn:"")+(extra&&cls[extra]?" "+cls[extra]:"")}
  function pinta(foco){
    if(!evs.length){alvo.innerHTML='<p class="nv-regra">Nenhuma data à venda agora. Novas datas em breve.</p>';if(o.depois)o.depois();return}
    if(evs.length===1)st.ev=evs[0].id;
    var ev=atual();
    /* os próximos passos (pergunta do mês e resultado) abrem logo abaixo da data escolhida, dentro da lista */
    var h="";
    if(ev){
      var d=new Date(ev.ini),dm=fmt(d,{day:"2-digit",month:"2-digit"}),sem=fmt(d,{weekday:"short"}).replace(".",""),nv=L[ev.id]||ev.niver||{};
      var mes=nv.meses&&nv.meses.length?nv.meses.join(" ou "):fmt(d,{month:"long"});
      var ops=(nv.opcoes||(nv.link?[nv]:[])).filter(function(x){return /^https:\/\//.test(x.link||"")});
      /* Em São Paulo, todo CAMAROTE é open bar (e open bar pede copo). */
      if(/s[aã]o\s+paulo/i.test(ev.cidade||""))ops=ops.map(function(x){var c={},k;for(k in x)c[k]=x[k];if(/camarote/i.test(c.setor||"")&&!/open\s*bar/i.test(c.setor))c.setor+=" Open Bar";return c});
      var copo=/open\s*bar/i.test(ev.nome||"")||ops.some(function(x){return /open\s*bar/i.test(x.setor||"")});
      var festa=ev.festaNome||o.festaNome||"festa";
      var zap=function(t){return "https://wa.me/"+(o.whats||"5511957293333")+"?text="+encodeURIComponent(t)};
      if(ev.selo==="esgotado")h+='<div class="nv-passo"><p class="nv-regra">Esta edição está esgotada.</p></div>';
      else if(nv.esgotado)h+='<div class="nv-passo nv-fim"><p class="nv-regra"><b>O ingresso de aniversariante desta edição esgotou.</b></p>'+
        (nv.cupom&&nv.cupom.codigo?
          '<p class="nv-regra">Mas com o cupom <b>'+esc(nv.cupom.codigo)+'</b> você tem <b>'+esc(nv.cupom.desconto)+'% de desconto</b> no ingresso do '+esc(nv.cupom.ingresso||"lote atual")+'.</p>'+
          '<a class="'+btn("pri")+'" data-nv-normal href="'+esc(ev.url+(ev.url.indexOf("?")<0?"?":"&")+"d="+encodeURIComponent(nv.cupom.codigo))+'" target="_blank" rel="noopener">Comprar com o cupom '+esc(nv.cupom.codigo)+' ↗</a></div>'
        :
          '<p class="nv-regra">'+(ev.selo==="ultimos"?'O ingresso normal está nos últimos.':'Ainda tem ingresso normal.')+'</p>'+
          '<a class="'+btn("pri")+'" data-nv-normal href="'+esc(ev.url)+'" target="_blank" rel="noopener">Comprar ingresso normal ↗</a></div>');
      else{
        h+='<div class="nv-passo"><p class="nv-perg">Você faz aniversário em '+esc(mes)+'?</p><div class="nv-simnao">'+
          '<button class="nv-opc" type="button" data-nv-r="sim" aria-pressed="'+(st.resp==="sim")+'">Sim</button>'+
          '<button class="nv-opc" type="button" data-nv-r="nao" aria-pressed="'+(st.resp==="nao")+'">Não</button></div></div>';
        if(st.resp==="sim"&&ops.length)h+='<div class="nv-passo nv-fim">'+
          ops.map(function(x){return x.preco?'<p class="nv-preco">'+reais(x.preco)+'<small>no ingresso '+esc(x.setor||"PISTA")+'</small></p>':''}).join("")+
          '<p class="nv-regra nv-taxa">Valores sem a taxa do Sympla. A taxa é cobrada pelo Sympla na compra.</p>'+
          '<p class="nv-regra"><b>Desconto só antecipado pelo Sympla. Na hora não tem.</b>'+(nv.obs?' '+esc(nv.obs):'')+'</p>'+
          (copo?'<p class="nv-regra"><b>Open bar:</b> leve o seu copo ou compre um copo nosso na hora.</p>':'')+
          '<p class="nv-regra"><b>Na entrada, apresente junto do ingresso um documento que comprove o aniversário em '+esc(mes)+'.</b> Sem o documento você não consegue usar o ingresso e não há reembolso.</p>'+
          '<p class="nv-regra">Só dá para comprar um ingresso de aniversariante por compra. Amigos e convidados compram o ingresso normal. Não temos lista.</p>'+
          (nv.convidados!==false?'<p class="nv-regra">Vai levar convidados? <a data-nv-zap="convidados" target="_blank" rel="noopener" href="'+esc(zap("Olá! Sou aniversariante de "+mes+" e vou levar convidados na "+festa+" em "+ev.cidade+", "+sem+" "+dm+". Dá para gerar um código promocional no meu nome?"))+'">Fale com a gente</a> para ver um código promocional no seu nome.</p>':'')+
          ops.map(function(x){return '<a class="'+btn("pri")+'" data-nv-c="'+esc(x.setor||"PISTA")+'" href="'+esc(x.link)+'" target="_blank" rel="noopener">'+(ops.length>1?'Comprar '+esc(x.setor||"PISTA"):'Comprar de aniversariante')+' ↗</a>'}).join("")+
          '<a class="'+btn("")+'" data-nv-normal href="'+esc(ev.url)+'" target="_blank" rel="noopener">Ingresso dos amigos ↗</a>'+
          '<p class="nv-regra nv-nota">Abriu no aplicativo do Sympla e o ingresso de aniversariante não apareceu? Copie o link e cole no navegador.</p>'+
          '<div class="nv-copias">'+ops.map(function(x){return '<button class="nv-copiar" type="button" data-nv-copia="'+esc(x.link)+'">Copiar link'+(ops.length>1?' '+esc((x.setor||"PISTA").split(" ")[0]):'')+'</button>'}).join("")+'</div></div>';
        if(st.resp==="sim"&&!ops.length)h+='<div class="nv-passo nv-fim"><p class="nv-regra">O link de aniversariante desta edição a gente manda pelo WhatsApp.</p>'+
          '<a class="'+btn("zap")+'" data-nv-zap="pedir" target="_blank" rel="noopener" href="'+esc(zap("Olá! Sou aniversariante de "+mes+" e quero o link de aniversário da "+festa+" em "+ev.cidade+", "+sem+" "+dm+"."))+'">Pedir no WhatsApp ↗</a></div>';
        if(st.resp==="nao")h+='<div class="nv-passo nv-fim"><p class="nv-regra">A promoção vale só para quem faz aniversário em '+esc(mes)+'.</p>'+
          '<a class="'+btn("pri")+'" data-nv-normal href="'+esc(ev.url)+'" target="_blank" rel="noopener">Comprar ingresso normal ↗</a></div>';
      }
    }
    var passos=h?'<div class="nv-aqui" style="display:flex;flex-direction:column;gap:14px;margin:6px 0 '+(evs.length>1?'14px':'0')+'">'+h+'</div>':'';
    alvo.innerHTML='<p class="nv-perg">'+esc(o.pergunta||"Qual festa?")+'</p><div class="nv-opcs">'+evs.map(function(e){
      var d=new Date(e.ini),sub=e.sub||e.titulo||"";
      return '<button class="nv-opc" type="button" data-nv-ev="'+esc(e.id)+'" aria-pressed="'+(e.id===st.ev)+'"><span class="nv-q">'+curto(d,{weekday:"short"})+' '+fmt(d,{day:"2-digit"})+' '+curto(d,{month:"short"})+'</span><span class="nv-c">'+esc(e.cidade)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+(e.selo==="esgotado"||(L[e.id]||e.niver||{}).esgotado?'<span class="nv-esg" style="flex:none;margin-left:auto;padding:4px 8px 3px;border-radius:999px;background:#5b5b66;color:#fff;font:900 11px/1 system-ui,sans-serif;letter-spacing:.07em">ESGOTADO</span>':'')+'</button>'+(e.id===st.ev?passos:'');
    }).join("")+'</div>';
    if(foco){
      var b=alvo.querySelector(foco);if(b)try{b.focus({preventScroll:true})}catch(_){}
      var ps=alvo.querySelectorAll(".nv-passo"),p=ps[ps.length-1];
      /* passo mais alto que a tela: mostra o começo dele; senão, só o que faltar para aparecer inteiro */
      if(p&&o.rola!==false)p.scrollIntoView({block:p.getBoundingClientRect().height>innerHeight-24?"start":"nearest",behavior:reduz?"auto":"smooth"});
    }
    if(o.depois)o.depois();
  }
  alvo.onclick=function(e){
    var t=e.target.closest("[data-nv-ev],[data-nv-r],[data-nv-c],[data-nv-normal],[data-nv-copia],[data-nv-zap]");
    if(!t||!alvo.contains(t))return;
    var d=t.dataset,ev=atual()||{};
    if(d.nvEv){st.ev=d.nvEv;st.resp="";pinta('[data-nv-ev="'+st.ev+'"]');ev=atual()||{};return track("aniversariante_data",{cidade:ev.cidade,evento_id:ev.id})}
    if(d.nvR){st.resp=d.nvR;pinta('[data-nv-r="'+st.resp+'"]');return track("aniversariante_resposta",{resposta:st.resp,cidade:ev.cidade,evento_id:ev.id})}
    if(d.nvCopia){
      var lk=d.nvCopia,falha=function(){var i=document.createElement("input");i.readOnly=true;i.value=lk;i.setAttribute("aria-label","Link de aniversariante");t.parentNode.appendChild(i);i.focus();i.select()};
      try{navigator.clipboard.writeText(lk).then(function(){t.textContent="Link copiado"},falha)}catch(_){falha()}
      return track("copiar_link_aniversariante",{evento_id:ev.id});
    }
    if(d.nvC)return track("clique_aniversariante",{cidade:ev.cidade,evento_id:ev.id,setor:d.nvC});
    if(d.nvZap)return track("clique_whatsapp",{origem:"aniversariante",tipo:d.nvZap,cidade:ev.cidade,evento_id:ev.id});
    return track("clique_ingresso",{origem:"aniversariante",cidade:ev.cidade,evento_id:ev.id});
  };
  pinta();
  links(o.linksUrl).then(function(l){L=l;pinta()});
  return {escolhe:function(id){st.ev=id;st.resp="";pinta()}};
}
return {monta:monta};
})();
