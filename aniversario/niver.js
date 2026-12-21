/* Fluxo de aniversariante da Gnarly Eventos: um só para todas as páginas.
   Escolhe a data, pergunta o mês e mostra preço, regras e o link de aniversariante.
   As regras e os textos ficam AQUI; cada página só dá o visual, pelas classes nv-*.
   Preço e setor de cada evento ficam em links.json (nesta pasta). O link com token fica no Worker
   cupons-niver e só chega aqui depois da conferência de e-mail e data de nascimento.
   Código dos convidados (15% na pista, até 10 usos): vem do Worker cupons-niver, que entrega um
   cupom do estoque criado antes no Sympla. Sem estoque ou sem resposta, volta o pedido por WhatsApp.

   Uso:  GnarlyNiver.monta({
           alvo: elemento, eventos: [{id, nome, cidade, ini, url, selo, sub, festaNome}],
           festaNome: "Festa do Michael Jackson", whats: "5511957293333",
           linksUrl: ".../aniversario/links.json", pergunta: "Qual festa?",
           classes: {btn:"", pri:"", zap:""}, track: function(evento, dados){}, depois: function(){} }) */
window.GnarlyNiver=(function(){
"use strict";
var TZ="America/Sao_Paulo",cache={},CUPONS="https://cupons.gnarlyeventos.com.br";
function guarda(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(_){}return null}
function quemSou(){var q=guarda("gnarly_niver_id");if(!/^[a-z0-9]{12,40}$/.test(q||"")){q="";var a="abcdefghijklmnopqrstuvwxyz0123456789",b=new Uint8Array(20);try{crypto.getRandomValues(b)}catch(_){for(var i=0;i<20;i++)b[i]=Math.random()*256}for(var j=0;j<20;j++)q+=a[b[j]%36];guarda("gnarly_niver_id",q)}return q}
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
  var alvo=o.alvo,st={ev:o.escolhido||"",resp:"",cupErr:"",cupModo:""},L={},cls=o.classes||{},cup=guarda("gnarly_niver_cupons")||{},lib=guarda("gnarly_niver_ok")||{},ing=guarda("gnarly_niver_ing")||{};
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
      /* os links liberados pela conferência vêm do Worker e ficam guardados no aparelho */
      var temNiver=!!(ops.length||nv.preco||nv.opcoes);
      if(ing[ev.id]&&ing[ev.id].length)ops=ing[ev.id].filter(function(x){return /^https:\/\/www\.sympla\.com\.br\//.test(x.link||"")});
      /* Em São Paulo, todo CAMAROTE é open bar (e open bar pede copo). */
      if(/s[aã]o\s+paulo/i.test(ev.cidade||""))ops=ops.map(function(x){var c={},k;for(k in x)c[k]=x[k];if(/camarote/i.test(c.setor||"")&&!/open\s*bar/i.test(c.setor))c.setor+=" Open Bar";return c});
      var copo=/open\s*bar/i.test(ev.nome||"")||ops.some(function(x){return /open\s*bar/i.test(x.setor||"")});
      var festa=ev.festaNome||o.festaNome||"festa";
      var zap=function(t){return "https://wa.me/"+(o.whats||"5511957293333")+"?text="+encodeURIComponent(t)};
      /* código dos convidados: formulário do nome, depois o código na tela; sem estoque, o pedido por WhatsApp de antes */
      var meu=cup[ev.id],comCupom=meu&&meu.codigo?ev.url+(ev.url.indexOf("?")<0?"?":"&")+"d="+encodeURIComponent(meu.codigo):"";
      var caixa='border:2px dashed currentColor;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px';
      var tit='margin:0;font-weight:900;font-size:1.12em;text-transform:uppercase;letter-spacing:.03em';
      var campo='font:inherit;font-size:16px;padding:12px 14px;border-radius:10px;border:2px solid currentColor;background:#fff;color:#111;width:100%;box-sizing:border-box';
      var falaZap='<a data-nv-zap="convidados" target="_blank" rel="noopener" href="'+esc(zap("Olá! Sou aniversariante de "+mes+" e vou levar convidados na "+festa+" em "+ev.cidade+", "+sem+" "+dm+". Dá para gerar um código promocional no meu nome?"))+'">';
      st.meses=(nv.meses&&nv.meses.length?nv.meses:[fmt(d,{month:"long"})]).map(function(m){return String(m).toLowerCase()});
      var erro={fora:"Não deu para liberar agora. Tente de novo em instantes ou fale com a gente no WhatsApp.",nome:"Escreva o seu nome.",email:"Confira o e-mail.",nasc:"Escreva a data de nascimento com dia, mês e ano. Exemplo: 07/01/1998.",mes:"A promoção vale só para quem faz aniversário em "+mes+".",idade:"As festas são para maiores de 18 anos. O cadastro é só para quem já tiver 18 no dia da festa.",nao_achei:"Não achamos cadastro com esse e-mail e essa data de nascimento nesta festa. Confira os dados ou faça o cadastro.",limite:"Muitos pedidos por aqui hoje. Tente amanhã ou fale com a gente no WhatsApp."}[st.cupErr]||"";
      var liberado=!!(lib[ev.id]||(meu&&meu.codigo))&&ops.length>0;
      /* antes de liberar o ingresso e o código: nome, e-mail e data de nascimento (o mês tem de ser o da festa) */
      var portao='<div class="nv-passo nv-fim"><div class="nv-cupom" style="'+caixa+'">'+
        (st.cupModo==="recuperar"?
          '<p class="nv-regra" style="'+tit+'">Já se cadastrou nesta data?</p><p class="nv-regra">Escreva o e-mail e a data de nascimento que você usou.</p>'+
          '<input class="nv-mail" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="Seu e-mail" aria-label="Seu e-mail" style="'+campo+'">'+
          '<input class="nv-nasc" type="text" inputmode="numeric" autocomplete="bday" maxlength="10" placeholder="Data de nascimento (dd/mm/aaaa)" aria-label="Data de nascimento, dia, mês e ano" style="'+campo+'">'+
          (erro?'<p class="nv-regra"><b>'+esc(erro)+'</b></p>':'')+
          '<button class="'+btn("pri")+'" type="button" data-nv-cupom="recuperar">Ver meu ingresso e código</button>'+
          '<button class="nv-copiar" type="button" data-nv-modo="">Fazer o cadastro</button>'
        :
          '<p class="nv-regra" style="'+tit+'">Confirme para liberar</p><p class="nv-regra">Com estes dados liberamos o seu ingresso de aniversariante e o código de desconto dos seus convidados. Também mandamos tudo por e-mail.</p>'+
          '<input class="nv-nome" type="text" autocomplete="given-name" maxlength="30" placeholder="Seu primeiro nome" aria-label="Seu primeiro nome" style="'+campo+'">'+
          '<input class="nv-mail" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="Seu e-mail" aria-label="Seu e-mail" style="'+campo+'">'+
          '<input class="nv-nasc" type="text" inputmode="numeric" autocomplete="bday" maxlength="10" placeholder="Data de nascimento (dd/mm/aaaa)" aria-label="Data de nascimento, dia, mês e ano" style="'+campo+'">'+
          '<label class="nv-regra" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input class="nv-nov" type="checkbox" style="width:22px;height:22px;flex:none;margin:2px 0 0"> <span>Quero receber as novidades e datas das festas por e-mail.</span></label>'+
          (erro?'<p class="nv-regra"><b>'+esc(erro)+'</b></p>':'')+
          (st.cupErr==="mes"?'<a class="'+btn("")+'" data-nv-normal href="'+esc(ev.url)+'" target="_blank" rel="noopener">Comprar ingresso normal ↗</a>':'')+
          '<button class="'+btn("pri")+'" type="button" data-nv-cupom="novo">Liberar meu ingresso</button>'+
          '<button class="nv-copiar" type="button" data-nv-modo="recuperar">Já me cadastrei</button>'+
          '<p class="nv-regra nv-nota">Na entrada você apresenta um documento que comprove o aniversário em '+esc(mes)+'.</p>')+
        '</div></div>';
      var convid='<div class="nv-cupom" style="'+caixa+'"><p class="nv-regra" style="'+tit+'">Ingresso dos seus convidados</p>'+
        '<p class="nv-regra">Eles compram o ingresso normal. Não temos lista.</p>'+
        (nv.convidados===false?'':
        meu&&meu.codigo?
          '<p class="nv-regra"><b>'+esc(meu.nome||"Pronto")+', este é o código de desconto deles:</b></p>'+
          '<p class="nv-preco">'+esc(meu.codigo)+'<small>15% de desconto no ingresso pista</small></p>'+
          '<p class="nv-regra">Até 10 convidados, só antecipado. Vale só para pista. O cupom é limitado e pode acabar antes do evento.</p>'+
          '<a class="'+btn("zap")+'" data-nv-zap="cupom" target="_blank" rel="noopener" href="'+esc("https://wa.me/?text="+encodeURIComponent("Vou comemorar meu aniversário na "+festa+" em "+ev.cidade+", "+sem+" "+dm+". Com o código "+meu.codigo+" você tem 15% de desconto no ingresso pista: "+comCupom))+'">Mandar para os amigos no WhatsApp ↗</a>'+
          '<div class="nv-copias"><button class="nv-copiar" type="button" data-nv-copia="'+esc(comCupom)+'">Copiar link com o código</button></div>'+
          (meu.email?'<p class="nv-regra nv-nota">Mandamos tudo para '+esc(meu.email)+'. Perdeu? Volte aqui e toque em "Já me cadastrei".</p>':'')
        :'<p class="nv-regra">Para ganhar um código de desconto para eles, '+falaZap+'fale com a gente</a>.</p>')+
        '<a class="'+btn("")+'" data-nv-normal href="'+esc(comCupom||ev.url)+'" target="_blank" rel="noopener">Comprar ingresso dos convidados'+(comCupom?' com o código':'')+' ↗</a></div>';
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
        if(st.resp==="sim"&&temNiver&&!liberado)h+=portao;
        if(st.resp==="sim"&&ops.length&&liberado)h+='<div class="nv-passo nv-fim">'+
          '<p class="nv-regra" style="'+tit+'">Seu ingresso de aniversariante</p>'+
          ops.map(function(x){return x.preco?'<p class="nv-preco">'+reais(x.preco)+'<small>no ingresso '+esc(x.setor||"PISTA")+'</small></p>':''}).join("")+
          '<p class="nv-regra"><b>Só antecipado pelo Sympla, um por compra.</b> Valor sem a taxa do Sympla.'+(nv.obs?' '+esc(nv.obs):'')+'</p>'+
          '<p class="nv-regra"><b>Leve um documento que comprove o aniversário em '+esc(mes)+'.</b> Sem ele o ingresso não vale e não há reembolso.</p>'+
          (copo?'<p class="nv-regra"><b>Open bar:</b> leve o seu copo ou compre um na hora.</p>':'')+
          ops.map(function(x){return '<a class="'+btn("pri")+'" data-nv-c="'+esc(x.setor||"PISTA")+'" href="'+esc(x.link)+'" target="_blank" rel="noopener">'+(ops.length>1?'Comprar o meu: '+esc(x.setor||"PISTA"):'Comprar o meu de aniversariante')+' ↗</a>'}).join("")+
          '<p class="nv-regra nv-nota">Não apareceu no aplicativo do Sympla? Copie o link e abra no navegador.</p>'+
          '<div class="nv-copias">'+ops.map(function(x){return '<button class="nv-copiar" type="button" data-nv-copia="'+esc(x.link)+'">Copiar link'+(ops.length>1?' '+esc((x.setor||"PISTA").split(" ")[0]):'')+'</button>'}).join("")+'</div>'+
          convid+'</div>';
        if(st.resp==="sim"&&!temNiver)h+='<div class="nv-passo nv-fim"><p class="nv-regra">O link de aniversariante desta edição a gente manda pelo WhatsApp.</p>'+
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
    var t=e.target.closest("[data-nv-ev],[data-nv-r],[data-nv-c],[data-nv-normal],[data-nv-copia],[data-nv-zap],[data-nv-cupom],[data-nv-modo]");
    if(!t||!alvo.contains(t))return;
    var d=t.dataset,ev=atual()||{};
    if("nvModo" in d){st.cupModo=d.nvModo;st.cupErr="";pinta();var cm=alvo.querySelector(".nv-cupom input");if(cm)try{cm.focus({preventScroll:true})}catch(_){}return}
    if("nvCupom" in d){
      var rec=d.nvCupom==="recuperar",id=ev.id,val=function(c){var x=alvo.querySelector(c);return (x&&x.value||"").replace(/\s+/g," ").trim()};
      var nome=val(".nv-nome"),mail=val(".nv-mail").toLowerCase(),nov=!!(alvo.querySelector(".nv-nov")||{}).checked,dn=val(".nv-nasc");
      var MES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
      var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dn),nasc="";
      if(m){var dd=+m[1],mm=+m[2],aa=+m[3],dt=new Date(aa,mm-1,dd);if(dt.getFullYear()===aa&&dt.getMonth()===mm-1&&dt.getDate()===dd&&aa>1900&&dt<new Date())nasc=aa+"-"+("0"+mm).slice(-2)+"-"+("0"+dd).slice(-2)}
      var ruim=rec?(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)?"email":!nasc?"nasc":""):nome.length<2?"nome":!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)?"email":!nasc?"nasc":(st.meses||[]).indexOf(MES[+nasc.slice(5,7)-1])<0?"mes":"";
      /* festas para maiores: só cadastra quem já tiver 18 anos no dia da festa */
      if(!ruim&&!rec){var fe=new Date(ev.ini);if(new Date(+nasc.slice(0,4)+18,+nasc.slice(5,7)-1,+nasc.slice(8,10))>new Date(fe.getFullYear(),fe.getMonth(),fe.getDate()))ruim="idade"}
      var repoe=function(){var a=alvo.querySelector(".nv-nome"),b=alvo.querySelector(".nv-mail"),c=alvo.querySelector(".nv-nasc"),n=alvo.querySelector(".nv-nov");if(a)a.value=nome;if(b)b.value=mail;if(c)c.value=dn;if(n)n.checked=nov};
      if(ruim){st.cupErr=ruim;pinta();repoe();var f=alvo.querySelector(ruim==="nome"?".nv-nome":ruim==="email"?".nv-mail":".nv-nasc");if(f)try{f.focus({preventScroll:true})}catch(_){}if(ruim==="mes")track("aniversariante_conferencia",{resultado:"mes_diferente",cidade:ev.cidade,evento_id:id});return}
      t.disabled=true;t.textContent=rec?"Procurando…":"Liberando…";
      var libera=function(){lib[id]=1;guarda("gnarly_niver_ok",lib)};
      var fim=function(r){st.cupErr=r;st.cupModo=r==="nao_achei"?"recuperar":"";if(st.ev===id){pinta(r?"":".nv-fim a");if(r&&!lib[id])repoe()}track("aniversariante_conferencia",{resultado:r||(rec?"recuperado":"ok"),cidade:ev.cidade,evento_id:id})};
      fetch((o.cuponsUrl||CUPONS)+"/pegar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(rec?{evento:id,recuperar:true,email:mail,nascimento:nasc,quem:quemSou()}:{evento:id,nome:nome,email:mail,nascimento:nasc,novidades:nov,rotulo:(ev.festaNome||o.festaNome||"festa")+" em "+(ev.cidade||""),quem:quemSou()})})
        .then(function(r){return r.json().then(function(j){return {s:r.status,j:j||{}}})})
        .then(function(x){
          if(x.j.ingressos&&x.j.ingressos.length){ing[id]=x.j.ingressos;guarda("gnarly_niver_ing",ing)}
          if(x.s===200&&x.j.codigo){cup[id]={codigo:String(x.j.codigo),nome:String(x.j.nome||nome),email:mail};guarda("gnarly_niver_cupons",cup);libera();return fim("")}
          if(rec)return fim(x.s===404?"nao_achei":"email");
          if(/^(nome|email|nasc|mes|idade)$/.test(x.j.erro||""))return fim(x.j.erro);
          libera();fim("fora"); /* sem estoque ou limite: libera o ingresso e o código fica pelo WhatsApp */
        }).catch(function(){if(rec)return fim("nao_achei");libera();fim("fora")});
      return;
    }
    if(d.nvEv){st.ev=d.nvEv;st.resp="";st.cupErr="";st.cupModo="";pinta('[data-nv-ev="'+st.ev+'"]');ev=atual()||{};return track("aniversariante_data",{cidade:ev.cidade,evento_id:ev.id})}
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
  alvo.oninput=function(e){var c=e.target;if(c.classList&&c.classList.contains("nv-nasc")){var n=c.value.replace(/\D/g,"").slice(0,8);c.value=n.length>4?n.slice(0,2)+"/"+n.slice(2,4)+"/"+n.slice(4):n.length>2?n.slice(0,2)+"/"+n.slice(2):n}};
  alvo.onkeydown=function(e){if(e.key==="Enter"&&e.target.classList&&/nv-(nome|mail|nasc)/.test(e.target.className)){e.preventDefault();var b=alvo.querySelector("[data-nv-cupom]");if(b)b.click()}};
  pinta();
  links(o.linksUrl).then(function(l){L=l;pinta()});
  return {escolhe:function(id){st.ev=id;st.resp="";pinta()}};
}
return {monta:monta};
})();
