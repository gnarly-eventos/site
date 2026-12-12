// A gata da Kitty andando: esqueleto simples, desenhado a cada quadro.
// desenhaGata(g, fase, S, cores): g já está com a origem no chão, embaixo do meio do corpo.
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

  return function desenhaGata(g, fase, S, cores) {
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
    const hcx = sx + 0.235 + 0.012 * s(TAU * 2 * fase + 1.2), hcy = sy + 0.215 - sobeO * 0.55 + 0.006 * s(TAU * 2 * fase + 2.6); // a cabeça vai um pouco à frente e atrás, quase sem subir
    const cab = (f) => { g.save(); g.translate(X(hcx), Y(hcy)); g.scale(1.12, 1.12); g.translate(-X(hcx), -Y(hcy)); f(); g.restore(); };

    const frente = (phi, dx) => {
      const p = pata(fase, phi), a = dobra(p, 0.35, -0.6, 0.9), ponta = [sx + 0.03 + p.x + dx, 0.02 + 0.09 * p.y];
      const punho = [ponta[0] - 0.07 * s(a), ponta[1] + 0.07 * c(a)], o = [sx + 0.02 + dx, sy], cot = junta(o, punho, 0.19, 0.255, -1);
      forma([[o[0] - 0.015, o[1] + 0.07], o, meio(o, cot), cot, meio(cot, punho, 0.5), punho, meio(punho, ponta, 0.75)], [0.035, 0.058, 0.05, 0.038, 0.03, 0.023, 0.021]);
      const dir = Math.atan2(ponta[1] - punho[1], ponta[0] - punho[0]) + 1.25;
      elipse(ponta[0] + 0.012 * c(dir), ponta[1] + 0.012 * s(dir) + 0.002, 0.033, 0.02, p.ar ? dir : 0);
    };
    const tras = (phi, dx, perto) => {
      const p = pata(fase, phi), a = dobra(p, 0.5, -0.35, 0.45), ponta = [hx - 0.02 + p.x + dx, 0.02 + 0.07 * p.y];
      const jar = [ponta[0] - 0.17 * s(a), ponta[1] + 0.17 * c(a)], q = [hx + 0.02 + dx, hy], joe = junta(q, jar, 0.2, 0.2, 1);
      if (perto) elipse(q[0] + 0.01, q[1] + 0.005, 0.105, 0.125, 0.3);
      forma([[q[0] - 0.02, q[1] + 0.07], q, meio(q, joe), joe, meio(joe, jar, 0.5), jar, meio(jar, ponta, 0.5), meio(jar, ponta, 0.88)], [0.045, 0.092, 0.08, 0.055, 0.036, 0.026, 0.021, 0.02]);
      const dir = Math.atan2(ponta[1] - jar[1], ponta[0] - jar[0]) + 1.3;
      elipse(ponta[0] + 0.014 * c(dir), ponta[1] + 0.014 * s(dir) + 0.002, 0.036, 0.02, p.ar ? dir : 0);
    };

    // ---- lado de lá, mais escuro ----
    g.fillStyle = cores.longe;
    tras(0.5, 0.03, false); frente(0.75, 0.035);
    cab(() => curva([[hcx + 0.0, hcy + 0.08], [hcx + 0.04, hcy + 0.16], [hcx + 0.085, hcy + 0.225], [hcx + 0.1, hcy + 0.15], [hcx + 0.1, hcy + 0.07]])); // orelha de lá

    // ---- lado de cá ----
    const tinta = g.createLinearGradient(0, Y(0.75), 0, Y(0.05)); tinta.addColorStop(0, cores.claro); tinta.addColorStop(1, cores.perto); g.fillStyle = tinta;

    // Rabo: nasce dentro da garupa, grosso, sobe em S e balança inteiro uma vez por passada, com a ponta atrasada.
    const rabo = [], larg = []; let t = [hx - 0.02, hy + 0.07];
    const balanco = 0.2 * s(TAU * fase + 0.6);
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, a = Math.PI + 0.12 - 1.75 * Math.pow(u, 1.15) + 1.25 * Math.pow(Math.max(0, u - 0.6) / 0.4, 2) + balanco * u + 0.16 * u * s(TAU * fase - u * 3.4);
      rabo.push(t); larg.push(mix(0.052, 0.017, Math.pow(u, 0.6))); t = [t[0] + c(a) * 0.06, t[1] + s(a) * 0.06];
    }
    forma(rabo, larg);

    // tronco: peito fundo, cintura recolhida; a escápula do lado de cá sobe quando essa pata está apoiada
    const pf = pata(fase, 0.25), esc = pf.ar ? 0 : s(Math.PI * pf.k) * 0.022, lombo = 0.008 * s(TAU * 2 * fase + 2);
    curva([[sx + 0.125, sy + 0.02], [sx + 0.05, sy + 0.165 + esc], [0.06, 0.6 + lombo], [-0.15, 0.612 + lombo], [hx + 0.0, hy + 0.13], [hx - 0.12, hy + 0.02],
      [hx - 0.02, hy - 0.11], [-0.12, 0.435 - lombo], [0.06, 0.375], [sx - 0.06, sy - 0.15], [sx + 0.06, sy - 0.135], [sx + 0.125, sy - 0.06]]);
    // pescoço
    curva([[sx - 0.07, sy + 0.13], [hcx - 0.13, hcy + 0.04], [hcx - 0.05, hcy + 0.08], [hcx + 0.03, hcy - 0.09], [sx + 0.125, sy - 0.03], [sx + 0.03, sy - 0.01]]);
    cab(() => {
      // cabeça: crânio redondo, testa, focinho curto e queixo num contorno só
      curva([[hcx - 0.118, hcy + 0.02], [hcx - 0.075, hcy + 0.095], [hcx + 0.01, hcy + 0.118], [hcx + 0.08, hcy + 0.09], [hcx + 0.118, hcy + 0.04], [hcx + 0.146, hcy - 0.004],
        [hcx + 0.146, hcy - 0.04], [hcx + 0.115, hcy - 0.072], [hcx + 0.06, hcy - 0.094], [hcx - 0.02, hcy - 0.098], [hcx - 0.095, hcy - 0.055]]);
      // orelha de cá
      curva([[hcx - 0.095, hcy + 0.06], [hcx - 0.09, hcy + 0.15], [hcx - 0.066, hcy + 0.225], [hcx - 0.012, hcy + 0.165], [hcx + 0.04, hcy + 0.095], [hcx - 0.02, hcy + 0.07]]);
    });

    tras(0, 0, true); frente(0.25, 0);

    // ---- detalhes ----
    cab(() => {
      g.fillStyle = cores.longe;
      curva([[hcx - 0.066, hcy + 0.105], [hcx - 0.066, hcy + 0.155], [hcx - 0.058, hcy + 0.192], [hcx - 0.026, hcy + 0.152], [hcx + 0.006, hcy + 0.108]]); // dentro da orelha
      elipse(hcx + 0.146, hcy - 0.01, 0.012, 0.01); // nariz
      g.fillStyle = cores.olho; curva([[hcx + 0.022, hcy + 0.024], [hcx + 0.052, hcy + 0.05], [hcx + 0.086, hcy + 0.032], [hcx + 0.056, hcy + 0.008]]);
      g.fillStyle = "#fff"; elipse(hcx + 0.062, hcy + 0.036, 0.0075, 0.0075);
      g.strokeStyle = cores.claro; g.lineWidth = Math.max(1, S * 0.005); g.lineCap = "round"; g.globalAlpha *= 0.85; g.beginPath();
      [[0.19, 0.05], [0.205, 0.0], [0.185, -0.05]].forEach(([wx, wy]) => { g.moveTo(X(hcx + 0.112), Y(hcy - 0.034)); g.quadraticCurveTo(X(hcx + 0.15 + wx * 0.3), Y(hcy - 0.04 + wy * 0.3), X(hcx + 0.085 + wx), Y(hcy - 0.045 + wy)); });
      g.stroke();
    });
  };
})();
