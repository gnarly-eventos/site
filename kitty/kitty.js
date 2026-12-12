// Kitty: site de demonstração. Nada aqui envia dados nem busca eventos; a agenda abaixo é de exemplo.
(() => {
  const RAIZ = document.body.dataset.raiz || "./";
  const AQUI = document.body.dataset.pagina || "";
  const COR = { rosa: "#ff2fc7", azul: "#2b62ff", laranja: "#ff6418", roxo: "#9b4dff" };
  const ZAP = "https://api.whatsapp.com/send?phone=5511957293333";
  const PARADO = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Agenda de exemplo. Quando o site for de verdade, isto vem do sistema de eventos.
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const EVENTOS = [
    { id: 1, dia: "sexta", data: "15.01.27", titulo: "Karaokê da Kitty", cor: "rosa", foto: "palco", toca: "Pop, pagode, sertanejo e o que você pedir", gente: ["DJ da casa", "Você no microfone"] },
    { id: 2, dia: "sábado", data: "16.01.27", titulo: "Noite de abertura", cor: "azul", foto: "frente", toca: "Pop e hits", gente: ["DJ convidado", "DJ da casa"] },
    { id: 3, dia: "sexta", data: "22.01.27", titulo: "Anos 2000 no andar de cima", cor: "laranja", foto: "corredor", toca: "Pop, rock e funk dos anos 2000", gente: ["DJ da casa"] },
    { id: 4, dia: "sábado", data: "23.01.27", titulo: "Duetos", cor: "roxo", foto: "bar", toca: "Karaokê em dupla a noite toda", gente: ["DJ da casa", "Você e mais alguém"] },
  ];

  // =====================================================================
  // Cenas de neon: um ambiente em perspectiva, com tubos que saem de uma
  // parede e chegam na outra, e o reflexo deles no piso.
  // =====================================================================
  function Cena(cv) {
    const tipo = cv.dataset.cena, g = cv.getContext("2d");
    let Ws, Hs, d, f, cx, cy, sn = 0, cs = 1, olho = 1.5, tubos = [], fundo = () => {}, chao = null, fim = 0, rodou = false;

    const cam = (p) => { const y = p[1] - olho, z = p[2]; return [p[0], y * cs - z * sn, y * sn + z * cs]; };
    const tela = (c) => [cx + (f * c[0]) / c[2], cy - (f * c[1]) / c[2], f / c[2]];
    const P = (x, y, z) => tela(cam([x, y, z]));

    // Um trecho de tubo: quadrilátero que afina com a distância.
    function trecho(k, A, B, esp, cor, brilho, blur, alfa) {
      let a = cam(A), b = cam(B); const N = 0.35;
      if (a[2] < N && b[2] < N) return;
      if (a[2] < N) { const t = (N - a[2]) / (b[2] - a[2]); a = a.map((v, i) => v + (b[i] - v) * t); }
      if (b[2] < N) { const t = (N - b[2]) / (a[2] - b[2]); b = b.map((v, i) => v + (a[i] - v) * t); }
      const p = tela(a), q = tela(b), min = 1.2 * d, max = 8 * d;
      const wa = Math.max(Math.min(esp * p[2], max), min) / 2, wb = Math.max(Math.min(esp * q[2], max), min) / 2;
      let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      k.beginPath();
      k.moveTo(p[0] + nx * wa, p[1] + ny * wa); k.lineTo(q[0] + nx * wb, q[1] + ny * wb);
      k.lineTo(q[0] - nx * wb, q[1] - ny * wb); k.lineTo(p[0] - nx * wa, p[1] - ny * wa); k.closePath();
      k.globalAlpha = alfa; k.fillStyle = cor; k.shadowColor = brilho; k.shadowBlur = blur; k.fill();
    }
    const ate = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
    function tubo(T, t) {
      if (t <= 0) return;
      const B = t >= 1 ? T.b : ate(T.a, T.b, t), c = COR[T.cor];
      trecho(g, T.a, B, 0.07, c, c, 24 * d, 1);
      trecho(g, T.a, B, 0.07, c, c, 7 * d, 0.45);
      trecho(g, T.a, B, 0.02, "#ffe9fb", c, 2 * d, 0.5);
    }
    const poli = (pts, cor) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = cor; g.fill(); };
    const degrade = (x0, y0, x1, y1, a, b) => { const r = g.createLinearGradient(x0, y0, x1, y1); r.addColorStop(0, a); r.addColorStop(1, b); return r; };

    // ---- o salão (abertura) e o teto (páginas internas) ----
    function sala() {
      const w = Math.min(Math.max((Ws / Hs) * 6.2, 3), 8.4), H = 3, Z = 8, so = tipo === "teto";
      olho = 1.5;
      if (so) { const a = 0.45; sn = Math.sin(a); cs = Math.cos(a); f = Math.max(Ws * 0.55, Hs * 1.3); cy = Hs * 0.4; }
      else { sn = 0; cs = 1; f = Hs * 0.15 * Z; cy = Hs * 0.5; }
      cx = Ws / 2;
      const zt = (t) => 2 + Math.pow(t, 1.1) * (Z - 2), E = -w / 2, D = w / 2, y = H - 0.03;
      const borda = ([lado, t]) => lado === "e" ? [E, y, zt(t)] : lado === "d" ? [D, y, zt(t)] : lado === "p" ? [E + w * t, y, 2] : [E + w * t, y, Z];
      // Cada tubo sai de um ponto de uma parede e termina em um ponto de outra.
      const mapa = [
        ["e", 0.03, "d", 0.3, "rosa"], ["d", 0.07, "e", 0.44, "azul"], ["e", 0.19, "d", 0.57, "laranja"], ["d", 0.24, "e", 0.36, "roxo"],
        ["e", 0.33, "d", 0.82, "rosa"], ["d", 0.46, "e", 0.72, "azul"], ["e", 0.53, "d", 0.63, "laranja"], ["d", 0.68, "e", 0.96, "roxo"],
        ["e", 0.8, "f", 0.72, "rosa"], ["d", 0.88, "f", 0.22, "azul"], ["e", 0.62, "d", 0.99, "laranja"],
        ["p", 0.12, "f", 0.58, "roxo"], ["p", 0.9, "f", 0.36, "rosa"], ["p", 0.34, "d", 0.9, "azul"], ["p", 0.7, "e", 0.86, "laranja"],
      ];
      tubos = mapa.map(([l1, t1, l2, t2, cor], i) => ({ a: borda([l1, t1]), b: borda([l2, t2]), cor, ini: 0.25 + i * 0.17, dur: 0.75 }));
      if (!so) { // molduras de neon nas paredes, como os espelhos do projeto
        [E + 0.02, D - 0.02].forEach((x, s) => {
          const q = [[x, 0.8, 3.6], [x, 2.2, 3.6], [x, 2.2, 6.4], [x, 0.8, 6.4]];
          q.forEach((p, i) => tubos.push({ a: p, b: q[(i + 1) % 4], cor: "rosa", ini: 2.3 + s * 0.2 + i * 0.12, dur: 0.3, fino: true }));
        });
      }
      chao = so ? null : 0;
      fundo = so ? () => {} : () => {
        g.fillStyle = "#090110"; g.fillRect(0, 0, Ws * d, Hs * d);
        const a = P(E, H, Z), b = P(D, 0, Z), n = 0.4;
        poli([P(E, H, Z), P(E, 0, Z), P(E, 0, n), P(E, H, n)], degrade(a[0], 0, 0, 0, "#34104d", "#12041b"));
        poli([P(D, H, Z), P(D, 0, Z), P(D, 0, n), P(D, H, n)], degrade(b[0], 0, Ws * d, 0, "#34104d", "#12041b"));
        g.fillStyle = degrade(0, a[1], 0, b[1], "#3d1259", "#1c0829"); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        poli([P(E, 0, Z), P(D, 0, Z), P(D, 0, n), P(E, 0, n)], "#07010b");
        const c = P(0, 0, Z), raio = 2.2 * c[2], luz = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], raio);
        luz.addColorStop(0, "rgba(255,47,199,.34)"); luz.addColorStop(1, "rgba(255,47,199,0)");
        g.save(); g.beginPath(); g.rect(0, c[1], cv.width, cv.height - c[1]); g.clip(); g.translate(c[0], c[1]); g.scale(1, 0.45); g.translate(-c[0], -c[1]); g.fillStyle = luz; g.fillRect(c[0] - raio, c[1] - raio, raio * 2, raio * 2); g.restore();
      };
      regiaoChao = () => [P(E, 0, Z), P(D, 0, Z), P(D, 0, 0.4), P(E, 0, 0.4)];
      linhaChao = () => P(0, 0, Z)[1];
    }

    // ---- o palco do karaokê (rodapé): os tubos descem do teto e se juntam no palco ----
    let regiaoChao = () => [], extra = () => {}, linhaChao = () => 0;
    function palco() {
      const H = 3, Z = 7; olho = 1.35; sn = 0; cs = 1;
      f = Math.max(Hs * 1.42, Ws * 0.62); cx = Ws / 2; cy = Hs * 0.47;
      const meia = ((Ws / 2) * Z) / f, abre = Math.min(1.9, meia * 0.52), topo = H - 0.03, pe = [0, 0.42, Z - 0.02];
      const lista = ["rosa", "azul", "laranja", "roxo", "rosa", "azul", "laranja"];
      tubos = [];
      lista.forEach((cor, i) => {
        const u = i / (lista.length - 1) - 0.5, x = u * 2 * abre, quina = [x, topo, Z - 0.02];
        const origem = [x * 3.2 + (i % 2 ? 1.4 : -1.4), topo, 0.6 + (i % 3) * 0.5];
        tubos.push({ a: origem, b: quina, cor, ini: i * 0.14, dur: 0.7, semReflexo: true });
        tubos.push({ a: quina, b: [pe[0] + u * 0.16, pe[1], pe[2]], cor, ini: i * 0.14 + 0.7, dur: 0.6 });
      });
      // os que cruzam dentro do triângulo, de uma beirada à outra
      [[0.86, 0.6, "azul"], [0.66, 0.82, "laranja"], [0.5, 0.36, "rosa"], [0.3, 0.52, "roxo"]].forEach(([ta, tb, cor], i) => {
        const na = (t) => [-abre * t, pe[1] + (topo - pe[1]) * t, Z - 0.03], nb = (t) => [abre * t, pe[1] + (topo - pe[1]) * t, Z - 0.03];
        tubos.push({ a: i % 2 ? nb(ta) : na(ta), b: i % 2 ? na(tb) : nb(tb), cor, ini: 1.9 + i * 0.18, dur: 0.5 });
      });
      const r = Math.min(1.05, meia * 0.42), hp = 0.34, arco = [];
      for (let i = 0; i <= 18; i++) { const a = (Math.PI * i) / 18; arco.push([Math.cos(a) * r, Math.sin(a) * r]); }
      for (let i = 0; i < 18; i++) tubos.push({ a: [arco[i][0], hp, Z - arco[i][1]], b: [arco[i + 1][0], hp, Z - arco[i + 1][1]], cor: "rosa", ini: 2.7, dur: 0.01, fino: true });
      chao = 0;
      fundo = () => {
        const yt = P(0, H, Z)[1], yb = P(0, 0, Z)[1], W = Ws * d;
        g.fillStyle = "#090110"; g.fillRect(0, 0, W, yt);
        g.fillStyle = degrade(0, yt, 0, yb, "#3a1156", "#1a0727"); g.fillRect(0, yt, W, yb - yt);
        g.fillStyle = "#07010b"; g.fillRect(0, yb, W, Hs * d - yb);
      };
      extra = () => { // corpo do palco, por cima do reflexo
        g.save(); g.shadowBlur = 0; g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
        poli([...arco.map(([x, z]) => P(x, hp, Z - z)), ...arco.slice().reverse().map(([x, z]) => P(x, 0, Z - z))], "#150520");
        poli(arco.map(([x, z]) => P(x, hp, Z - z)), "#24093a");
        g.restore();
      };
      linhaChao = () => P(0, 0, Z)[1];
      regiaoChao = () => { const yb = P(0, 0, Z)[1]; return [[0, yb], [Ws * d, yb], [Ws * d, Hs * d], [0, Hs * d]]; };
      // o letreiro do gato fica na parede, ao lado do triângulo
      const placa = cv.parentElement.querySelector(".letreiro");
      if (placa) {
        const lado = Math.min(1.05, meia * 0.36), xc = Math.min(abre + 0.55 + lado / 2, meia - lado / 2 - 0.08), c = P(xc, 1.35, Z);
        placa.style.width = lado * c[2] + "px"; placa.style.left = c[0] + "px"; placa.style.top = c[1] + "px";
      }
    }

    function mede() {
      const r = cv.getBoundingClientRect(); Ws = r.width; Hs = r.height; d = Math.min(devicePixelRatio || 1, 1.6);
      cv.width = Math.round(Ws * d); cv.height = Math.round(Hs * d);
      f = 1; (tipo === "palco" ? palco : sala)(); f *= d; cx *= d; cy *= d;
      tubos.sort((a, b) => Math.max(b.a[2], b.b[2]) - Math.max(a.a[2], a.b[2]));
      fim = Math.max(...tubos.map((t) => t.ini + t.dur));
    }

    function pinta(seg) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.shadowBlur = 0;
      g.clearRect(0, 0, cv.width, cv.height);
      fundo();
      const prog = tubos.map((T) => Math.min(1, Math.max(0, (seg - T.ini) / T.dur))).map((t) => 1 - Math.pow(1 - t, 3));
      const risca = (so) => tubos.forEach((T, i) => {
        if (prog[i] <= 0 || (so && !T.fino)) return;
        if (T.fino) { const B = prog[i] >= 1 ? T.b : ate(T.a, T.b, prog[i]), c = COR[T.cor]; trecho(g, T.a, B, 0.045, c, c, 12 * d, 1); trecho(g, T.a, B, 0.018, "#ffe9fb", c, 2 * d, 0.8); }
        else tubo(T, prog[i]);
      });
      extra();
      g.globalCompositeOperation = "lighter"; risca(false);
      if (chao !== null) { // piso polido: o que está acima da linha do chão aparece espelhado embaixo
        const yb = Math.round(linhaChao()), W = cv.width, resto = cv.height - yb;
        g.save(); const R = regiaoChao(); g.beginPath(); R.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
        g.shadowBlur = 0; g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.8;
        g.translate(0, yb); g.scale(1, -1); g.drawImage(cv, 0, 0, W, yb, 0, -yb, W, yb);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
        g.fillStyle = degrade(0, yb, 0, cv.height, "rgba(9,1,16,.05)", "rgba(9,1,16,.8)"); g.fillRect(0, yb, W, resto);
        g.restore();
        extra(); g.globalCompositeOperation = "lighter"; if (tipo === "palco") risca(true);
      }
    }

    function acende() {
      if (rodou) return; rodou = true;
      if (PARADO) return pinta(99);
      let t0 = null;
      const passo = (t) => { t0 ??= t; const s = (t - t0) / 1000; pinta(s); if (s < fim + 0.1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
    mede(); pinta(tipo === "sala" ? 0 : -1);
    let larg = Ws;
    new ResizeObserver(() => { const w = cv.getBoundingClientRect().width; if (Math.abs(w - larg) < 2) return; larg = w; mede(); pinta(rodou ? 99 : -1); }).observe(cv);
    if (tipo === "palco") new IntersectionObserver((e, o) => e[0].isIntersecting && (acende(), o.disconnect()), { threshold: 0.3 }).observe(cv);
    else acende();
  }

  // =====================================================================
  // Letreiros em SVG: tubo colorido com halo e miolo claro.
  // =====================================================================
  let serie = 0;
  const letreiro = (vb, tracos, rotulo, cor = COR.rosa, extra = "") => {
    const id = "n" + ++serie;
    return `<svg viewBox="${vb}" ${rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true"'} class="tubos">
      <defs><filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <g id="${id}t">${tracos}</g></defs>
      <use href="#${id}t" stroke="${cor}" stroke-width="6.5" filter="url(#${id})"/><use href="#${id}t" stroke="#ffe9fb" stroke-width="2.2"/>${extra}</svg>`;
  };
  // O gato da Kitty: orelhas, focinho de coração e bigodes (desenho próprio).
  const GATO_TRACOS = `<path d="M70 64C61 41 63 21 74 8c14 10 26 26 31 45"/><path d="M170 64c9-23 7-43-4-56-14 10-26 26-31 45"/>
    <path d="M120 112c-12-10-18-18-13-25 5-6 13-2 13 5 0-7 8-11 13-5 5 7-1 15-13 25z"/>
    <path d="M92 93C70 87 44 83 14 85M90 101c-24 0-50 2-80 8M92 109c-20 6-42 14-68 26M148 93c22-6 48-10 78-8M150 101c24 0 50 2 80 8M148 109c20 6 42 14 68 26"/>`;
  const GATO = () => letreiro("0 0 240 146", GATO_TRACOS, "Kitty");
  // O nome escrito só com tubos retos, como os do teto.
  const NOME = () => letreiro("0 0 500 124",
    `<path d="M22 8v108M86 8 22 66M44 47l44 69M138 8v108M176 10h84M218 10v106M286 10h84M328 10v106M392 8l44 56M480 8l-64 108"/>`, "Kitty");
  // Gato sentado, para a parede do palco. O rabo troca de posição como em letreiro de verdade.
  const SENTADO = () => letreiro("0 0 130 150",
    `<path d="M32 138C22 108 30 84 46 72c-9-9-11-21-7-32l-3-24 16 13c7-3 15-3 22 0l16-13-3 24c4 11 2 23-7 32 16 12 24 36 14 66z"/>
     <path d="M48 46q4 4 8 0M64 46q4 4 8 0M60 60c-4-3-5-5-3-7s3 0 3 1c0-1 1-3 3-1s1 4-3 7zM44 56l-17-3M44 61l-17 4M76 56l17-3M76 61l17 4"/>`, "",
    COR.rosa,
    `<g class="rabos" fill="none" stroke-linecap="round"><path d="M94 134c18 0 26-16 20-32"/><path d="M94 134c22-2 30-22 16-36"/><path d="M94 134c16 4 30-4 30-20"/></g>`);

  // ---------- peças ----------
  const cartaz = (e) => {
    const [dd, mm] = e.data.split(".");
    return `<span class="cartaz" style="--a:${COR[e.cor]}"><img src="${RAIZ}fotos/${e.foto}.webp" alt="" loading="lazy">
      <span class="dia"><b>${dd}</b>${MES[+mm - 1]}<br>${e.dia}</span><span class="dizer">${e.titulo}</span></span>`;
  };

  const topo = document.getElementById("topo");
  if (topo) {
    const itens = [["agenda", "Agenda", RAIZ + "#agenda"], ["casa", "A casa", RAIZ + "#casa"], ["cardapio", "Cardápio", RAIZ + "cardapio/"], ["galeria", "Galeria", RAIZ + "galeria/"], ["contato", "Contato", RAIZ + "#contato"]];
    topo.innerHTML = `<a class="marca" href="${RAIZ}" aria-label="Kitty, página inicial">${GATO()}</a>
      <button id="abre-menu" class="botao" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Seções">${itens.map(([k, n, h]) => `<a href="${h}"${k === AQUI ? ' class="aqui" aria-current="page"' : ""}>${n}</a>`).join("")}</nav>`;
    const bt = topo.querySelector("#abre-menu");
    bt.onclick = () => bt.setAttribute("aria-expanded", topo.classList.toggle("aberto"));
    topo.querySelector("nav").onclick = (e) => { if (e.target.tagName === "A") { topo.classList.remove("aberto"); bt.setAttribute("aria-expanded", "false"); } };
    const rola = () => topo.classList.toggle("fundo", scrollY > 40);
    addEventListener("scroll", rola, { passive: true }); rola();
  }

  const rodape = document.getElementById("rodape");
  if (rodape) {
    rodape.innerHTML = `<div class="palco" aria-hidden="true"><canvas data-cena="palco"></canvas><div class="letreiro">${SENTADO()}</div></div>
      <div class="pe">
        <p class="grande">Para maiores de 18 anos</p>
        <p>Obrigatório apresentar documento original com foto. Se beber, não dirija.</p>
        <p><a href="${RAIZ}termos-de-uso/">Termos de uso</a></p>
        <p class="demo">Site de demonstração: datas, preços e textos são exemplos.</p>
      </div>
      <a class="botao zap" href="${ZAP}" target="_blank" rel="noopener">Fale com a gente</a>`;
  }

  document.querySelectorAll("[data-gato]").forEach((e) => (e.innerHTML = GATO()));
  document.querySelectorAll("[data-nome]").forEach((e) => (e.innerHTML = NOME()));

  // ---------- agenda ----------
  const trilho = document.getElementById("trilho");
  if (trilho) {
    trilho.innerHTML = EVENTOS.map((e) => `<a class="festa" href="evento/?e=${e.id}" aria-label="${e.titulo}, ${e.dia} ${e.data}">${cartaz(e)}</a>`).join("");
    document.querySelectorAll("[data-anda]").forEach((b) => (b.onclick = () => trilho.scrollBy({ left: +b.dataset.anda * 330, behavior: "smooth" })));
  }

  // ---------- página do evento ----------
  const pe = document.getElementById("evento");
  if (pe) {
    const e = EVENTOS.find((x) => x.id == new URLSearchParams(location.search).get("e")) || EVENTOS[0];
    document.title = e.titulo + " · Kitty";
    pe.style.setProperty("--c", COR[e.cor]);
    pe.querySelector("[data-quando]").textContent = `${e.dia}, ${e.data.replaceAll(".", "/")}`;
    pe.querySelector("[data-titulo]").textContent = e.titulo;
    pe.querySelector("[data-cartaz]").innerHTML = cartaz(e);
    pe.querySelector("[data-toca]").textContent = e.toca;
    pe.querySelector("[data-gente]").innerHTML = e.gente.map((x) => `<li>${x}</li>`).join("");
    pe.querySelector("[data-fecha]").textContent = `As listas fecham no dia ${e.data.slice(0, 5).replace(".", "/")} às 22h.`;
  }

  // ---------- janelas e formulários (só visual por enquanto) ----------
  document.querySelectorAll("[data-abre]").forEach((b) => (b.onclick = () => document.getElementById(b.dataset.abre).showModal()));
  document.querySelectorAll("[data-fecha-janela]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((j) => j.addEventListener("click", (e) => e.target === j && j.close()));
  document.querySelectorAll("[data-mais]").forEach((b) => (b.onclick = () => {
    const n = b.parentElement.querySelectorAll("[data-linha]").length + 1;
    b.insertAdjacentHTML("beforebegin", `<label data-linha>${b.dataset.mais} ${n}<input type="text" autocomplete="off"></label>`);
    b.previousElementSibling.querySelector("input").focus();
  }));
  document.querySelectorAll("form[data-exemplo]").forEach((fo) => fo.addEventListener("submit", (e) => {
    e.preventDefault(); const a = fo.querySelector(".aviso"); a.hidden = false; a.scrollIntoView({ block: "nearest" });
  }));

  // ---------- galeria ----------
  const luz = document.getElementById("luz");
  if (luz) document.querySelectorAll(".mural button").forEach((b) => (b.onclick = () => {
    const i = b.querySelector("img"); luz.querySelector("img").src = i.src; luz.querySelector("img").alt = i.alt; luz.showModal();
  }));

  // ---------- títulos que se pintam como letra de karaokê ----------
  const canta = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("canta"), canta.unobserve(e.target))), { threshold: 0.6 });
  document.querySelectorAll(".letra").forEach((t) => canta.observe(t));

  document.querySelectorAll("canvas[data-cena]").forEach(Cena);
})();
