// A gata da Kitty andando: esqueleto simples, desenhado a cada quadro.
// desenhaGata(g, fase, S, cores): g já está posicionado com a origem no chão, embaixo do meio do corpo.
// fase vai de 0 a 1 (um ciclo de passada). S é o tamanho de uma unidade (mais ou menos o comprimento do corpo).
window.desenhaGata = (() => {
  const DUTY = 0.64, PASSO = 0.33, TAU = Math.PI * 2;
  const junta = (a, b, l1, l2, lado) => { // onde fica o cotovelo ou o joelho
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-4);
    const base = Math.atan2(dy, dx), ang = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    return [a[0] + Math.cos(base + ang * lado) * l1, a[1] + Math.sin(base + ang * lado) * l1];
  };
  const pata = (fase, phi, x0, sobe) => {
    const u = (fase + phi) % 1;
    if (u < DUTY) return [x0 + PASSO * (0.5 - u / DUTY), 0, 0];
    const k = (u - DUTY) / (1 - DUTY), e = k * k * (3 - 2 * k);
    return [x0 + PASSO * (-0.5 + e), sobe * Math.sin(Math.PI * k), Math.sin(Math.PI * k)];
  };

  return function desenhaGata(g, fase, S, cores, brilho) {
    const X = (x) => x * S, Y = (y) => -y * S;
    const membro = (a, b, wa, wb) => { // trecho que afina, com as pontas redondas
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      g.beginPath();
      g.moveTo(X(a[0] + nx * wa), Y(a[1] + ny * wa)); g.lineTo(X(b[0] + nx * wb), Y(b[1] + ny * wb));
      g.lineTo(X(b[0] - nx * wb), Y(b[1] - ny * wb)); g.lineTo(X(a[0] - nx * wa), Y(a[1] - ny * wa)); g.closePath(); g.fill();
      g.beginPath(); g.arc(X(a[0]), Y(a[1]), wa * S, 0, TAU); g.fill();
      g.beginPath(); g.arc(X(b[0]), Y(b[1]), wb * S, 0, TAU); g.fill();
    };
    const curva = (pts) => { // curva fechada e lisa passando pelos pontos
      const n = pts.length; g.beginPath();
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        if (!i) g.moveTo(X(p1[0]), Y(p1[1]));
        g.bezierCurveTo(X(p1[0] + (p2[0] - p0[0]) / 6), Y(p1[1] + (p2[1] - p0[1]) / 6), X(p2[0] - (p3[0] - p1[0]) / 6), Y(p2[1] - (p3[1] - p1[1]) / 6), X(p2[0]), Y(p2[1]));
      }
      g.closePath(); g.fill();
    };
    const elipse = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), rx * S, ry * S, -rot, 0, TAU); g.fill(); };

    const s = Math.sin, sx = 0.29, sy = 0.47 + 0.014 * s(fase * 2 * TAU + 0.6), hx = -0.32, hy = 0.49 + 0.014 * s(fase * 2 * TAU + 2.4);
    const ombro = [sx, sy], quadril = [hx, hy];

    const frente = (phi, dx) => {
      const p = pata(fase, phi, sx + 0.03, 0.1), punho = [p[0] + dx - 0.015 - 0.03 * p[2], p[1] + 0.075 + 0.03 * p[2]];
      const o = [sx + dx, sy - 0.04], cot = junta(o, punho, 0.215, 0.21, -1);
      membro(o, cot, 0.078, 0.048); membro(cot, punho, 0.046, 0.033);
      membro(punho, [p[0] + dx + 0.03, p[1] + 0.028 + 0.02 * p[2]], 0.032, 0.03);
    };
    const tras = (phi, dx, coxa) => {
      const p = pata(fase, phi, hx - 0.05, 0.085), jarrete = [p[0] + dx - 0.085 - 0.04 * p[2], p[1] + 0.17 + 0.03 * p[2]];
      const q = [hx + dx + 0.02, hy - 0.03], joelho = junta(q, jarrete, 0.225, 0.21, 1);
      if (coxa) elipse(hx + dx + 0.03, hy - 0.03, 0.125, 0.135, 0.3);
      membro(q, joelho, 0.1, 0.06); membro(joelho, jarrete, 0.056, 0.034);
      membro(jarrete, [p[0] + dx - 0.01, p[1] + 0.03 + 0.02 * p[2]], 0.033, 0.03);
      membro([p[0] + dx - 0.01, p[1] + 0.03 + 0.02 * p[2]], [p[0] + dx + 0.045, p[1] + 0.028 + 0.01 * p[2]], 0.03, 0.028);
    };

    // lado de lá (mais escuro)
    g.fillStyle = cores.longe; g.shadowBlur = 0;
    tras(0.5, 0.03, false); frente(0.75, 0.035);
    // orelha de lá
    const hcx = sx + 0.275, hcy = sy + 0.27 + 0.008 * s(fase * 2 * TAU + 1.2);
    g.beginPath(); g.moveTo(X(hcx + 0.0), Y(hcy + 0.09)); g.lineTo(X(hcx + 0.075), Y(hcy + 0.225)); g.lineTo(X(hcx + 0.1), Y(hcy + 0.06)); g.closePath(); g.fill();

    // rabo
    g.fillStyle = cores.perto;
    let t = [hx - 0.11, hy + 0.06], ang0 = Math.PI + 0.4;
    for (let i = 0; i < 18; i++) {
      const u = i / 18, a = ang0 - 2.25 * Math.pow(u, 1.4) + 0.12 * s(fase * TAU - u * 3.2), n = [t[0] + Math.cos(a) * 0.058, t[1] + Math.sin(a) * 0.058];
      membro(t, n, 0.05 - 0.024 * u, 0.05 - 0.024 * (u + 1 / 18)); t = n;
    }

    // corpo, pescoço e cabeça (é aqui que entra o brilho)
    if (brilho) { g.shadowColor = cores.brilho; g.shadowBlur = brilho; }
    curva([[sx + 0.12, sy + 0.03], [sx + 0.04, sy + 0.16], [-0.03, 0.665], [hx + 0.03, hy + 0.145], [hx - 0.13, hy + 0.05], [hx - 0.125, hy - 0.09], [hx + 0.12, hy - 0.12], [-0.02, 0.385], [sx - 0.05, sy - 0.12], [sx + 0.09, sy - 0.1]]);
    g.shadowBlur = 0;
    curva([[sx - 0.04, sy + 0.14], [hcx - 0.115, hcy + 0.05], [hcx - 0.02, hcy - 0.1], [sx + 0.14, sy - 0.06]]);
    elipse(hcx, hcy, 0.135, 0.115, 0.12);
    elipse(hcx + 0.105, hcy - 0.04, 0.062, 0.05, -0.1);
    g.beginPath(); g.moveTo(X(hcx - 0.085), Y(hcy + 0.075)); g.lineTo(X(hcx - 0.05), Y(hcy + 0.245)); g.lineTo(X(hcx + 0.04), Y(hcy + 0.1)); g.closePath(); g.fill();

    // lado de cá
    tras(0, 0, true); frente(0.25, 0);

    // rosto
    g.fillStyle = cores.olho; elipse(hcx + 0.055, hcy + 0.02, 0.03, 0.021, 0.25);
    g.fillStyle = "#fff"; elipse(hcx + 0.064, hcy + 0.027, 0.008, 0.008);
    g.fillStyle = cores.longe; elipse(hcx + 0.162, hcy - 0.022, 0.014, 0.011);
    g.beginPath(); g.moveTo(X(hcx - 0.06), Y(hcy + 0.1)); g.lineTo(X(hcx - 0.045), Y(hcy + 0.2)); g.lineTo(X(hcx + 0.01), Y(hcy + 0.105)); g.closePath(); g.fill();
  };
})();
