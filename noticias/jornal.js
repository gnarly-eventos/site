/* Notícias da Gnarly: o que as páginas de notícia fazem no navegador (menu, faixa de últimas,
   carrossel de fotos, botão de compartilhar e aviso de cookies). As páginas são montadas pelo robô
   scripts/noticias-paginas.mjs; nada é carregado do Instagram. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  function ev(nome,dados){try{if(window.gtag)gtag("event",nome,Object.assign({origem:"gnarly_noticias"},dados||{}))}catch(_){}}

  /* menu */
  var bm=$(".topo-menu"),menu=$("#menu");
  if(bm&&menu){
    var abre=function(v){menu.hidden=!v;bm.setAttribute("aria-expanded",v?"true":"false")};
    bm.addEventListener("click",function(){abre(menu.hidden)});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")abre(false)});
    document.addEventListener("click",function(e){if(!menu.hidden&&!e.target.closest(".topo"))abre(false)});
    menu.addEventListener("click",function(e){var a=e.target.closest("a");if(a)ev("noticias_menu",{destino:a.getAttribute("href")})});
  }

  /* data de hoje na capa */
  var hj=$("#hoje");
  if(hj)try{hj.textContent=new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"America/Sao_Paulo"}).format(new Date())}catch(_){}

  /* faixa de últimas: a velocidade acompanha o tamanho do texto; tocar para e solta */
  var fita=$(".faixa-fita");
  if(fita){
    var acerta=function(){fita.style.setProperty("--tempo",Math.max(20,Math.round(fita.scrollWidth/2/55))+"s")};
    acerta();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(acerta);
    var fx=fita.closest(".faixa");
    fx.addEventListener("touchstart",function(){fx.classList.add("parada")},{passive:true});
    fx.addEventListener("touchend",function(){setTimeout(function(){fx.classList.remove("parada")},1500)},{passive:true});
  }

  document.addEventListener("click",function(e){var a=e.target.closest?e.target.closest("[data-nota]"):null;if(a)ev("clique_noticia",{post:a.getAttribute("data-nota"),lugar:a.getAttribute("data-lugar")||""})});

  /* carrossel de fotos e vídeos da notícia */
  $$(".midia").forEach(function(m){
    var tr=$(".midia-trilho",m);if(!tr)return;
    var n=tr.children.length,ct=$(".midia-cont",m),be=$(".midia-seta.esq",m),bd=$(".midia-seta.dir",m);
    var marca=function(){var i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));if(ct)ct.textContent=(i+1)+"/"+n;if(be)be.hidden=i<=0;if(bd)bd.hidden=i>=n-1;
      $$("video",tr).forEach(function(v){var s=v.closest(".midia-slide");if(s&&Math.abs(s.offsetLeft-tr.scrollLeft)>4)v.pause()})};
    if(be)be.addEventListener("click",function(){tr.scrollBy({left:-tr.clientWidth,behavior:"smooth"})});
    if(bd)bd.addEventListener("click",function(){tr.scrollBy({left:tr.clientWidth,behavior:"smooth"})});
    tr.addEventListener("scroll",function(){clearTimeout(tr._t);tr._t=setTimeout(marca,80)},{passive:true});marca();
  });
  $$(".midia video").forEach(function(v){v.addEventListener("play",function(){$$(".midia video").forEach(function(o){if(o!==v)o.pause()});ev("noticia_video",{post:document.body.getAttribute("data-post")||""})},{once:false})});

  /* quanto da notícia já foi lido (risquinho branco embaixo da barra) */
  var pg=$(".progresso"),mat=$(".materia");
  if(pg&&mat){
    var anda=function(){var r=mat.getBoundingClientRect(),t=r.height-innerHeight*.6;pg.style.width=Math.max(0,Math.min(1,t>0?-r.top/t:1))*100+"%"};
    addEventListener("scroll",anda,{passive:true});addEventListener("resize",anda);anda();
  }

  /* compartilhar: no celular abre a tela de compartilhar do aparelho; sem ela, mostra WhatsApp e copiar o link */
  var cb=$(".comp-btn"),ops=$(".comp-ops");
  if(cb){
    var url=location.origin+location.pathname,tit=(document.querySelector('meta[property="og:title"]')||{}).content||document.title;
    var zap=$("[data-zap]",ops),cop=$("[data-copiar]",ops);
    if(zap)zap.href="https://wa.me/?text="+encodeURIComponent(tit+"\n"+url);
    /* navegador de dentro de outro aplicativo (Instagram, Facebook, TikTok...): a tela de compartilhar do aparelho
       não abre ali, então vai direto para a nossa caixinha. Ela também abre se a tela do aparelho falhar. */
    var dentroDeApp=/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter/i.test(navigator.userAgent||"");
    var caixinha=function(v){ops.hidden=v===undefined?!ops.hidden:!v;cb.setAttribute("aria-expanded",ops.hidden?"false":"true")};
    cb.addEventListener("click",function(){
      if(!navigator.share||dentroDeApp||!ops.hidden)return caixinha();
      ev("noticia_compartilhar",{meio:"aparelho",post:document.body.getAttribute("data-post")||""});
      navigator.share({title:tit,text:tit,url:url}).catch(function(e){if(!e||e.name!=="AbortError")caixinha(true)});
    });
    if(zap)zap.addEventListener("click",function(){ev("noticia_compartilhar",{meio:"whatsapp",post:document.body.getAttribute("data-post")||""})});
    if(cop)cop.addEventListener("click",function(){
      var ok=function(){cop.textContent="Link copiado";setTimeout(function(){cop.textContent="Copiar o link"},2200)};
      ev("noticia_compartilhar",{meio:"copiar",post:document.body.getAttribute("data-post")||""});
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(ok,function(){prompt("Copie o link:",url)});
      else{var i=document.createElement("input");i.value=url;document.body.appendChild(i);i.select();try{document.execCommand("copy");ok()}catch(_){}i.remove()}
    });
    document.addEventListener("click",function(e){if(ops&&!ops.hidden&&!e.target.closest(".comp")){ops.hidden=true;cb.setAttribute("aria-expanded","false")}});
  }

  /* aviso de cookies (igual ao das outras páginas) */
  if(window.gnarlyCk){
    var bar;
    var fechar=function(){if(bar){bar.remove();bar=null;document.body.classList.remove("com-ck")}};
    var abrir=function(){
      if(bar)return;
      bar=document.createElement("div");bar.className="ck";bar.setAttribute("role","region");bar.setAttribute("aria-label","Aviso de cookies");
      bar.innerHTML='<p>Usamos cookies só para contar as visitas. <a href="https://gnarlyeventos.com.br/#politicas">Saiba mais</a></p><div><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Aceitar</button></div>';
      bar.addEventListener("click",function(e){var v=e.target.getAttribute("data-v");if(!v)return;fechar();if(v==="sim")gnarlyCk.aceitar();else gnarlyCk.recusar()});
      document.body.appendChild(bar);document.body.classList.add("com-ck");
    };
    if(!gnarlyCk.ler())setTimeout(abrir,1800);
    document.addEventListener("click",function(e){var a=e.target.closest?e.target.closest("[data-cookies]"):null;if(a){e.preventDefault();abrir()}});
  }
})();
