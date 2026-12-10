/* Notícias da Gnarly: monta os cartões a partir de noticias/noticias.json (posts do Instagram @gnarly.eventos,
   lidos pelo robô scripts/instagram.mjs). Usado pela página inicial e por /noticias/.
   Nada é carregado do Instagram: a imagem e o vídeo são cópias guardadas no site e o botão leva ao post. */
(function(){
  var CSS='.notas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:18px;margin:0;padding:0;list-style:none;align-items:stretch}'+
    '.nota{min-width:0;height:100%;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;border:2.5px solid #000;border-radius:14px;box-shadow:5px 5px 0 #000;background:#fff;color:#0A0A0A;font-family:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif}'+
    '.nota[hidden]{display:none}'+
    '.nota-img{position:relative;display:block;aspect-ratio:4/5;overflow:hidden;border-bottom:2.5px solid #000;background:#000CFF}'+
    '.nota-img img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 85%}'+
    '.nota-img i{position:absolute;right:10px;top:10px;padding:6px 10px 5px;border:2px solid #000;border-radius:999px;background:#fff;color:#000CFF;box-shadow:2px 2px 0 #000;font-style:normal;font-weight:900;font-size:.68rem;line-height:1;letter-spacing:.06em;text-transform:uppercase}'+
    '.nota-play{position:absolute;left:50%;top:50%;display:flex;align-items:center;justify-content:center;width:74px;height:74px;margin:-37px 0 0 -37px;padding:0;border:3px solid #000;border-radius:999px;background:#000CFF;color:#fff;box-shadow:4px 4px 0 #000;cursor:pointer}'+
    '.nota-play svg{width:30px;height:30px;margin-left:5px;fill:currentColor}'+
    '.nota-play:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #000}'+
    '.nota-img video{display:block;width:100%;height:100%;object-fit:contain;background:#000}'+
    '.nota-trilho{display:flex;width:100%;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}'+
    '.nota-trilho::-webkit-scrollbar{display:none}'+
    '.nota-slide{position:relative;flex:0 0 100%;height:100%;scroll-snap-align:start}'+
    '.nota-slide img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 85%}'+
    '.nota-slide video{display:block;width:100%;height:100%;object-fit:contain;background:#000}'+
    '.nota-img.tocando>i{display:none}'+
    '.nota-cont{position:absolute;left:10px;top:10px;padding:6px 9px 5px;border:2px solid #000;border-radius:999px;background:#fff;color:#0A0A0A;box-shadow:2px 2px 0 #000;font:900 .72rem/1 "Inter",system-ui,sans-serif}'+
    '.nota-seta{position:absolute;top:50%;display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin-top:-19px;padding:0;border:2.5px solid #000;border-radius:999px;background:#fff;color:#000CFF;box-shadow:2px 2px 0 #000;cursor:pointer}'+
    '.nota-seta[hidden]{display:none}'+
    '.nota-seta.esq{left:8px}.nota-seta.dir{right:8px}'+
    '.nota-seta svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}'+
    '.nota-txt{flex:1;display:flex;flex-direction:column;gap:9px;padding:13px 13px 14px;background:linear-gradient(100deg,#fff 42%,rgba(255,255,255,0)),radial-gradient(circle,rgba(0,12,255,.2) 1.2px,transparent 1.8px) 0 0/8px 8px,#fff}'+
    '.nota-data{align-self:flex-start;padding:6px 9px 5px;border:2px solid #000;border-radius:8px;background:#000CFF;color:#fff;font-family:"Archivo","Inter",system-ui,sans-serif;font-weight:900;font-style:italic;font-stretch:125%;font-size:.72rem;line-height:1;text-transform:uppercase}'+
    '.nota h3{margin:0;font-family:"Archivo","Inter",system-ui,sans-serif;font-weight:900;font-style:italic;font-stretch:125%;font-size:1.06rem;line-height:1.18;color:#000CFF;text-transform:none;letter-spacing:0;overflow-wrap:anywhere}'+
    '.nota-corpo{display:flex;flex-direction:column;gap:9px;height:calc(9.1rem + 9px);overflow:hidden}'+
    '.nota-corpo.corta{-webkit-mask-image:linear-gradient(#000 78%,transparent);mask-image:linear-gradient(#000 78%,transparent)}'+
    '.nota.aberta .nota-corpo{height:auto;-webkit-mask-image:none;mask-image:none}'+
    '.nota h3{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;flex:none}'+
    '.nota.aberta h3{display:block}'+
    '.nota p{margin:0;font-size:.92rem;font-weight:600;line-height:1.45;color:#26272e;white-space:pre-line;overflow-wrap:anywhere}'+
    '.nota-mais.some{visibility:hidden}'+
    '.nota-mais{align-self:flex-start;margin-top:auto;padding:2px 0;border:0;background:none;color:#000CFF;font:900 .86rem/1.2 "Inter",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'+
    '.nota-ir{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:2px;border:2.5px solid #000;border-radius:999px;background:#000CFF;color:#fff;box-shadow:3px 3px 0 #000;font-weight:900;font-size:.84rem;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}'+
    '.nota-ir:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #000}'+
    '.notas-pag{display:flex;align-items:center;justify-content:center;gap:16px;margin:20px 0 0;font-family:"Inter",system-ui,sans-serif}'+
    '.notas-pag[hidden]{display:none}'+
    '.notas-pag button{display:flex;align-items:center;justify-content:center;width:52px;height:52px;padding:0;border:2.5px solid #000;border-radius:999px;background:#000CFF;color:#fff;box-shadow:3px 3px 0 #000;cursor:pointer}'+
    '.notas-pag button svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}'+
    '.notas-pag button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #000}'+
    '.notas-pag button:disabled{background:#fff;color:#9a9ca8;box-shadow:none;cursor:default}'+
    '.notas-pag span{min-width:62px;padding:8px 12px 7px;border:2.5px solid #000;border-radius:999px;background:#fff;text-align:center;font-weight:900;font-size:1rem;line-height:1;color:#0A0A0A}';
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);

  function quando(iso){
    var d=new Date(iso);if(isNaN(d))return "";
    return new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",year:"numeric",timeZone:"America/Sao_Paulo"}).format(d).replace(/\./g,"").replace(/ de /g," ");
  }
  /* título: o que está escrito na arte do post (lido pelo robô) ou o do ajustes.json; nunca inventado a partir da legenda */
  function parte(n){return [n.titulo||"",(n.texto||"").replace(/\r/g,"").trim()]}
  function cartao(n,base){
    var li=document.createElement("li");li.className="nota";
    if(n.img&&(n.video||n.itens)){
      /* vídeo e carrossel: os itens deslizam para o lado; vídeo mostra a capa com play e roda no próprio cartão */
      var itens=n.itens||[n],v=document.createElement("div");v.className="nota-img";
      var tr=document.createElement("div");tr.className="nota-trilho";v.appendChild(tr);
      itens.forEach(function(it){
        var sl=document.createElement("div");sl.className="nota-slide";
        var iv=document.createElement("img");iv.alt="";iv.loading="lazy";iv.decoding="async";if(it.w&&it.h){iv.width=it.w;iv.height=it.h}
        iv.src=(base||"")+it.img;sl.appendChild(iv);
        if(it.video){
          var bp=document.createElement("button");bp.type="button";bp.className="nota-play";bp.setAttribute("aria-label","Assistir o vídeo");
          bp.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17L20 12z"/></svg>';sl.appendChild(bp);
          bp.addEventListener("click",function(){
            var vd=document.createElement("video");vd.src=(base||"")+it.video;vd.poster=iv.src;vd.controls=true;vd.playsInline=true;vd.setAttribute("playsinline","");vd.preload="auto";
            vd.addEventListener("play",function(){[].forEach.call(document.querySelectorAll(".nota-img video"),function(o){if(o!==vd)o.pause()})});
            sl.innerHTML="";sl.appendChild(vd);v.classList.add("tocando");var pr=vd.play();if(pr&&pr.catch)pr.catch(function(){});
            try{if(window.gtag)gtag("event","noticia_video",{post:n.cod||n.link,origem:"gnarly"})}catch(_){}
          });
        }
        tr.appendChild(sl);
      });
      var temVid=itens.some(function(it){return it.video});
      var tg=document.createElement("i");tg.textContent=itens.length>1?(temVid?"Vídeos":"Mais fotos"):"Vídeo";v.appendChild(tg);
      if(itens.length>1){
        var ct=document.createElement("b");ct.className="nota-cont";ct.textContent="1/"+itens.length;v.appendChild(ct);
        var seta=function(d){var bt=document.createElement("button");bt.type="button";bt.className="nota-seta "+(d<0?"esq":"dir");bt.setAttribute("aria-label",d<0?"Anterior":"Próxima");
          bt.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(d<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7")+'"/></svg>';
          bt.addEventListener("click",function(){tr.scrollBy({left:d*tr.clientWidth,behavior:"smooth"})});v.appendChild(bt);return bt};
        var be=seta(-1),bd=seta(1);
        var marca=function(){var i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));ct.textContent=(i+1)+"/"+itens.length;be.hidden=i<=0;bd.hidden=i>=itens.length-1;
          [].forEach.call(tr.querySelectorAll("video"),function(o,k){var s2=o.closest(".nota-slide");if(s2&&Math.abs(s2.offsetLeft-tr.scrollLeft)>4)o.pause()})};
        tr.addEventListener("scroll",function(){clearTimeout(tr._t);tr._t=setTimeout(marca,80)},{passive:true});marca();
      }
      li.appendChild(v);
    }else if(n.img){
      var a=document.createElement("a");a.className="nota-img";a.href=n.link;a.target="_blank";a.rel="noopener";a.setAttribute("data-nota",n.cod||n.link);a.setAttribute("aria-label","Ver o post no Instagram");
      var im=document.createElement("img");im.alt="";im.loading="lazy";im.decoding="async";if(n.w&&n.h){im.width=n.w;im.height=n.h}
      im.onerror=function(){a.remove()};im.src=(base||"")+n.img;a.appendChild(im);
      if(n.tipo==="video"||n.tipo==="carrossel"){var s=document.createElement("i");s.textContent=n.tipo==="video"?"Vídeo":"Mais fotos";a.appendChild(s)}
      li.appendChild(a);
    }
    var tx=document.createElement("div");tx.className="nota-txt";
    var qd=quando(n.data);if(qd){var d=document.createElement("span");d.className="nota-data";d.textContent=qd;tx.appendChild(d)}
    var pt=parte(n),cp=document.createElement("div");cp.className="nota-corpo";
    if(pt[0]){var h=document.createElement("h3");h.textContent=pt[0];cp.appendChild(h)}
    if(pt[1]){var p=document.createElement("p");p.textContent=pt[1];cp.appendChild(p)}
    tx.appendChild(cp);
    /* todos os cartões com o mesmo tamanho: o texto que não cabe some aos poucos e abre no "Ler mais" */
    var b=document.createElement("button");b.type="button";b.className="nota-mais some";b.textContent="Ler mais";
    b.addEventListener("click",function(){
      /* abre (ou fecha) junto os cartões da mesma linha, para não sobrar espaço em branco ao lado */
      var ab=!li.classList.contains("aberta"),top=li.offsetTop;
      [].forEach.call(li.parentNode.children,function(o){if(o.hidden||Math.abs(o.offsetTop-top)>4)return;o.classList.toggle("aberta",ab);var bt=o.querySelector(".nota-mais");if(bt)bt.textContent=ab?"Ler menos":"Ler mais"});
      if(!ab)[].forEach.call(li.parentNode.children,function(o){if(o._mede)o._mede()});
    });
    tx.appendChild(b);
    li._mede=function(){if(li.classList.contains("aberta"))return;var c=cp.scrollHeight>cp.clientHeight+2||(h&&h.scrollHeight>h.clientHeight+2);cp.classList.toggle("corta",c);b.classList.toggle("some",!c)};
    var ir=document.createElement("a");ir.className="nota-ir";ir.href=n.link;ir.target="_blank";ir.rel="noopener";ir.setAttribute("data-nota",n.cod||n.link);ir.textContent="Ver no Instagram ›";tx.appendChild(ir);
    li.appendChild(tx);return li;
  }
  function link(u){var m=/^https:\/\/(?:www\.)?instagram\.com\/(p|reel|tv)\/([\w-]+)/.exec(String(u||""));return m?"https://www.instagram.com/"+m[1]+"/"+m[2]+"/":""}

  /* monta(ul, {base, passo, mais, paginas}): passo = quantas aparecem por vez; mais = botão "Mostrar mais";
     paginas = quantas por página, com setas embaixo que trocam a página deslizando para o lado */
  window.GnarlyNoticias={monta:function(ul,o){
    o=o||{};var base=o.base||"",passo=o.passo||0,limite=passo||1e9,mais=o.mais,pag=o.paginas||0,atual=0,nav,ant,prox,cont,ocupado=false;
    var seta=function(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(d<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7")+'"/></svg>'};
    if(pag){
      nav=document.createElement("div");nav.className="notas-pag";nav.hidden=true;
      ant=document.createElement("button");ant.type="button";ant.setAttribute("aria-label","Notícias anteriores");ant.innerHTML=seta(-1);
      prox=document.createElement("button");prox.type="button";prox.setAttribute("aria-label","Próximas notícias");prox.innerHTML=seta(1);
      cont=document.createElement("span");cont.setAttribute("aria-live","polite");
      nav.appendChild(ant);nav.appendChild(cont);nav.appendChild(prox);ul.parentNode.insertBefore(nav,ul.nextSibling);
      ant.addEventListener("click",function(){vai(-1)});prox.addEventListener("click",function(){vai(1)});
      /* arrastar o dedo para o lado também troca a página */
      var x0=null,y0=0;
      ul.addEventListener("touchstart",function(e){if(e.target.closest&&e.target.closest("video,.nota-trilho")){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
      ul.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)vai(dx<0?1:-1)},{passive:true});
    }
    function total(){return Math.max(1,Math.ceil(ul.children.length/pag))}
    function mostra(){
      if(pag){
        var t=total();if(atual>t-1)atual=t-1;
        [].forEach.call(ul.children,function(li,i){li.hidden=i<atual*pag||i>=(atual+1)*pag;if(!li.hidden&&li._mede)li._mede();if(li.hidden){var vd=li.querySelector("video");if(vd)vd.pause()}});
        nav.hidden=t<2;cont.textContent=(atual+1)+" de "+t;ant.disabled=atual===0;prox.disabled=atual===t-1;
        return;
      }
      var n=0;[].forEach.call(ul.children,function(li){n++;li.hidden=n>limite;if(!li.hidden&&li._mede)li._mede()});
      if(mais)mais.hidden=ul.children.length<=limite;
    }
    function vai(d){
      var novo=atual+d;if(ocupado||novo<0||novo>total()-1)return;
      var calmo=!ul.animate||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
      try{if(window.gtag)gtag("event","noticias_pagina",{pagina:novo+1,origem:"gnarly"})}catch(_){}
      var troca=function(){
        atual=novo;mostra();
        /* se o começo das notícias ficou acima da tela, volta até ele */
        var sec=ul.closest("section")||ul;if(sec.getBoundingClientRect().top<0)sec.scrollIntoView({behavior:calmo?"auto":"smooth",block:"start"});
      };
      if(calmo){troca();return}
      ocupado=true;
      ul.animate([{transform:"none",opacity:1},{transform:"translateX("+(-d*70)+"px)",opacity:0}],{duration:170,easing:"ease-in"}).finished.then(function(){
        troca();
        return ul.animate([{transform:"translateX("+(d*70)+"px)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"}).finished;
      }).catch(function(){}).then(function(){ocupado=false});
    }
    if(mais)mais.addEventListener("click",function(){limite+=passo;mostra();try{if(window.gtag)gtag("event","noticias_mostrar_mais",{origem:"gnarly"})}catch(_){}});
    ul.addEventListener("click",function(e){var a=e.target.closest?e.target.closest("[data-nota]"):null;if(a)try{if(window.gtag)gtag("event","clique_noticia",{post:a.getAttribute("data-nota"),origem:"gnarly"})}catch(_){}});
    return fetch(base+"noticias/noticias.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){
      var L=(d.noticias||[]).map(function(n){n.link=link(n.link);return n}).filter(function(n){return n.link});
      ul.innerHTML="";L.forEach(function(n){ul.appendChild(cartao(n,base))});
      mostra();
      if(document.fonts&&document.fonts.ready)document.fonts.ready.then(mostra);
      addEventListener("resize",mostra);
      return L.length;
    });
  }};
})();
