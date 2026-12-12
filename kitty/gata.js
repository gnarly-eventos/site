// A gata da Kitty andando: esqueleto simples, desenhado a cada quadro.
// desenhaGata(g, fase, S, cores, tempo): g já está com a origem no chão, embaixo do meio do corpo.
// tempo (opcional, em segundos) só serve para o que não acompanha a passada: piscar e mexer a orelha.
// fase vai de 0 a 1 (um ciclo de passada). S é o tamanho de uma unidade (mais ou menos o comprimento do corpo).
// O avanço do corpo por ciclo é PASSO / APOIO unidades: quem desenha o chão usa esses dois números para a pata não escorregar.
window.GATA = { PASSO: 0.44, APOIO: 0.6 };
window.desenhaGata = (() => {
  const TAU = Math.PI * 2, { PASSO, APOIO } = window.GATA;
  const liso = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

  // Onde está a ponta da pata no ciclo. No apoio ela fica parada no chão (vai para trás na velocidade do corpo);
  // no ar, sai e chega com essa mesma velocidade, para não dar tranco.
  const pata = (fase, phi) => {
    const u = (((fase + phi) % 1) + 1) % 1;
    if (u < APOIO) { const k = u / APOIO; return { x: PASSO * (0.5 - k), y: 0, k, ar: false }; }
    const k = (u - APOIO) / (1 - APOIO), v = -(1 - APOIO) / APOIO, k2 = k * k, k3 = k2 * k;
    const x = PASSO * ((2 * k3 - 3 * k2 + 1) * -0.5 + (k3 - 2 * k2 + k) * v + (-2 * k3 + 3 * k2) * 0.5 + (k3 - k2) * v);
    return { x, y: (1 - Math.cos(TAU * k)) / 2, k, ar: true };
  };
  // inclinação do último trecho da perna (munheca ou jarrete) em relação à ponta da pata
  const dobra = (p, pousa, sai, encolhe) => (p.ar ? mix(sai, pousa, liso(p.k)) - encolhe * Math.sin(Math.PI * p.k) : mix(pousa, sai, Math.pow(p.k, 1.5)));
  const junta = (a, b, l1, l2, lado) => { // cotovelo ou joelho, pelo comprimento dos dois ossos
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-4);
    const base = Math.atan2(dy, dx), ang = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    return [a[0] + Math.cos(base + ang * lado) * l1, a[1] + Math.sin(base + ang * lado) * l1];
  };

  return function desenhaGata(g, fase, S, cores, tempo = 0) {
    const X = (x) => x * S, Y = (y) => -y * S, s = Math.sin, c = Math.cos;
    const curva = (pts) => { // contorno fechado e liso passando pelos pontos
      const n = pts.length; g.beginPath();
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        if (!i) g.moveTo(X(p1[0]), Y(p1[1]));
        g.bezierCurveTo(X(p1[0] + (p2[0] - p0[0]) / 6), Y(p1[1] + (p2[1] - p0[1]) / 6), X(p2[0] - (p3[0] - p1[0]) / 6), Y(p2[1] - (p3[1] - p1[1]) / 6), X(p2[0]), Y(p2[1]));
      }
      g.closePath(); g.fill();
    };
    const forma = (P, L) => { // membro inteiro num contorno só: pontos do meio e meia largura em cada um
      const n = P.length, e = [], dd = []; let tx = 0, ty = 1;
      for (let i = 0; i < n; i++) {
        const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, n - 1)]; tx = b[0] - a[0]; ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        e.push([P[i][0] - ty * L[i], P[i][1] + tx * L[i]]); dd.unshift([P[i][0] + ty * L[i], P[i][1] - tx * L[i]]);
      }
      curva([...e, [P[n - 1][0] + tx * L[n - 1] * 0.9, P[n - 1][1] + ty * L[n - 1] * 0.9], ...dd]);
    };
    const meio = (a, b, t = 0.5) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    const elipse = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), rx * S, ry * S, -rot, 0, TAU); g.fill(); };

    // O ombro fica mais alto quando uma pata da frente está bem embaixo dele; o quadril, o mesmo com as de trás.
    const sobeO = 0.016 * c(2 * TAU * (fase - 0.05)), sobeQ = 0.016 * c(2 * TAU * (fase - 0.3));
    const sx = 0.3, sy = 0.47 + sobeO, hx = -0.3, hy = 0.5 + sobeQ;
    const hcx = sx + 0.205 + 0.012 * s(TAU * 2 * fase + 1.2), hcy = sy + 0.17 - sobeO * 0.55 + 0.006 * s(TAU * 2 * fase + 2.6); // a cabeça vai um pouco à frente e atrás, quase sem subir
    // Piscada: fecha e abre em 0,18 s, a cada 3,1 s; de vez em quando pisca duas vezes seguidas.
    const pisca = (q) => { const u = (tempo - q) % 3.1; return u >= 0 && u < 0.18 ? Math.sin((Math.PI * u) / 0.18) : 0; };
    const fecha = Math.max(pisca(1.2), Math.floor((tempo - 1.2) / 3.1) % 3 === 2 ? pisca(1.47) : 0), abre = 1 - 0.92 * fecha;
    // Orelha de cá: a cada 4,7 s dá uma tremida rápida para trás e volta.
    const uo = (tempo + 0.6) % 4.7, tremida = uo < 0.32 ? Math.sin((Math.PI * uo) / 0.32) * (1 - uo / 0.32 * 0.4) * 0.22 : 0;
    const gira = (pts, cx, cy, a) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
    // Bigodes pretos, finos e afilados: cada fio sai de um ponto da almofada do focinho, abre em leque e cai de leve na ponta.
    // lado 1: os de cá, por cima do focinho; lado 0: os de lá, atrás da cabeça, mais curtos e apagados (só as pontas aparecem).
    const bigodes = (lado) => {
      g.save(); g.fillStyle = cores.bigode || "#0d0010"; if (!lado) g.globalAlpha *= 0.7;
      const vai = 0.006 * s(TAU * 2 * fase), base = Math.max(0.65 / S, 0.0024), raiz = lado ? [hcx + 0.104, hcy - 0.044] : [hcx + 0.1, hcy - 0.03];
      // [altura da raiz, ângulo de saída, comprimento, quanto a ponta cai]
      const fios = lado ? [[0.004, 0.3, 0.15, 0.03], [-0.002, 0.08, 0.165, 0.03], [-0.01, -0.2, 0.14, 0.015]] : [[0.008, 0.42, 0.125, 0.03], [-0.004, 0.16, 0.135, 0.03]];
      fios.forEach(([dy, ang, comp, cai], j) => {
        const r0 = [raiz[0] - Math.abs(dy) * 0.5, raiz[1] + dy], ca = Math.cos(ang), sa = Math.sin(ang);
        const ponta = [r0[0] + ca * comp, r0[1] + sa * comp - cai + vai * (1 + j * 0.3)], meio = [r0[0] + ca * comp * 0.5, r0[1] + sa * comp * 0.5 + vai * 0.4];
        const nx = -sa, ny = ca, w = base * (lado ? 1 : 0.8);
        g.beginPath(); g.moveTo(X(r0[0] + nx * w), Y(r0[1] + ny * w));
        g.quadraticCurveTo(X(meio[0] + nx * w * 0.6), Y(meio[1] + ny * w * 0.6), X(ponta[0]), Y(ponta[1]));
        g.quadraticCurveTo(X(meio[0] - nx * w * 0.6), Y(meio[1] - ny * w * 0.6), X(r0[0] - nx * w), Y(r0[1] - ny * w));
        g.closePath(); g.fill();
      });
      g.restore();
    };
    const cab = (f) => { g.save(); g.translate(X(hcx), Y(hcy)); g.scale(1.12, 1.12); g.translate(-X(hcx), -Y(hcy)); f(); g.restore(); };

    const frente = (phi, dx) => {
      // no ar a munheca dobra, mas sem virar gancho: a pata pende e depois estica para a frente antes de pousar
      const p = pata(fase, phi), a = dobra(p, 0.32, -0.5, 0.6), ponta = [sx + 0.03 + p.x + dx, 0.02 + 0.085 * p.y];
      const punho = [ponta[0] - 0.07 * s(a), ponta[1] + 0.07 * c(a)], o = [sx + 0.02 + dx, sy], cot = junta(o, punho, 0.19, 0.255, -1);
      forma([[o[0] - 0.015, o[1] + 0.07], o, meio(o, cot), cot, meio(cot, punho, 0.5), punho, meio(punho, ponta, 0.8)], [0.035, 0.058, 0.05, 0.038, 0.03, 0.023, 0.02]);
      // a almofada acompanha os dedos: deitada no chão, e no ar vai virando na linha da canela (dedos soltos)
      const seg = Math.atan2(ponta[1] - punho[1], ponta[0] - punho[0]), solta = p.ar ? Math.sin(Math.PI * p.k) : 0;
      const dir = seg + mix(1.25, 0.15, solta), giro = p.ar ? dir * liso(Math.min(1, p.k * 4)) * liso(Math.min(1, (1 - p.k) * 4)) : 0;
      elipse(ponta[0] + 0.012 * c(dir), ponta[1] + 0.012 * s(dir) + 0.002, mix(0.033, 0.027, solta), mix(0.02, 0.018, solta), giro);
    };
    const tras = (phi, dx, perto) => {
      const p = pata(fase, phi), a = dobra(p, 0.5, -0.35, 0.45), ponta = [hx - 0.02 + p.x + dx, 0.02 + 0.07 * p.y];
      const jar = [ponta[0] - 0.17 * s(a), ponta[1] + 0.17 * c(a)], q = [hx + 0.02 + dx, hy], joe = junta(q, jar, 0.2, 0.2, 1);
      if (perto) elipse(q[0] + 0.01, q[1] - 0.02, 0.105, 0.12, 0.3); // coxa: fica dentro da linha do lombo para não fazer calombo na raiz do rabo
      forma([[q[0] - 0.02, q[1] + 0.07], q, meio(q, joe), joe, meio(joe, jar, 0.5), jar, meio(jar, ponta, 0.5), meio(jar, ponta, 0.88)], [0.045, 0.092, 0.08, 0.055, 0.036, 0.026, 0.021, 0.02]);
      const dir = Math.atan2(ponta[1] - jar[1], ponta[0] - jar[0]) + 1.3;
      elipse(ponta[0] + 0.014 * c(dir), ponta[1] + 0.014 * s(dir) + 0.002, 0.036, 0.02, p.ar ? dir : 0);
    };

    // ---- lado de lá, mais escuro ----
    g.fillStyle = cores.longe;
    tras(0.5, 0.03, false); frente(0.75, 0.035);
    cab(() => curva([[hcx + 0.0, hcy + 0.08], [hcx + 0.04, hcy + 0.16], [hcx + 0.085, hcy + 0.225], [hcx + 0.1, hcy + 0.15], [hcx + 0.1, hcy + 0.07]])); // orelha de lá
    cab(() => bigodes(0));

    // ---- lado de cá ----
    const tinta = g.createLinearGradient(0, Y(0.75), 0, Y(0.05)); tinta.addColorStop(0, cores.claro); tinta.addColorStop(1, cores.perto); g.fillStyle = tinta;

    // Rabo: nasce dentro da garupa, grosso, sobe em S e balança inteiro uma vez por passada, com a ponta atrasada.
    const rabo = [], larg = []; let t = [hx + 0.06, hy + 0.04]; // começa por dentro da garupa, na linha do lombo
    const balanco = 0.2 * s(TAU * fase + 0.6);
    for (let i = 0; i <= 15; i++) {
      const u = i / 15, a = Math.PI + 0.22 - 1.75 * Math.pow(u, 1.15) + 1.25 * Math.pow(Math.max(0, u - 0.6) / 0.4, 2) + balanco * u + 0.16 * u * s(TAU * fase - u * 3.4);
      rabo.push(t); larg.push(mix(0.052, 0.017, Math.pow(u, 0.6)) + 0.014 * Math.exp(-u * 9)) /* raiz larga que vira garupa */; t = [t[0] + c(a) * 0.06, t[1] + s(a) * 0.06];
    }
    forma(rabo, larg);

    // tronco: peito fundo, cintura recolhida; a escápula do lado de cá sobe quando essa pata está apoiada
    const pf = pata(fase, 0.25), esc = pf.ar ? 0 : s(Math.PI * pf.k) * 0.022, lombo = 0.008 * s(TAU * 2 * fase + 2);
    curva([[sx + 0.125, sy + 0.02], [sx + 0.05, sy + 0.165 + esc], [0.06, 0.6 + lombo], [-0.15, 0.612 + lombo], [hx + 0.0, hy + 0.105], [hx - 0.12, hy + 0.02],
      [hx - 0.02, hy - 0.11], [-0.12, 0.435 - lombo], [0.06, 0.375], [sx - 0.06, sy - 0.15], [sx + 0.06, sy - 0.135], [sx + 0.125, sy - 0.06]]);
    // pescoço
    curva([[sx - 0.09, sy + 0.12], [sx + 0.02, sy + 0.175 + esc * 0.6], [hcx - 0.105, hcy + 0.075], [hcx - 0.04, hcy + 0.09], [hcx + 0.03, hcy - 0.09], [sx + 0.125, sy - 0.03], [sx + 0.03, sy - 0.01]]);
    cab(() => {
      // cabeça: crânio redondo, testa, focinho curto e queixo num contorno só
      curva([[hcx - 0.118, hcy + 0.02], [hcx - 0.075, hcy + 0.095], [hcx + 0.01, hcy + 0.118], [hcx + 0.08, hcy + 0.09], [hcx + 0.118, hcy + 0.04], [hcx + 0.146, hcy - 0.004],
        [hcx + 0.146, hcy - 0.04], [hcx + 0.115, hcy - 0.072], [hcx + 0.06, hcy - 0.094], [hcx - 0.02, hcy - 0.098], [hcx - 0.095, hcy - 0.055]]);
      // orelha de cá
      curva(gira([[hcx - 0.095, hcy + 0.06], [hcx - 0.09, hcy + 0.15], [hcx - 0.066, hcy + 0.225], [hcx - 0.012, hcy + 0.165], [hcx + 0.04, hcy + 0.095], [hcx - 0.02, hcy + 0.07]], hcx - 0.03, hcy + 0.08, tremida));
    });

    tras(0, 0, true); frente(0.25, 0);

    // ---- detalhes ----
    cab(() => {
      g.fillStyle = cores.longe;
      curva(gira([[hcx - 0.066, hcy + 0.105], [hcx - 0.066, hcy + 0.155], [hcx - 0.058, hcy + 0.192], [hcx - 0.026, hcy + 0.152], [hcx + 0.006, hcy + 0.108]], hcx - 0.03, hcy + 0.08, tremida)); // dentro da orelha
      elipse(hcx + 0.146, hcy - 0.01, 0.012, 0.01); // nariz
      // olho: na piscada achata em direção à linha de baixo, e o brilho some
      const oy = hcy + 0.016, ol = (y) => oy + (y - oy) * abre;
      g.fillStyle = cores.olho; curva([[hcx + 0.022, ol(hcy + 0.024)], [hcx + 0.052, ol(hcy + 0.05)], [hcx + 0.086, ol(hcy + 0.032)], [hcx + 0.056, ol(hcy + 0.008)]]);
      if (abre > 0.55) { g.fillStyle = "#fff"; elipse(hcx + 0.062, ol(hcy + 0.036), 0.0075, 0.0075 * Math.min(1, abre * 1.2)); }
      bigodes(1);
    });
  };
})();
