// Kitty: site de demonstração. Nada aqui envia dados nem busca eventos; a agenda abaixo é de exemplo.
(() => {
  const RAIZ = document.body.dataset.raiz || "./";
  const AQUI = document.body.dataset.pagina || "";
  const CORES = { rosa: "#ff3fd2", azul: "#3d78ff", laranja: "#ff6a1a", roxo: "#a646ff" };
  const ZAP = "https://api.whatsapp.com/send?phone=5511957293333";

  // Agenda de exemplo. Quando o site for de verdade, isto vem do sistema de eventos.
  const EVENTOS = [
    { id: 1, dia: "sex", data: "15.01.27", curto: "15 jan", titulo: "Karaokê da Kitty", cor: "rosa", semente: 7, toca: "Pop, pagode, sertanejo e o que você pedir", gente: ["DJ da casa", "Você no microfone"] },
    { id: 2, dia: "sáb", data: "16.01.27", curto: "16 jan", titulo: "Noite de abertura", cor: "azul", semente: 21, toca: "Pop e hits", gente: ["DJ convidado", "DJ da casa"] },
    { id: 3, dia: "sex", data: "22.01.27", curto: "22 jan", titulo: "Anos 2000 no andar de cima", cor: "laranja", semente: 33, toca: "Pop, rock e funk dos anos 2000", gente: ["DJ da casa"] },
    { id: 4, dia: "sáb", data: "23.01.27", curto: "23 jan", titulo: "Duetos", cor: "roxo", semente: 48, toca: "Karaokê em dupla a noite toda", gente: ["DJ da casa", "Você e mais alguém"] },
  ];

  // ---------- linhas de neon ----------
  const sorteio = (s) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const tubo = (x1, y1, x2, y2, cor, i) => {
    const l = `x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"`;
    return `<g class="tubo" style="--c:${cor};--d:${(i * 0.13).toFixed(2)}s"><line class="halo" ${l}/><line class="brilho" ${l}/><line class="nucleo" ${l}/></g>`;
  };
  // Linhas de borda a borda, como no teto do projeto.
  function cruzadas(svg) {
    const r = sorteio(+svg.dataset.semente || 1), n = +svg.dataset.n || 12, W = 1000, H = 600;
    const lista = (svg.dataset.cores || "rosa,azul,laranja,roxo").split(",").map((c) => CORES[c]);
    const borda = (lado) => lado === 0 ? [0, r() * H] : lado === 1 ? [W, r() * H] : lado === 2 ? [r() * W, 0] : [r() * W, H];
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = i % 3 === 2 ? 2 : 0, b = a === 2 ? 3 : 1;
      const [x1, y1] = borda(a), [x2, y2] = borda(b);
      s += tubo(x1, y1, x2, y2, lista[i % lista.length], i);
    }
    pinta(svg, W, H, s);
  }
  // Linhas que descem do teto e se juntam no palco, como no palco do karaokê.
  function funil(svg) {
    const r = sorteio(+svg.dataset.semente || 5), W = 1000, H = 600, lista = Object.values(CORES);
    let s = "";
    for (let i = 0; i < 11; i++) s += tubo(i * 100 + (r() - 0.5) * 60, 0, 500 + (i - 5) * 9, H, lista[i % 4], i);
    for (let i = 0; i < 4; i++) { const y = 90 + i * 95; s += tubo(500 - (H - y) * 0.78, y + (r() - 0.5) * 60, 500 + (H - y) * 0.78, y + (r() - 0.5) * 60, lista[(i + 1) % 4], i + 11); }
    pinta(svg, W, H, s);
  }
  function pinta(svg, W, H, s) {
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("linhas");
    svg.innerHTML = s;
  }
  const desenha = (raiz = document) => {
    raiz.querySelectorAll("svg[data-linhas]").forEach((s) => (s.dataset.linhas === "funil" ? funil : cruzadas)(s));
    raiz.querySelectorAll("[data-gato]").forEach((e) => (e.innerHTML = GATO));
  };

  // ---------- o gato em LED (desenho próprio: orelhas, focinho e bigodes) ----------
  const GATO = `<svg viewBox="0 0 200 134" role="img" aria-label="Kitty"><g class="gato-led">
    <path d="M44 60 56 16q4-9 11-1l25 31z"/><path d="M156 60 144 16q-4-9-11-1l-25 31z"/>
    <path d="M100 106c-9-8-15-14-11-21 4-5 11-2 11 4 0-6 7-9 11-4 4 7-2 13-11 21z"/>
    <path d="M76 88 30 76M73 97l-47 1M76 106l-44 16M124 88l46-12M127 97l47 1M124 106l44 16"/></g></svg>`;

  const cartaz = (e) => `<div class="cartaz" style="--a:${CORES[e.cor]}">
    <svg data-linhas data-semente="${e.semente}" data-n="7"></svg>
    <span class="em-cima">${e.dia} · ${e.curto}</span>
    <span class="dizer neon">${e.titulo}</span>
    <span class="embaixo">Kitty · 23h</span></div>`;

  // ---------- topo e rodapé (iguais em todas as páginas) ----------
  const topo = document.getElementById("topo");
  if (topo) {
    const itens = [["agenda", "Agenda", RAIZ + "#agenda"], ["casa", "A casa", RAIZ + "#casa"], ["cardapio", "Cardápio", RAIZ + "cardapio/"], ["galeria", "Galeria", RAIZ + "galeria/"], ["contato", "Contato", RAIZ + "#contato"]];
    topo.innerHTML = `<a class="marca neon" href="${RAIZ}" aria-label="Kitty, página inicial"><span data-gato></span></a>
      <button id="abre-menu" class="botao" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Seções">${itens.map(([k, n, h]) => `<a href="${h}"${k === AQUI ? ' class="aqui" aria-current="page"' : ""}>${n}</a>`).join("")}</nav>`;
    const bt = topo.querySelector("#abre-menu");
    const fecha = () => { topo.classList.remove("aberto"); bt.setAttribute("aria-expanded", "false"); };
    bt.onclick = () => { const a = topo.classList.toggle("aberto"); bt.setAttribute("aria-expanded", a); };
    topo.querySelector("nav").onclick = (e) => e.target.tagName === "A" && fecha();
    const rola = () => topo.classList.toggle("fundo", scrollY > 40);
    addEventListener("scroll", rola, { passive: true }); rola();
  }
  const rodape = document.getElementById("rodape");
  if (rodape) {
    rodape.innerHTML = `<div class="cena" aria-hidden="true">
        <svg data-linhas="funil"></svg><div class="chao"></div><div class="palquinho"></div>
        <div class="gata"><svg viewBox="0 0 220 124"><g class="gato-led" stroke-width="4">
          <path class="rabo" d="M54 60C30 58 22 34 38 18"/>
          <line class="perna p1" x1="68" y1="78" x2="68" y2="112"/><line class="perna p3" x1="124" y1="78" x2="124" y2="112"/>
          <rect class="cheio" x="50" y="48" width="100" height="36" rx="18"/>
          <line class="perna p2" x1="80" y1="80" x2="80" y2="112"/><line class="perna p4" x1="136" y1="80" x2="136" y2="112"/>
          <circle class="cheio" cx="166" cy="44" r="23"/>
          <path class="cheio" d="M148 30l3-22 15 13zM170 21l15-13 2 23z"/>
          <path d="M159 42v5M177 42v5M165 53l3 3 3-3M150 52l-12-3M150 57l-12 3M186 52l12-3M186 57l12 3" stroke-width="3"/>
        </g></svg></div>
      </div>
      <div class="pe">
        <a class="botao roxo" href="${RAIZ}termos-de-uso/">Termos de uso</a>
        <p><strong>Para maiores de 18 anos.</strong> Obrigatório apresentar documento original com foto.</p>
        <p>Se beber, não dirija.</p>
        <p class="demo">Site de demonstração: datas, preços e textos são exemplos.</p>
      </div>
      <a class="botao zap" href="${ZAP}" target="_blank" rel="noopener">Fale com a gente</a>`;
  }

  // ---------- agenda na inicial ----------
  const trilho = document.getElementById("trilho");
  if (trilho) {
    trilho.innerHTML = EVENTOS.map((e) => `<a class="festa" href="evento/?e=${e.id}">
      <span class="quando">${e.dia} ${e.data}</span><span class="nome">${e.titulo}</span>${cartaz(e)}</a>`).join("");
    document.querySelectorAll("[data-anda]").forEach((b) => (b.onclick = () => trilho.scrollBy({ left: +b.dataset.anda * 326, behavior: "smooth" })));
  }

  // ---------- página do evento ----------
  const pe = document.getElementById("evento");
  if (pe) {
    const e = EVENTOS.find((x) => x.id == new URLSearchParams(location.search).get("e")) || EVENTOS[0];
    document.title = e.titulo + " · Kitty";
    pe.querySelector("[data-quando]").textContent = `${e.dia} ${e.data}`;
    pe.querySelector("[data-titulo]").textContent = e.titulo;
    pe.querySelector("[data-cartaz]").innerHTML = cartaz(e);
    pe.querySelector("[data-toca]").textContent = e.toca;
    pe.querySelector("[data-gente]").innerHTML = e.gente.map((g) => `<li>${g}</li>`).join("");
    pe.querySelector("[data-fecha]").textContent = `As listas fecham no dia ${e.data.slice(0, 5).replace(".", "/")} às 22h.`;
  }

  // ---------- janelas e formulários (só visual por enquanto) ----------
  document.querySelectorAll("[data-abre]").forEach((b) => (b.onclick = () => document.getElementById(b.dataset.abre).showModal()));
  document.querySelectorAll("[data-fecha-janela]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => e.target === d && d.close()));
  document.querySelectorAll("[data-mais]").forEach((b) => (b.onclick = () => {
    const n = b.parentElement.querySelectorAll("[data-nome]").length + 1;
    b.insertAdjacentHTML("beforebegin", `<label data-nome>${b.dataset.mais} ${n}<input type="text" autocomplete="off"></label>`);
    b.previousElementSibling.querySelector("input").focus();
  }));
  document.querySelectorAll("form[data-exemplo]").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const a = f.querySelector(".aviso"); a.hidden = false; a.scrollIntoView({ block: "nearest" });
  }));

  // ---------- galeria ----------
  const luz = document.getElementById("luz");
  if (luz) document.querySelectorAll(".mural button").forEach((b) => (b.onclick = () => {
    const i = b.querySelector("img"); luz.querySelector("img").src = i.src; luz.querySelector("img").alt = i.alt; luz.showModal();
  }));

  desenha();
})();
