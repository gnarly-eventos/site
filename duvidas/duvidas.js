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
    ".dv-todas{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:12px;padding:0 16px;border:2px solid var(--dv-borda,currentColor);border-radius:999px;background:var(--dv-cor,transparent);color:var(--dv-sobre,inherit);font-weight:900;font-size:16px;text-decoration:none}" +
    ".dv a{color:inherit;text-decoration:underline;text-decoration-color:var(--dv-cor,currentColor);text-decoration-thickness:2px;text-underline-offset:3px}";

  function texto(q) {
    var frag = document.createDocumentFragment(), r = q.r, links = (q.links || []).slice();
    while (r) {
      var achou = null, pos = Infinity;
      links.forEach(function (l) { var i = r.indexOf(l.texto); if (i >= 0 && i < pos) { pos = i; achou = l; } });
      if (!achou) { frag.appendChild(document.createTextNode(r)); break; }
      frag.appendChild(document.createTextNode(r.slice(0, pos)));
      var a = document.createElement("a");
      a.textContent = achou.texto;
      if (achou.href === "ingressos") { a.href = "#ingressos"; a.setAttribute("data-dv-ingressos", ""); }   /* ingressos da própria página */
      else { a.href = achou.href; if (/^https?:/.test(achou.href)) { a.target = "_blank"; a.rel = "noopener"; } }
      frag.appendChild(a);
      r = r.slice(pos + achou.texto.length);
    }
    return frag;
  }

  function monta(alvo, perguntas, sem) {
    var festa = alvo.getAttribute("data-duvidas") || "";
    perguntas = perguntas.filter(function (q) { return !q.mais; });   /* as "mais" são só da página /duvidas/ */
    if (sem) perguntas = perguntas.filter(function (q) { return sem.indexOf(q.id) < 0; });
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
    /* a lista completa fica na página /duvidas/, nas cores da festa */
    var k = { nost: "nostalgias", "2000": "nostalgias", antr2k: "nostalgias", gnarly: "" }[festa]; if (k === undefined) k = festa;
    var mais = document.createElement("a"); mais.className = "dv-todas"; mais.href = "/duvidas/" + (k ? "?e=" + k : ""); mais.textContent = "Ver todas as dúvidas ›";
    mais.addEventListener("click", function () { if (window.gtag) gtag("event", "ver_todas_duvidas", { festa: festa }); });
    alvo.appendChild(mais);
  }

  // carrega o texto uma vez e monta onde houver [data-duvidas]; janelas abertas depois chamam GnarlyDuvidas.monta(el)
  var pedido = null, estilo = false;
  function carrega() {
    if (!pedido) pedido = fetch(URL, { cache: "no-cache" }).then(function (r) { return r.json(); });
    return pedido;
  }
  function prepara(alvo, sem) {
    if (!estilo) { estilo = true; var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }
    carrega().then(function (j) { monta(alvo, j.perguntas || [], sem); }).catch(function () {
      var s = alvo.closest("section"); if (s && !s.classList.contains("setlist")) s.hidden = true; else alvo.textContent = "Não consegui carregar as dúvidas agora.";
    });
  }
  window.GnarlyDuvidas = { monta: prepara, atendimento: atendimento };

  /* ---------- Atendimento: janela de dúvidas antes do WhatsApp ----------
     Só um passo antes do WhatsApp em cada caminho:
     - link com data-duvidas-antes (atalho Atendimento da inicial, Fale conosco do Michael, 404): abre a janela;
       o botão "Falar no WhatsApp" dela segue para o mesmo link. Navegador sem janela: vai direto.
     - botão com data-ver-duvidas (nas folhas de Fale conosco, acima do "Sim, me transfere"): abre a janela,
       e o WhatsApp dela usa o link do #transfere (ou .wa-go) da página.
     O resto ("Sim, me transfere", telefone do rodapé, aniversariante, mensagem escrita) vai direto. */
  var TEMAS = {
    gnarly: "",
    antr: "--jd-fundo:#fffdf7;--jd-tinta:#1c1214;--jd-cor:#7d0a1c;--jd-sobre:#fff;--jd-borda:#1c1214;--jd-sombra:5px 5px 0 #1c1214;--jd-fonte:'Graduate',Georgia,serif;--jd-tit-estilo:normal;--jd-tit-peso:400;--jd-tit-largura:100%;--jd-veu:rgba(40,4,10,.75)",
    nost: "--jd-fundo:#fff6e0;--jd-tinta:#3b2416;--jd-cor:#7b2cbf;--jd-sobre:#fff;--jd-borda:#3b2416;--jd-sombra:5px 5px 0 #3b2416;--jd-fonte:'Bungee','Arial Black',sans-serif;--jd-tit-estilo:normal;--jd-tit-peso:400;--jd-tit-largura:100%;--jd-veu:rgba(59,36,22,.7)",
    michael: "--jd-fundo:#0d0d10;--jd-tinta:#f4f2ed;--jd-cor:#c9b26b;--jd-sobre:#141003;--jd-borda:rgba(255,255,255,.25);--jd-sombra:0 24px 70px rgba(0,0,0,.7);--jd-raio:6px;--jd-fonte:'Archivo',sans-serif;--jd-tit-estilo:normal;--jd-tit-peso:800;--jd-tit-largura:118%;--jd-veu:rgba(0,0,0,.82);--jd-cartao:#16161a",
    lovatic: "--jd-fundo:#1a0d14;--jd-tinta:#fff3f8;--jd-cor:#ff1f8c;--jd-sobre:#fff;--jd-borda:#ff1f8c;--jd-sombra:0 0 30px rgba(255,31,140,.55);--jd-fonte:'Anton',Impact,sans-serif;--jd-tit-estilo:normal;--jd-tit-peso:400;--jd-tit-largura:100%;--jd-veu:rgba(11,7,9,.82);--jd-cartao:#24121c",
    harry: "--jd-fundo:#fff3df;--jd-tinta:#3b1d12;--jd-cor:#ff5fa2;--jd-sobre:#fff;--jd-borda:#3b1d12;--jd-sombra:5px 5px 0 #3b1d12;--jd-raio:20px;--jd-fonte:'Shrikhand',Georgia,serif;--jd-tit-estilo:normal;--jd-tit-peso:400;--jd-tit-largura:100%;--jd-tit-caixa:none;--jd-veu:rgba(59,29,18,.6)"
  };
  var cssJanela = ".jd{width:min(520px,calc(100% - 24px));max-height:calc(100% - 32px);margin:auto;padding:0;border:3px solid var(--jd-borda,#000);border-radius:var(--jd-raio,18px);box-shadow:var(--jd-sombra,6px 6px 0 #000);background:var(--jd-fundo,#fff);color:var(--jd-tinta,#0A0A0A);overflow:hidden;display:none;flex-direction:column;font-family:Inter,Nunito,system-ui,-apple-system,'Segoe UI',sans-serif}" +
    ".jd[open]{display:flex;animation:jd-entra .35s cubic-bezier(.2,1.4,.4,1) both}" +
    "@keyframes jd-entra{from{opacity:0;transform:scale(.88) rotate(-3deg)}}" +
    "@media (prefers-reduced-motion:reduce){.jd[open]{animation:none}}" +
    ".jd::backdrop{background:var(--jd-veu,rgba(0,4,90,.72))}" +
    ".jd-topo{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 14px 12px 18px;border-bottom:3px solid var(--jd-borda,#000);background:var(--jd-cor,#000CFF);color:var(--jd-sobre,#fff)}" +
    ".jd-topo h2{margin:0;font-family:var(--jd-fonte,'Archivo',Inter,sans-serif);font-weight:var(--jd-tit-peso,900);font-style:var(--jd-tit-estilo,italic);font-stretch:var(--jd-tit-largura,125%);text-transform:var(--jd-tit-caixa,uppercase);font-size:1.35rem;line-height:1.1;letter-spacing:.01em}" +
    ".jd:not([data-tema]) .jd-topo h2,.jd[data-tema=gnarly] .jd-topo h2{text-shadow:2px 2px 0 #000}" +
    ".jd-x{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;border:2.5px solid var(--jd-borda,#000);border-radius:50%;background:var(--jd-fundo,#fff);color:var(--jd-tinta,#000);font:900 1.2rem/1 system-ui,sans-serif;cursor:pointer}" +
    ".jd-x:active{transform:translate(1px,1px)}" +
    ".jd-corpo{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px 14px 8px;--dv-borda:var(--jd-borda,#000);--dv-fundo:var(--jd-cartao,#fff);--dv-cor:var(--jd-cor,#000CFF);--dv-sobre:var(--jd-sobre,#fff);--dv-raio:12px}" +
    ".jd-corpo .dv details{border-width:2px}" +
    ".jd-corpo .dv summary{font-size:16px}" +
    ".jd-corpo .dv p{font-weight:500;opacity:.95}" +
    ".jd-pe{padding:14px 14px 16px;border-top:3px solid var(--jd-borda,#000);text-align:center}" +
    ".jd-pe p{margin:0 0 10px;font-weight:800;font-size:.95rem}" +
    ".jd-zap{display:flex;align-items:center;justify-content:center;min-height:52px;border:2.5px solid var(--jd-borda,#000);border-radius:999px;background:var(--jd-cor,#000CFF);color:var(--jd-sobre,#fff);box-shadow:3px 3px 0 var(--jd-borda,#000);font-weight:900;font-size:.95rem;letter-spacing:.05em;text-transform:uppercase;text-decoration:none}" +
    ".jd-zap:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--jd-borda,#000)}" +
    "html.jd-aberta{overflow:hidden}";

  function tema() {
    var f = document.documentElement.getAttribute("data-festa");
    if (f) return (f === "2000" || f === "nostalgias") ? "nost" : (TEMAS[f] !== undefined ? f : "gnarly");
    var pasta = (location.pathname.split("/")[1] || "").toLowerCase();
    if (pasta === "antr2k" || pasta === "2000") return "nost";   /* a área de trabalho da antr2k é só da Nostalgias (a ANTR tem página própria) */
    return TEMAS[pasta] !== undefined ? pasta : "gnarly";
  }

  var janela = null, lista = null, zap = null, montada = false;
  function criaJanela() {
    var st = document.createElement("style"); st.textContent = cssJanela; document.head.appendChild(st);
    janela = document.createElement("dialog"); janela.className = "jd"; janela.setAttribute("aria-labelledby", "jd-tit");
    janela.innerHTML = '<div class="jd-topo"><h2 id="jd-tit">Dúvidas</h2><button type="button" class="jd-x" aria-label="Fechar">✕</button></div>' +
      '<div class="jd-corpo"><div class="jd-lista">Carregando…</div></div>' +
      '<div class="jd-pe"><p>Não achou sua resposta?</p><a class="jd-zap" target="_blank" rel="noopener">Falar no WhatsApp ›</a></div>';
    document.body.appendChild(janela);
    lista = janela.querySelector(".jd-lista"); zap = janela.querySelector(".jd-zap");
    janela.querySelector(".jd-x").addEventListener("click", function () { janela.close(); });
    janela.addEventListener("click", function (e) { if (e.target === janela) janela.close(); });   /* tocar fora fecha */
    janela.addEventListener("close", function () { document.documentElement.classList.remove("jd-aberta"); });
    zap.addEventListener("click", function () {
      try { if (window.gtag) gtag("event", "clique_whatsapp", { festa: janela.getAttribute("data-tema"), origem: "duvidas" }); } catch (_) {}
      setTimeout(function () { janela.close(); }, 300);
    });
  }
  function atendimento(url) {
    if (!janela) criaJanela();
    var t = tema();
    janela.setAttribute("data-tema", t); janela.setAttribute("style", TEMAS[t] || "");
    zap.href = url || "https://wa.me/5511957293333";
    if (!montada) { montada = true; lista.setAttribute("data-duvidas", t); prepara(lista, ["contato"]); }
    janela.showModal(); document.documentElement.classList.add("jd-aberta");
    janela.querySelector(".jd-corpo").scrollTop = 0;
    try { if (window.gtag) gtag("event", "abrir_atendimento", { festa: t }); } catch (_) {}
  }
  var temJanela = typeof document.createElement("dialog").showModal === "function";
  /* link "Pelo Sympla" das dúvidas: fecha a janela (se aberta) e mostra os ingressos da página, do jeito de cada uma */
  function vaiIngressos() {
    if (janela && janela.open) janela.close();
    var t = tema(), q = function (sel) { return document.querySelector(sel); }, rola = function (el) { if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return !!el; };
    if (t === "nost" && typeof window.abrir === "function") { window.abrir("ingressos"); return; }   /* área de trabalho: janela de ingressos */
    if (t === "lovatic" && q('.pedal[data-tela="ingressos"]')) { q('.pedal[data-tela="ingressos"]').click(); rola(q("#set")); return; }
    if (t === "harry") { var f = q("#veu:not([hidden]) #folha-fechar") || (q("#veu:not([hidden])") && q("#folha-fechar")); if (f) f.click(); if (rola(q("#destaque"))) return; }
    if (t === "antr" && q('[data-ir="ingressos"]')) { q('[data-ir="ingressos"]').click(); return; }
    if (rola(q("#ingressos") || q("#agenda"))) return;
    location.href = "/#agenda";
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("a[data-dv-ingressos]")) { e.preventDefault(); vaiIngressos(); return; }
    var b = e.target.closest("[data-ver-duvidas]");
    if (b) {
      var w = document.querySelector("#transfere,a.wa-go"), url = w ? w.href : "https://wa.me/5511957293333";
      e.preventDefault();
      if (temJanela) atendimento(url); else location.href = url;
      return;
    }
    if (!temJanela || !e.isTrusted || e.defaultPrevented || e.button) return;
    var a = e.target.closest("a[data-duvidas-antes]");
    if (!a) return;
    e.preventDefault();
    atendimento(a.href);
  }, true);

  document.querySelectorAll("[data-duvidas]").forEach(prepara);
})();
