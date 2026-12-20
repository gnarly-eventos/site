/* Botão flutuante de compartilhar (pequeno, no canto de baixo), igual em todas as páginas.
   Abre a tela de compartilhar do aparelho; onde ela não existe, copia o link e avisa.
   Uso: <script src="https://gnarlyeventos.com.br/compartilhar.js" defer></script> antes do </body>.
   Cor: variáveis --cp-fundo e --cp-cor no :root da página (padrão: verde #25d366 com ícone branco). */
(function(){
  if (window.__gnarlyCompartilhar || document.querySelector(".cp-flut")) return;
  window.__gnarlyCompartilhar = true;

  var css = ".cp-flut{position:fixed;z-index:25;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px) + var(--cp-sobe,0px));width:40px;height:40px;padding:0;margin:0;display:grid;place-items:center;border:1.5px solid rgba(255,255,255,.75);border-radius:50%;background:var(--cp-fundo,#25d366);color:var(--cp-cor,#fff);box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer;opacity:.92;-webkit-tap-highlight-color:transparent;transition:bottom .25s,transform .12s,opacity .2s}"
    + ".cp-flut::after{content:\"\";position:absolute;inset:-4px}"
    + ".cp-flut:hover,.cp-flut:focus-visible{opacity:1}"
    + ".cp-flut:focus-visible{outline:3px solid #fff;outline-offset:2px}"
    + ".cp-flut:active{transform:scale(.92)}"
    + ".cp-flut svg{width:18px;height:18px;display:block;filter:drop-shadow(0 1px 0 rgba(0,0,0,.3))}"
    + ".cp-aviso{position:fixed;z-index:2147482500;left:50%;bottom:calc(66px + env(safe-area-inset-bottom,0px) + var(--cp-sobe,0px));transform:translateX(-50%);max-width:calc(100vw - 32px);padding:10px 16px;border-radius:999px;background:#1b1b22;color:#fff;font:600 15px/1.2 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);white-space:nowrap}"
    + ".cp-menu{position:fixed;z-index:26;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(64px + env(safe-area-inset-bottom,0px) + var(--cp-sobe,0px));display:grid;gap:8px;width:max-content;max-width:calc(100vw - 28px);padding:10px;border-radius:16px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.4);transition:bottom .25s}"
    + ".cp-menu[hidden]{display:none}"
    + ".cp-menu a,.cp-menu button{display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:46px;margin:0;padding:0 20px;border:0;border-radius:999px;background:#1b1b22;color:#fff;font:700 16px/1 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer}"
    + ".cp-menu a{background:#25d366;text-shadow:0 1px 0 rgba(0,0,0,.3)}"
    + "@media print{.cp-flut,.cp-aviso,.cp-menu{display:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var b = document.createElement("button");
  b.type = "button"; b.className = "cp-flut"; b.title = "Compartilhar"; b.setAttribute("aria-label", "Compartilhar esta página");
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  document.body.appendChild(b);

  /* o link compartilhado é sempre o do site oficial, com a marcação de origem */
  function dados(){
    var caminho = location.pathname.replace(/index\.html$/, "");
    var pasta = caminho.replace(/^\/|\/$/g, "").split("/")[0] || "inicio";
    var q = location.search.replace(/^\?/, "").split("&").filter(function(p){ return p && !/^(utm_|fbclid|gclid|v=)/.test(p); });
    q.push("utm_source=compartilhar", "utm_medium=botao", "utm_campaign=" + pasta);
    var hash = pasta === "antr2k" && /nostalgias/i.test(location.hash) ? "#nostalgias" : "";
    return {title: document.title, url: "https://" + "gnarlyeventos.com.br" + caminho + "?" + q.join("&") + hash, pasta: pasta};
  }
  function aviso(t){ var a = document.createElement("div"); a.className = "cp-aviso"; a.setAttribute("role", "status"); a.textContent = t; document.body.appendChild(a); setTimeout(function(){ a.remove(); }, 2600); }
  function ev(d, meio){ try { window.gtag && gtag("event", "compartilhar", {pagina: d.pasta, meio: meio}); } catch (x) {} }
  function copiar(url){
    var ok = function(){ aviso("Link copiado. É só colar e mandar!"); };
    var velho = function(){ var i = document.createElement("input"), deu = false; i.value = url; i.setAttribute("readonly", ""); i.style.cssText = "position:fixed;left:0;bottom:0;opacity:0;font-size:16px"; document.body.appendChild(i); i.select(); i.setSelectionRange(0, url.length); try { deu = document.execCommand("copy"); } catch (x) {} i.remove(); if (deu) ok(); else prompt("Copie o link:", url); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, velho); else velho();
  }

  /* onde o aparelho não tem a tela de compartilhar (navegador de dentro do Instagram, por exemplo), abre uma caixinha nossa */
  var menu = null;
  function fecha(){ if (menu) menu.hidden = true; b.setAttribute("aria-expanded", "false"); }
  function caixinha(){
    var d = dados();
    if (!menu){
      menu = document.createElement("div"); menu.className = "cp-menu"; menu.hidden = true; menu.setAttribute("role", "group"); menu.setAttribute("aria-label", "Compartilhar");
      menu.innerHTML = '<a target="_blank" rel="noopener">Enviar no WhatsApp</a><button type="button">Copiar link</button>';
      document.body.appendChild(menu);
      menu.firstChild.addEventListener("click", function(){ ev(dados(), "whatsapp"); fecha(); });
      menu.lastChild.addEventListener("click", function(){ var x = dados(); ev(x, "copiar"); copiar(x.url); fecha(); });
      document.addEventListener("click", function(e){ if (!menu.hidden && !menu.contains(e.target) && !b.contains(e.target)) fecha(); });
      document.addEventListener("keydown", function(e){ if (e.key === "Escape") fecha(); });
    }
    menu.firstChild.href = "https://wa.me/?text=" + encodeURIComponent(d.title + "\n" + d.url.replace("utm_medium=botao", "utm_medium=whatsapp"));
    menu.hidden = !menu.hidden; b.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
  }
  b.addEventListener("click", function(){
    var d = dados();
    if (!navigator.share) return caixinha();
    ev(d, "aparelho");
    navigator.share({title: d.title, url: d.url}).catch(function(err){ if (err && err.name !== "AbortError") caixinha(); });
  });

  /* sobe para não cobrir o aviso de cookies, a barra de baixo da Nostalgias nem o rodapé com os dados da empresa */
  function ajusta(){
    var H = innerHeight, W = innerWidth, sobe = 0, cks = document.querySelectorAll("a[data-cookies]");
    var alvos = [document.querySelector(".ck"), document.querySelector(".taskbar"), cks.length ? cks[cks.length - 1].parentNode : null];
    alvos.forEach(function(el){
      if (!el) return; var r = el.getBoundingClientRect();
      if (!r.height || r.top >= H - 8 || r.bottom <= H - 58 || r.right <= W - 62) return;
      sobe = Math.max(sobe, H - r.top + 10);
    });
    document.documentElement.style.setProperty("--cp-sobe", Math.min(sobe, H * .4) + "px");
  }
  var espera = 0;
  function depois(){ if (espera) return; espera = requestAnimationFrame(function(){ espera = 0; ajusta(); }); }
  ajusta();
  if (window.MutationObserver) new MutationObserver(depois).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class", "data-festa"]});
  addEventListener("scroll", depois, {passive: true}); addEventListener("resize", depois); addEventListener("hashchange", depois); addEventListener("load", depois);
})();
