// A gata da Kitty andando: esqueleto simples, desenhado a cada quadro.
// desenhaGata(g, fase, S, cores): g já está com a origem no chão, embaixo do meio do corpo.
// fase vai de 0 a 1 (um ciclo de passada). S é o tamanho de uma unidade (mais ou menos o comprimento do corpo).
// O avanço do corpo por ciclo é PASSO / APOIO unidades: quem desenha o chão usa esses dois números para a pata não escorregar.
window.GATA = { PASSO: 0.3, APOIO: 0.64 };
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
  const dobra = (p, pousa, sai, encolhe) => (p.ar ? mix(sai, pousa, liso(p.k)) - encolhe * Math.sin(Math.PI * p.k) : mix(pousa, sai, Math.pow(p.k, 1.7)));
  const junta = (a, b, l1, l2, lado) => { // cotovelo ou joelho, pelo comprimento dos dois ossos
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-4);
    const base = Math.atan2(dy, dx), ang = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    return [a[0] + Math.cos(base + ang * lado) * l1, a[1] + Math.sin(base + ang * lado) * l1];
  };

  return function desenhaGata(g, fase, S, cores) {
    const X = (x) => x * S, Y = (y) => -y * S, s = Math.sin, c2 = fase * 2 * TAU;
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
      const fim = [P[n - 1][0] + tx * L[n - 1] * 0.9, P[n - 1][1] + ty * L[n - 1] * 0.9];
      curva([...e, fim, ...dd]);
    };
    const meio = (a, b, t = 0.5) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    const elipse = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), rx * S, ry * S, -rot, 0, TAU); g.fill(); };

    // corpo: ombro e quadril sobem e descem de leve, duas vezes por ciclo, um defasado do outro
    const sx = 0.3, sy = 0.425 + 0.012 * s(c2 + 0.9), hx = -0.31, hy = 0.455 + 0.012 * s(c2 + 2.7);
    const hcx = sx + 0.235 + 0.006 * s(c2 + 2), hcy = sy + 0.215 + 0.004 * s(c2 + 0.2) - (sy - 0.425) * 0.6;
    const cab = (f) => { g.save(); g.translate(X(hcx), Y(hcy)); g.scale(1.2, 1.2); g.translate(-X(hcx), -Y(hcy)); f(); g.restore(); }; // a cabeça quase não balança

    const frente = (phi, dx) => {
      const p = pata(fase, phi), a = dobra(p, 0.3, -0.5, 0.95), ponta = [sx + 0.035 + p.x + dx, 0.03 + 0.085 * p.y];
      const punho = [ponta[0] - 0.085 * s(a), ponta[1] + 0.085 * Math.cos(a)], o = [sx + dx - 0.005, sy - 0.02], cot = junta(o, punho, 0.158, 0.2, -1);
      forma([[o[0] - 0.01, o[1] + 0.05], o, meio(o, cot), cot, meio(cot, punho, 0.55), punho, meio(punho, ponta, 0.7)], [0.05, 0.074, 0.066, 0.052, 0.04, 0.032, 0.03]);
      elipse(ponta[0] + 0.022, ponta[1] - 0.002 + 0.01 * p.y, 0.043, 0.028, p.ar ? -a * 0.5 : 0);
      return p;
    };
    const tras = (phi, dx, perto) => {
      const p = pata(fase, phi), a = dobra(p, 0.38, -0.42, 0.4), ponta = [hx - 0.035 + p.x + dx, 0.03 + 0.075 * p.y];
      const jar = [ponta[0] - 0.165 * s(a), ponta[1] + 0.165 * Math.cos(a)], q = [hx + dx + 0.03, hy - 0.03], joe = junta(q, jar, 0.2, 0.215, 1);
      if (perto) elipse(q[0] - 0.005, q[1] + 0.005, 0.12, 0.128, 0.35);
      forma([[q[0] - 0.02, q[1] + 0.06], q, meio(q, joe), joe, meio(joe, jar, 0.5), jar, meio(jar, ponta, 0.55), meio(jar, ponta, 0.85)], [0.06, 0.105, 0.092, 0.068, 0.046, 0.034, 0.03, 0.029]);
      elipse(ponta[0] + 0.026, ponta[1] - 0.002 + 0.008 * p.y, 0.046, 0.028, p.ar ? -a * 0.4 : 0);
      return p;
    };

    // ---- lado de lá, mais escuro ----
    g.fillStyle = cores.longe;
    tras(0.5, 0.035, false); frente(0.75, 0.04);
    cab(() => curva([[hcx + 0.01, hcy + 0.085], [hcx + 0.05, hcy + 0.16], [hcx + 0.082, hcy + 0.205], [hcx + 0.098, hcy + 0.145], [hcx + 0.105, hcy + 0.07]])); // orelha de lá

    // ---- lado de cá ----
    const tinta = g.createLinearGradient(0, Y(0.72), 0, Y(0.05)); tinta.addColorStop(0, cores.claro); tinta.addColorStop(1, cores.perto); g.fillStyle = tinta;

    // rabo: sai baixo, sobe em curva e balança atrasado em relação ao passo
    const rabo = [], larg = []; let t = [hx - 0.105, hy + 0.055];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, a = Math.PI + 0.5 - 2.35 * Math.pow(u, 1.55) + (0.04 + 0.12 * u) * s(fase * TAU - u * 2.6 - 0.8);
      rabo.push(t); larg.push(0.056 - 0.03 * u); t = [t[0] + Math.cos(a) * 0.07, t[1] + Math.sin(a) * 0.07];
    }
    forma(rabo, larg);

    // tronco: a escápula do lado de cá sobe quando essa pata está apoiada
    const pf = pata(fase, 0.25), esc = pf.ar ? 0 : Math.sin(Math.PI * pf.k) * 0.02, lombo = 0.006 * s(c2 + 1.8);
    curva([[sx + 0.115, sy + 0.035], [sx + 0.045, sy + 0.165 + esc], [0.08, 0.632 + lombo], [-0.12, 0.652 + lombo], [hx + 0.03, hy + 0.15], [hx - 0.115, hy + 0.075], [hx - 0.13, hy - 0.06],
      [hx + 0.06, hy - 0.115], [-0.06, 0.375 - lombo], [0.13, 0.352], [sx - 0.03, sy - 0.1], [sx + 0.09, sy - 0.085]]);
    // pescoço
    curva([[sx - 0.08, sy + 0.14], [hcx - 0.14, hcy + 0.05], [hcx - 0.05, hcy + 0.09], [hcx + 0.03, hcy - 0.1], [sx + 0.13, sy - 0.04], [sx + 0.03, sy - 0.02]]);
    cab(() => {
    // cabeça: crânio, testa, focinho e queixo num contorno só
    curva([[hcx - 0.118, hcy + 0.02], [hcx - 0.075, hcy + 0.095], [hcx + 0.01, hcy + 0.118], [hcx + 0.08, hcy + 0.09], [hcx + 0.118, hcy + 0.04], [hcx + 0.146, hcy - 0.004],
      [hcx + 0.146, hcy - 0.04], [hcx + 0.115, hcy - 0.072], [hcx + 0.06, hcy - 0.094], [hcx - 0.02, hcy - 0.098], [hcx - 0.095, hcy - 0.055]]);
    // orelha de cá
    curva([[hcx - 0.095, hcy + 0.06], [hcx - 0.09, hcy + 0.15], [hcx - 0.066, hcy + 0.222], [hcx - 0.012, hcy + 0.165], [hcx + 0.04, hcy + 0.095], [hcx - 0.02, hcy + 0.07]]);
    });

    tras(0, 0, true); frente(0.25, 0);

    // ---- detalhes ----
    cab(() => {
    g.fillStyle = cores.longe;
    curva([[hcx - 0.066, hcy + 0.105], [hcx - 0.066, hcy + 0.155], [hcx - 0.058, hcy + 0.19], [hcx - 0.026, hcy + 0.152], [hcx + 0.006, hcy + 0.108]]); // dentro da orelha
    elipse(hcx + 0.146, hcy - 0.01, 0.012, 0.01); // nariz
    g.fillStyle = cores.olho; curva([[hcx + 0.022, hcy + 0.024], [hcx + 0.052, hcy + 0.05], [hcx + 0.086, hcy + 0.032], [hcx + 0.056, hcy + 0.008]]);
    g.fillStyle = "#fff"; elipse(hcx + 0.062, hcy + 0.036, 0.0075, 0.0075);
    g.save(); g.strokeStyle = cores.claro; g.lineWidth = Math.max(1, S * 0.006); g.lineCap = "round"; g.globalAlpha *= 0.85; g.beginPath();
    [[0.2, 0.05], [0.215, 0.0], [0.195, -0.05]].forEach(([wx, wy]) => { g.moveTo(X(hcx + 0.112), Y(hcy - 0.034)); g.quadraticCurveTo(X(hcx + 0.15 + wx * 0.3), Y(hcy - 0.04 + wy * 0.3), X(hcx + 0.085 + wx), Y(hcy - 0.045 + wy)); });
    g.stroke(); g.restore();
    });
  };
})();
