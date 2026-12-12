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
      const H = 3, Z = 8, so = tipo === "teto", w = Math.min(Math.max((0.62 * Ws * Z) / (Hs * 0.15 * Z), 3), 9.5);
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
      if (!so && w > 4.4) { // molduras de neon nas paredes, como os espelhos do projeto
        [E + 0.02, D - 0.02].forEach((x, s) => {
          const q = [[x, 0.8, 5.3], [x, 2.2, 5.3], [x, 2.2, 7.4], [x, 0.8, 7.4]];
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

    let regiaoChao = () => [], extra = () => {}, linhaChao = () => 0;

    function mede() {
      const r = cv.getBoundingClientRect(); Ws = r.width; Hs = r.height; d = Math.min(devicePixelRatio || 1, 1.6);
      cv.width = Math.round(Ws * d); cv.height = Math.round(Hs * d);
      sala(); f *= d; cx *= d; cy *= d;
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
    let alt = Hs;
    new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (Math.abs(r.width - larg) < 2 && Math.abs(r.height - alt) < (larg > 760 ? 2 : 90)) return; larg = r.width; alt = r.height; mede(); pinta(rodou ? 99 : -1); }).observe(cv);
    acende();
  }


  // =====================================================================
  // Rodapé: a gata atravessa a casa. A parede passa atrás dela, em volta sem emenda.
  // =====================================================================
  function Passeio(cv) {
    const g = cv.getContext("2d"), CG = { perto: "#f23fc4", claro: "#ff7fe0", longe: "#a81f8e", olho: "#2a0638", brilho: "#ff2fc7" };
    let Ws, Hs, d, m, tetoY, chaoY, S, parede, mesas, vel, visivel = false, t0 = null, girando = false;
    const folha = document.createElement("canvas"), gf = folha.getContext("2d");
    const T = 1.3, COMP = 25, COMP_M = 15; // segundos por passada; metros de parede e de mesas até repetir

    const neon = (k, pts, cor, w, fecha) => { // tubo de neon por uma lista de pontos
      k.save(); k.lineCap = k.lineJoin = "round"; k.globalCompositeOperation = "lighter";
      k.beginPath(); pts.forEach((p, i) => (i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]))); if (fecha) k.closePath();
      k.strokeStyle = cor; k.shadowColor = cor; k.lineWidth = w; k.shadowBlur = 22 * d; k.stroke();
      k.shadowBlur = 8 * d; k.globalAlpha = 0.5; k.stroke();
      k.strokeStyle = "#ffe9fb"; k.lineWidth = w * 0.32; k.shadowBlur = 2 * d; k.globalAlpha = 0.55; k.stroke(); k.restore();
    };
    const espelha = (c, k, y) => { // piso polido: copia de cabeça para baixo o que está acima da linha y
      k.save(); k.globalAlpha = 0.5; k.globalCompositeOperation = "lighter"; k.translate(0, y); k.scale(1, -1); k.drawImage(c, 0, 0, c.width, y, 0, -y, c.width, y); k.restore();
      const r = k.createLinearGradient(0, y, 0, c.height); r.addColorStop(0, "rgba(9,1,16,.1)"); r.addColorStop(1, "rgba(9,1,16,.92)"); k.fillStyle = r; k.fillRect(0, y, c.width, c.height - y);
    };

    function monta() {
      const r = cv.getBoundingClientRect(); Ws = r.width; Hs = r.height; d = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(Ws * d); cv.height = Math.round(Hs * d);
      tetoY = Hs * 0.1 * d; chaoY = Hs * 0.6 * d; m = (chaoY - tetoY) / 3; S = Math.min(Hs * 0.36, Ws * 0.42) * d;
      vel = (window.GATA.PASSO * S) / (window.GATA.APOIO * T);
      const X = (x) => x * m, Y = (y) => chaoY - y * m, R = "#ff2fc7", A = "#2b62ff", L = "#ff6418", V = "#9b4dff", w = Math.max(3 * d, m * 0.045);

      // ---- a parede ----
      parede = document.createElement("canvas"); parede.width = Math.round(COMP * m); parede.height = cv.height;
      const k = parede.getContext("2d"), W = parede.width;
      k.fillStyle = "#090110"; k.fillRect(0, 0, W, tetoY);
      let gr = k.createLinearGradient(0, tetoY, 0, chaoY); gr.addColorStop(0, "#3b1157"); gr.addColorStop(1, "#1b0828"); k.fillStyle = gr; k.fillRect(0, tetoY, W, chaoY - tetoY);
      k.fillStyle = "#07010b"; k.fillRect(0, chaoY, W, cv.height - chaoY);
      const T2 = (x1, y1, x2, y2, c) => neon(k, [[X(x1), Y(y1)], [X(x2), Y(y2)]], c, w);
      // 1. tubos cruzados: cada um sai do teto e termina na parede
      T2(0.7, 2.97, 2.5, 1.05, R); T2(1.5, 1.25, 3.7, 2.97, A); T2(2.7, 2.97, 4.5, 1.4, L); T2(3.4, 0.95, 5.7, 2.97, V); T2(0.9, 2.1, 5.3, 1.85, R);
      // 2. espelho com moldura de neon
      k.fillStyle = "rgba(255,255,255,.05)"; k.fillRect(X(6.5), Y(2.15), X(2.3), m * 1.4);
      neon(k, [[X(6.5), Y(2.15)], [X(8.8), Y(2.15)], [X(8.8), Y(0.75)], [X(6.5), Y(0.75)]], R, w * 0.75, true);
      // 3. palco do karaokê: os tubos descem e se juntam
      const pe = [11.9, 0.46];
      [[9.7, R], [10.6, A], [11.5, L], [12.3, V], [13.2, R], [14.1, A]].forEach(([x, c], i) => T2(x, 2.97, pe[0] + (i - 2.5) * 0.05, pe[1], c));
      T2(10.15, 2.4, 13.3, 2.0, L); T2(13.45, 2.2, 11.0, 1.55, R); T2(11.2, 1.3, 12.75, 1.05, V);
      k.fillStyle = "#150520"; k.beginPath(); k.roundRect(X(10.7), Y(0.36), X(2.4), m * 0.36, [m * 0.12, m * 0.12, 0, 0]); k.fill();
      neon(k, [[X(10.76), Y(0.37)], [X(13.04), Y(0.37)]], R, w * 0.8);
      // 4. o letreiro do gato
      k.save(); k.translate(X(15.1), Y(2.35)); k.scale(m / 150, m / 150); k.lineCap = k.lineJoin = "round"; k.globalCompositeOperation = "lighter";
      const gato = new Path2D(GATO_D.join(""));
      k.strokeStyle = R; k.shadowColor = R; k.lineWidth = 7; k.shadowBlur = 22 * d; k.stroke(gato); k.shadowBlur = 8 * d; k.stroke(gato);
      k.strokeStyle = "#ffe9fb"; k.lineWidth = 2.4; k.shadowBlur = 0; k.globalAlpha = 0.7; k.stroke(gato); k.restore();
      // 5. porta com luz quente
      k.fillStyle = "#0b0211"; k.fillRect(X(18.1), Y(2.2), X(1), m * 2.2);
      k.save(); k.shadowColor = "#ff9d3c"; k.shadowBlur = 16 * d; k.fillStyle = "#ffc27a"; k.fillRect(X(18.42), Y(1.75), X(0.36), m * 0.5); k.restore();
      // 6. o bar: luz laranja lavando a parede e balcão com luz rosa embaixo
      [20.3, 21.5, 22.7].forEach((x) => { const c = k.createRadialGradient(X(x), Y(2.9), 0, X(x), Y(2.1), m * 1.15); c.addColorStop(0, "rgba(255,150,40,.85)"); c.addColorStop(0.35, "rgba(255,100,24,.32)"); c.addColorStop(1, "rgba(255,100,24,0)");
        k.save(); k.globalCompositeOperation = "lighter"; k.beginPath(); k.rect(X(x - 1), Y(2.95), X(2), m * 2.4); k.clip(); k.fillStyle = c; k.fillRect(X(x - 1.2), Y(3), X(2.4), m * 2.6); k.restore(); });
      k.fillStyle = "#12041b"; k.fillRect(X(19.8), Y(1.08), X(3.5), m * 1.08); k.fillStyle = "#2c0f40"; k.fillRect(X(19.72), Y(1.14), X(3.66), m * 0.08);
      neon(k, [[X(19.9), Y(0.1)], [X(23.2), Y(0.1)]], R, w * 0.8);
      espelha(parede, k, Math.round(chaoY));

      // ---- as mesas, mais perto de quem olha ----
      const m2 = m * 1.3, base = Math.round(chaoY + Hs * 0.09 * d);
      mesas = document.createElement("canvas"); mesas.width = Math.round(COMP_M * m2); mesas.height = cv.height;
      const q = mesas.getContext("2d");
      [2.2, 7.4, 11.9].forEach((x, i) => {
        const cx = x * m2, topo = base - 1.08 * m2;
        q.fillStyle = "#0a0210"; q.fillRect(cx - m2 * 0.022, topo, m2 * 0.044, 1.08 * m2);
        q.beginPath(); q.ellipse(cx, base, m2 * 0.2, m2 * 0.035, 0, 0, 7); q.fill();
        q.beginPath(); q.ellipse(cx, topo, m2 * 0.34, m2 * 0.04, 0, 0, 7); q.fill();
        q.save(); q.globalCompositeOperation = "lighter"; q.shadowColor = "#ff9d3c"; q.shadowBlur = 14 * d; q.fillStyle = "#ffc27a"; q.fillRect(cx + m2 * 0.07, topo - m2 * 0.1, m2 * 0.06, m2 * 0.07); q.restore();
        q.strokeStyle = "#5c1f4f"; q.lineWidth = 1.5 * d; const cor = [R, "#ff6aa8", L][i];
        for (let j = 0; j < 7; j++) { const a = -1.9 + j * 0.2, fx = cx - m2 * 0.08 + Math.cos(a) * m2 * (0.17 + (j % 2) * 0.05), fy = topo - m2 * 0.06 + Math.sin(a) * m2 * (0.2 + (j % 3) * 0.04);
          q.beginPath(); q.moveTo(cx - m2 * 0.08, topo - m2 * 0.05); q.lineTo(fx, fy); q.stroke(); q.fillStyle = cor; q.beginPath(); q.arc(fx, fy, m2 * 0.028, 0, 7); q.fill(); }
        q.fillStyle = "rgba(255,255,255,.22)"; q.fillRect(cx - m2 * 0.115, topo - m2 * 0.11, m2 * 0.07, m2 * 0.1);
      });
      q.save(); q.globalAlpha = 0.28; q.translate(0, base); q.scale(1, -1); q.drawImage(mesas, 0, 0, mesas.width, base, 0, -base, mesas.width, base); q.restore();
    }

    function quadro(seg) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; g.globalCompositeOperation = "source-over";
      const anda = seg * vel, laco = (c, f) => { let x = -((anda * f) % c.width); for (; x < cv.width; x += c.width) g.drawImage(c, x, 0); };
      laco(parede, 0.8); laco(mesas, 0.93);
      const gx = Math.round(cv.width * (Ws > 760 ? 0.32 : 0.56)), gy = Math.round(chaoY + Hs * 0.21 * d), fase = (seg / T) % 1;
      // a gata é desenhada à parte e depois carimbada duas vezes: de pé, com brilho, e de cabeça para baixo no piso
      const lw = Math.ceil(S * 2.1), lh = Math.ceil(S * 1.1), ox = Math.round(S * 1.25);
      if (folha.width !== lw || folha.height !== lh) { folha.width = lw; folha.height = lh; }
      gf.setTransform(1, 0, 0, 1, 0, 0); gf.clearRect(0, 0, lw, lh); gf.translate(ox, lh - 2); window.desenhaGata(gf, fase, S, CG);
      g.save(); g.globalAlpha = 0.2; g.translate(gx - ox, gy + lh - 4 - S * 0.03); g.scale(1, -1); g.drawImage(folha, 0, 0); g.restore();
      g.save(); g.shadowColor = CG.brilho; g.shadowBlur = 22 * d; g.drawImage(folha, gx - ox, gy - lh + 2); g.restore();
    }
    function gira(t) {
      if (!visivel) { girando = false; return; }
      t0 ??= t; quadro((t - t0) / 1000); requestAnimationFrame(gira);
    }
    monta(); quadro(0.4);
    let larg = Ws, alt = Hs;
    new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (Math.abs(r.width - larg) < 2 && Math.abs(r.height - alt) < (larg > 760 ? 2 : 90)) return; larg = r.width; alt = r.height; monta(); quadro(0.4); }).observe(cv);
    if (!PARADO) new IntersectionObserver((e) => { visivel = e[0].isIntersecting; if (visivel && !girando) { girando = true; requestAnimationFrame(gira); } }, { threshold: 0.05 }).observe(cv);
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
  // "Bar e karaokê" no mesmo traço de tubo, com as curvas que as letras pedem.
  const BAR = () => {
    const L = { B: "M0 0v100M0 0h28q26 0 26 25t-26 25H0M28 50q30 0 30 25t-30 25H0", A: "M0 100 30 0l30 100M12 62h36", R: "M0 100V0h28q27 0 27 26T28 52H0M28 52l30 48", E: "M56 0H0v100h56M0 50h42",
      K: "M0 0v100M56 0 0 58M21 37l37 63", O: "M30 0C9 0 0 22 0 50s9 50 30 50 30-22 30-50S51 0 30 0z", "^": "M10-20 28-36l18 16" };
    let x = 0, d = "";
    for (const ch of "BAR E KARAOKE") { if (ch === " ") { x += 46; continue; } d += `<path transform="translate(${x})" d="${L[ch]}"/>`; x += 84; }
    d += `<path transform="translate(${x - 84})" d="${L["^"]}"/>`;
    return letreiro(`0 -44 ${x - 24} 150`, d, "Bar e karaokê", COR.azul);
  };
  // O gato da Kitty: orelhas, focinho de coração e bigodes (desenho próprio).
  const GATO_D = ["M70 64C61 41 63 21 74 8c14 10 26 26 31 45", "M170 64c9-23 7-43-4-56-14 10-26 26-31 45", "M120 112c-12-10-18-18-13-25 5-6 13-2 13 5 0-7 8-11 13-5 5 7-1 15-13 25z",
    "M92 93C70 87 44 83 14 85M90 101c-24 0-50 2-80 8M92 109c-20 6-42 14-68 26M148 93c22-6 48-10 78-8M150 101c24 0 50 2 80 8M148 109c20 6 42 14 68 26"];
  const GATO_TRACOS = GATO_D.map((x) => `<path d="${x}"/>`).join("");
  const GATO = () => letreiro("0 0 240 146", GATO_TRACOS, "Kitty");
  // O nome escrito só com tubos retos, como os do teto.
  const NOME = () => letreiro("0 0 500 124",
    `<path d="M22 8v108M86 8 22 66M44 47l44 69M138 8v108M176 10h84M218 10v106M286 10h84M328 10v106M392 8l44 56M480 8l-64 108"/>`, "Kitty");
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
    rodape.innerHTML = `<div class="passeio" aria-hidden="true"><canvas data-passeio></canvas></div>
      <div class="pe">
        <p><a href="${RAIZ}termos-de-uso/">Termos de uso</a></p>
        <p class="demo">Site de demonstração: datas, preços e textos são exemplos.</p>
      </div>
      <a class="botao zap" href="${ZAP}" target="_blank" rel="noopener">Fale com a gente</a>`;
  }

  document.querySelectorAll("[data-gato]").forEach((e) => (e.innerHTML = GATO()));
  document.querySelectorAll("[data-nome]").forEach((e) => (e.innerHTML = NOME()));
  document.querySelectorAll("[data-bar]").forEach((e) => (e.innerHTML = BAR()));

  // ---------- agenda ----------
  const trilho = document.getElementById("trilho");
  if (trilho) {
    trilho.innerHTML = EVENTOS.map((e) => `<a class="festa" href="evento/?e=${e.id}" aria-label="${e.titulo}, ${e.dia} ${e.data}">${cartaz(e)}</a>`).join("");
    document.querySelectorAll("[data-anda]").forEach((b) => (b.onclick = () => trilho.scrollBy({ left: +b.dataset.anda * 330, behavior: "smooth" })));
    const setas = document.querySelector(".setas"), confere = () => (setas.hidden = trilho.scrollWidth <= trilho.clientWidth + 4);
    new ResizeObserver(confere).observe(trilho); confere();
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

  // ---------- fotos da casa: foto grande, setas, miniaturas, teclado e arrastar ----------
  document.querySelectorAll("[data-vitrine]").forEach((v) => {
    const grande = v.querySelector(".vitrine-foto img"), legenda = v.querySelector(".vitrine-legenda"), conta = v.querySelector(".vitrine-conta"), minis = [...v.querySelectorAll(".vitrine-minis button")];
    let atual = 0;
    const mostra = (i, foco) => {
      atual = (i + minis.length) % minis.length; const m = minis[atual], im = m.querySelector("img");
      grande.classList.add("troca");
      const pronta = new Image(); pronta.onload = pronta.onerror = () => { grande.src = im.src; grande.alt = im.alt; grande.classList.remove("troca"); }; pronta.src = im.src;
      legenda.textContent = m.dataset.legenda; conta.textContent = `${atual + 1} / ${minis.length}`;
      minis.forEach((b, j) => b.setAttribute("aria-current", j === atual));
      m.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); if (foco) m.focus({ preventScroll: true });
    };
    minis.forEach((b, i) => (b.onclick = () => mostra(i)));
    v.querySelectorAll("[data-vai]").forEach((b) => (b.onclick = () => mostra(atual + +b.dataset.vai)));
    v.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") mostra(atual + 1, true); if (e.key === "ArrowLeft") mostra(atual - 1, true); });
    let x0 = null; const foto = v.querySelector(".vitrine-foto");
    foto.addEventListener("pointerdown", (e) => (x0 = e.clientX));
    foto.addEventListener("pointerup", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) mostra(atual + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    legenda.textContent = minis[0].dataset.legenda; conta.textContent = `1 / ${minis.length}`;
  });

  // ---------- galeria ----------
  const luz = document.getElementById("luz");
  if (luz) document.querySelectorAll(".mural button").forEach((b) => (b.onclick = () => {
    const i = b.querySelector("img"); luz.querySelector("img").src = i.src; luz.querySelector("img").alt = i.alt; luz.showModal();
  }));

  // ---------- títulos que se pintam como letra de karaokê ----------
  const canta = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("canta"), canta.unobserve(e.target))), { threshold: 0.6 });
  document.querySelectorAll(".letra").forEach((t) => canta.observe(t));

  document.querySelectorAll("canvas[data-cena]").forEach(Cena);
  document.querySelectorAll("canvas[data-passeio]").forEach(Passeio);
})();
