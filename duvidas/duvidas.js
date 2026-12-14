/* Perguntas frequentes, iguais em todas as festas. O texto fica em duvidas/perguntas.json.
   Uso na página: <div data-duvidas="michael"></div> + este script.
   O visual vem da própria página: aqui só a estrutura, com a cor de destaque em --dv-cor
   (padrão: cor do texto). Para o Google, o robô coloca o mesmo texto em FAQPage (scripts/seo.mjs). */
(function () {
  // lê o json da mesma pasta do script (assim o site de teste usa o do teste)
  var eu = document.currentScript && document.currentScript.src;
  var URL = eu ? eu.replace(/duvidas\.js.*$/, "perguntas.json") : "https://gnarlyeventos.com.br/duvidas/perguntas.json";
  var css = ".dv{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}" +
    ".dv details{border:1px solid var(--dv-borda,rgba(255,255,255,.18));border-radius:var(--dv-raio,12px);background:var(--dv-fundo,rgba(255,255,255,.05))}" +
    ".dv summary{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:56px;padding:12px 16px;cursor:pointer;list-style:none;font-weight:800;font-size:17px;line-height:1.3;-webkit-tap-highlight-color:transparent}" +
    ".dv summary::-webkit-details-marker{display:none}" +
    ".dv summary::after{content:'+';flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--dv-cor,currentColor);color:var(--dv-sobre,#000);font-size:20px;font-weight:900;line-height:1;transition:transform .2s}" +
    ".dv details[open] summary::after{transform:rotate(45deg)}" +
    ".dv p{margin:0;padding:0 16px 16px;font-size:16px;line-height:1.55;opacity:.92}" +
    ".dv a{color:inherit;text-decoration:underline;text-decoration-color:var(--dv-cor,currentColor);text-decoration-thickness:2px;text-underline-offset:3px}";

  function texto(q) {
    var frag = document.createDocumentFragment(), r = q.r, links = (q.links || []).slice();
    while (r) {
      var achou = null, pos = Infinity;
      links.forEach(function (l) { var i = r.indexOf(l.texto); if (i >= 0 && i < pos) { pos = i; achou = l; } });
      if (!achou) { frag.appendChild(document.createTextNode(r)); break; }
      frag.appendChild(document.createTextNode(r.slice(0, pos)));
      var a = document.createElement("a");
      a.href = achou.href; a.textContent = achou.texto;
      if (/^https?:/.test(achou.href)) { a.target = "_blank"; a.rel = "noopener"; }
      frag.appendChild(a);
      r = r.slice(pos + achou.texto.length);
    }
    return frag;
  }

  function monta(alvo, perguntas) {
    var festa = alvo.getAttribute("data-duvidas") || "";
    var ul = document.createElement("ul"); ul.className = "dv";
    perguntas.forEach(function (q, i) {
      var li = document.createElement("li"), d = document.createElement("details"), s = document.createElement("summary"), p = document.createElement("p");
      s.textContent = q.p; p.appendChild(texto(q));
      d.appendChild(s); d.appendChild(p); li.appendChild(d); ul.appendChild(li);
      d.addEventListener("toggle", function () {
        if (d.open && window.gtag) gtag("event", "abrir_duvida", { festa: festa, pergunta: i + 1 });
      });
    });
    alvo.textContent = ""; alvo.appendChild(ul);
  }

  // carrega o texto uma vez e monta onde houver [data-duvidas]; janelas abertas depois chamam GnarlyDuvidas.monta(el)
  var pedido = null, estilo = false;
  function carrega() {
    if (!pedido) pedido = fetch(URL, { cache: "no-cache" }).then(function (r) { return r.json(); });
    return pedido;
  }
  function prepara(alvo) {
    if (!estilo) { estilo = true; var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }
    carrega().then(function (j) { monta(alvo, j.perguntas || []); }).catch(function () {
      var s = alvo.closest("section"); if (s && !s.classList.contains("setlist")) s.hidden = true; else alvo.textContent = "Não consegui carregar as dúvidas agora.";
    });
  }
  window.GnarlyDuvidas = { monta: prepara };
  document.querySelectorAll("[data-duvidas]").forEach(prepara);
})();
