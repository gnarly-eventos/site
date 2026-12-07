/* Notícias da Gnarly: monta os cartões a partir de noticias/noticias.json (posts do Instagram @gnarly.eventos,
   lidos pelo robô scripts/instagram.mjs). Usado pela página inicial e por /noticias/.
   Nada é carregado do Instagram: a imagem é a cópia guardada no site e o botão leva ao post. */
(function(){
  var CSS='.notas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:18px;margin:0;padding:0;list-style:none;align-items:start}'+
    '.nota{min-width:0;display:flex;flex-direction:column;overflow:hidden;border:2.5px solid #000;border-radius:14px;box-shadow:5px 5px 0 #000;background:#fff;color:#0A0A0A;font-family:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif}'+
    '.nota[hidden]{display:none}'+
    '.nota-img{position:relative;display:block;border-bottom:2.5px solid #000;background:#000CFF}'+
    '.nota-img img{display:block;width:100%;height:auto}'+
    '.nota-img i{position:absolute;right:10px;top:10px;padding:6px 10px 5px;border:2px solid #000;border-radius:999px;background:#fff;color:#000CFF;box-shadow:2px 2px 0 #000;font-style:normal;font-weight:900;font-size:.68rem;line-height:1;letter-spacing:.06em;text-transform:uppercase}'+
    '.nota-txt{display:flex;flex-direction:column;gap:9px;padding:13px 13px 14px;background:linear-gradient(100deg,#fff 42%,rgba(255,255,255,0)),radial-gradient(circle,rgba(0,12,255,.2) 1.2px,transparent 1.8px) 0 0/8px 8px,#fff}'+
    '.nota-data{align-self:flex-start;padding:6px 9px 5px;border:2px solid #000;border-radius:8px;background:#000CFF;color:#fff;font-family:"Archivo","Inter",system-ui,sans-serif;font-weight:900;font-style:italic;font-stretch:125%;font-size:.72rem;line-height:1;text-transform:uppercase}'+
    '.nota h3{margin:0;font-family:"Archivo","Inter",system-ui,sans-serif;font-weight:900;font-style:italic;font-stretch:125%;font-size:1.06rem;line-height:1.18;color:#000CFF;text-transform:none;letter-spacing:0;overflow-wrap:anywhere}'+
    '.nota p{margin:0;font-size:.92rem;font-weight:600;line-height:1.45;color:#26272e;white-space:pre-line;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}'+
    '.nota.aberta p{display:block}'+
    '.nota-mais{align-self:flex-start;padding:2px 0;border:0;background:none;color:#000CFF;font:900 .86rem/1.2 "Inter",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'+
    '.nota-ir{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:2px;border:2.5px solid #000;border-radius:999px;background:#000CFF;color:#fff;box-shadow:3px 3px 0 #000;font-weight:900;font-size:.84rem;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}'+
    '.nota-ir:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #000}';
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);

  function quando(iso){
    var d=new Date(iso);if(isNaN(d))return "";
    return new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",year:"numeric",timeZone:"America/Sao_Paulo"}).format(d).replace(/\./g,"").replace(/ de /g," ");
  }
  /* título: a primeira frase da legenda; o resto vira o texto */
  function parte(n){
    var t=(n.texto||"").replace(/\r/g,"").trim();
    if(n.titulo)return [n.titulo,t];
    if(!t)return ["",""];
    var q=t.indexOf("\n"),l=(q<0?t:t.slice(0,q)).trim(),resto=q<0?"":t.slice(q+1).trim();
    if(l.length>95){
      /* linha comprida: corta no fim da primeira frase; sem frase curta, nos dois-pontos ou na última vírgula */
      var m=/^(.{25,95}?[.!?…:])\s/.exec(l+" ")||/^(.{40,95}),\s/.exec(l+" ");
      if(m){resto=(l.slice(m[0].length).trim()+(resto?"\n\n"+resto:"")).trim();l=m[1].replace(/:$/,"")}
    }
    if(l.length>120){var c=l.slice(0,110);c=c.slice(0,c.lastIndexOf(" ")>60?c.lastIndexOf(" "):110);resto=(l.slice(c.length).trim()+(resto?"\n\n"+resto:"")).trim();l=c+"…"}
    return [l,resto];
  }
  function cartao(n,base){
    var li=document.createElement("li");li.className="nota";
    if(n.img){
      var a=document.createElement("a");a.className="nota-img";a.href=n.link;a.target="_blank";a.rel="noopener";a.setAttribute("data-nota",n.cod||n.link);a.setAttribute("aria-label","Ver o post no Instagram");
      var im=document.createElement("img");im.alt="";im.loading="lazy";im.decoding="async";if(n.w&&n.h){im.width=n.w;im.height=n.h}
      im.onerror=function(){a.remove()};im.src=(base||"")+n.img;a.appendChild(im);
      if(n.tipo==="video"||n.tipo==="carrossel"){var s=document.createElement("i");s.textContent=n.tipo==="video"?"Vídeo":"Mais fotos";a.appendChild(s)}
      li.appendChild(a);
    }
    var tx=document.createElement("div");tx.className="nota-txt";
    var qd=quando(n.data);if(qd){var d=document.createElement("span");d.className="nota-data";d.textContent=qd;tx.appendChild(d)}
    var pt=parte(n);
    if(pt[0]){var h=document.createElement("h3");h.textContent=pt[0];tx.appendChild(h)}
    if(pt[1]){
      var p=document.createElement("p");p.textContent=pt[1];tx.appendChild(p);
      var b=document.createElement("button");b.type="button";b.className="nota-mais";b.textContent="Ler mais";b.hidden=true;
      b.addEventListener("click",function(){var ab=li.classList.toggle("aberta");b.textContent=ab?"Ler menos":"Ler mais"});
      tx.appendChild(b);li._mede=function(){if(!li.classList.contains("aberta"))b.hidden=p.scrollHeight<=p.clientHeight+2};
    }
    var ir=document.createElement("a");ir.className="nota-ir";ir.href=n.link;ir.target="_blank";ir.rel="noopener";ir.setAttribute("data-nota",n.cod||n.link);ir.textContent="Ver no Instagram ›";tx.appendChild(ir);
    li.appendChild(tx);return li;
  }
  function link(u){var m=/^https:\/\/(?:www\.)?instagram\.com\/(p|reel|tv)\/([\w-]+)/.exec(String(u||""));return m?"https://www.instagram.com/"+m[1]+"/"+m[2]+"/":""}

  /* monta(ul, {base, passo, mais}): passo = quantas aparecem por vez; mais = botão "Mostrar mais" */
  window.GnarlyNoticias={monta:function(ul,o){
    o=o||{};var base=o.base||"",passo=o.passo||0,limite=passo||1e9,mais=o.mais;
    function mostra(){
      var n=0;[].forEach.call(ul.children,function(li){n++;li.hidden=n>limite;if(!li.hidden&&li._mede)li._mede()});
      if(mais)mais.hidden=ul.children.length<=limite;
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
