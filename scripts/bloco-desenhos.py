#!/usr/bin/env python3
"""Monta os desenhos novos de "Como vai ser o bloco de rua" e a area de emergencia."""
import math, random, sys

T = "#4a0d1f"; PAPEL = "#fff8dc"; VERM = "#e8232e"; OURO = "#ffd84a"; ROSA = "#ff3f8e"
ROXO = "#6a2bb3"; AZUL = "#2a6df0"; LAR = "#ff6a1f"; VERDE = "#2fb36b"
PELES = ["#f6cfa6", "#e9b188", "#c98a5e", "#9a623f", "#6b4129"]
F = 'font-family="Nunito,system-ui,sans-serif"'
FT = 'font-family="Titan One,Arial Black,sans-serif"'


def n(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def estrela(cx, cy, r, pontas=5, r2=None, giro=-90):
    r2 = r2 or r * .45
    p = []
    for i in range(pontas * 2):
        a = math.radians(giro + i * 180 / pontas)
        rr = r if i % 2 == 0 else r2
        p.append(f"{n(cx + rr * math.cos(a))} {n(cy + rr * math.sin(a))}")
    return "M" + "L".join(p) + "z"


def brilho(cx, cy, r, cor=OURO, sw=1.6):
    """Estrelinha de quatro pontas."""
    k = r * .28
    d = (f"M{n(cx)} {n(cy - r)}Q{n(cx + k)} {n(cy - k)} {n(cx + r)} {n(cy)}Q{n(cx + k)} {n(cy + k)} {n(cx)} {n(cy + r)}"
         f"Q{n(cx - k)} {n(cy + k)} {n(cx - r)} {n(cy)}Q{n(cx - k)} {n(cy - k)} {n(cx)} {n(cy - r)}z")
    return f'<path d="{d}" fill="{cor}" stroke="{T}" stroke-width="{sw}" stroke-linejoin="round"/>'


def pessoa(x, y, s=1, pele=PELES[0], cabelo="#3a1d14", estilo="curto", roupa=ROSA, extra=(), bracos="cima",
           boca="sorriso", estampa=None, corpo=46, cor2=OURO):
    """Foliao. (x, y) e o centro da cabeca."""
    o = [f'<g transform="translate({n(x)} {n(y)}) scale({s})" stroke="{T}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">']

    def braco(d, mao):
        o.append(f'<path d="{d}" fill="none" stroke-width="7.4"/><path d="{d}" fill="none" stroke="{pele}" stroke-width="3.2"/>')
        o.append(f'<circle cx="{mao[0]}" cy="{mao[1]}" r="3.1" fill="{pele}" stroke-width="2"/>')

    # cabelo de tras
    if estilo == "afro":
        bolas = [(-10, -4, 7.5), (10, -4, 7.5), (-7, -11, 7.5), (7, -11, 7.5), (0, -14, 8), (-12, 3, 5.5), (12, 3, 5.5)]
        o.append("".join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="{cabelo}"/>' for a, b, r in bolas))
        o.append("".join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="{cabelo}" stroke="none"/>' for a, b, r in bolas))
    elif estilo == "longo":
        o.append(f'<path d="M-13.500 0A13.500 13.500 0 0 1 13.500 0V19Q13.500 23 9.500 23H-9.500Q-13.500 23 -13.500 19z" fill="{cabelo}"/>')
    elif estilo == "chiquinhas":
        o.append(f'<path d="M-9 -5C-20 -8 -22 6 -15 13C-14 6 -11 3 -9 1z" fill="{cabelo}"/><path d="M9 -5C20 -8 22 6 15 13C14 6 11 3 9 1z" fill="{cabelo}"/>')
    elif estilo == "coque":
        o.append(f'<circle cx="0" cy="-13.500" r="6" fill="{cabelo}"/>')
    elif estilo == "rabo":
        o.append(f'<path d="M7 -8C21 -11 22 7 15 15C15 7 12 3 8 1z" fill="{cabelo}"/>')

    if bracos == "cima":
        braco("M-10 23L-21 5", (-21, 5)); braco("M10 23L21 5", (21, 5))
    elif bracos == "v":
        braco("M-10 23L-16 2", (-16, 2)); braco("M10 23L16 2", (16, 2))
    elif bracos == "acena":
        braco("M10 23L22 3", (22, 3))
    elif bracos == "esq":
        braco("M-10 23L-22 3", (-22, 3))

    o.append(f'<path d="M-3.300 8h6.600v10h-6.600z" fill="{pele}"/>')
    o.append(f'<path d="M-12.500 {corpo}V27Q-12.500 16 0 16Q12.500 16 12.500 27V{corpo}z" fill="{roupa}"/>')
    if estampa == "num":
        o.append(f'<path d="M-4.500 16.600Q0 21 4.500 16.600" fill="none" stroke="#fff" stroke-width="1.6"/><text x="0" y="35" text-anchor="middle" {FT} font-size="11" fill="#fff" stroke="none">27</text>')
    elif estampa == "estrela":
        o.append(f'<path d="{estrela(0, 30, 5.5)}" fill="{cor2}" stroke-width="1.5"/>')
    elif estampa == "listras":
        o.append(f'<path d="M-12.500 28h25M-12.500 35h25M-12.500 42h25" stroke="{cor2}" stroke-width="2.6" fill="none"/>')
    elif estampa == "gola":
        o.append(f'<path d="M-6 16.800L0 24L6 16.800" fill="#fff" stroke-width="1.6"/>')
    elif estampa == "torcida":
        o.append(f'<path d="M-12.500 27h25" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M-5 17L0 23L5 17" fill="none" stroke="#fff" stroke-width="1.8"/>')
    elif estampa == "coracao":
        o.append(f'<path d="M0 34C-7 29 -5 24 -2.500 24C-1 24 0 25.500 0 26.500C0 25.500 1 24 2.500 24C5 24 7 29 0 34z" fill="{cor2}" stroke-width="1.4"/>')

    if bracos == "mic":
        braco("M10 24Q17 20 8.500 11", (8.5, 11))
        o.append(f'<path d="M8.500 11L5.500 8" fill="none" stroke-width="3.2"/><circle cx="4.800" cy="7.300" r="3" fill="#d9d2e6" stroke-width="1.8"/>')
        braco("M-10 23L-21 6", (-21, 6))
    elif bracos == "acena":
        braco("M-10 24L-15 38", (-15, 38))
    elif bracos == "esq":
        braco("M10 24L15 38", (15, 38))
    elif bracos == "baixo":
        braco("M-10 24L-15 38", (-15, 38)); braco("M10 24L15 38", (15, 38))

    if "fone" in extra:
        o.append(f'<path d="M-12 1A12 12 0 0 1 12 1" fill="none" stroke-width="5.500"/><path d="M-12 1A12 12 0 0 1 12 1" fill="none" stroke="{cor2}" stroke-width="2"/>')
    o.append(f'<circle cx="0" cy="0" r="10.500" fill="{pele}"/>')

    # cabelo da frente
    franja = {
        "curto": "M-10.500 -0.500A10.500 10.500 0 0 1 10.500 -0.500C7 -5 2 -6.500 -3 -5.500C-6 -5 -9 -3.500 -10.500 -0.500z",
        "coque": "M-10.500 -0.500A10.500 10.500 0 0 1 10.500 -0.500C6 -6 -6 -6 -10.500 -0.500z",
        "rabo": "M-10.500 -0.500A10.500 10.500 0 0 1 10.500 -0.500C5 -3 1 -6 -1 -7.500C-3 -5 -7 -2.500 -10.500 -0.500z",
        "longo": "M-10.500 -0.500A10.500 10.500 0 0 1 10.500 -0.500C6 -3 3 -6.500 0.500 -8C-2.500 -5 -7 -2.500 -10.500 -0.500z",
        "chiquinhas": "M-10.500 -0.500A10.500 10.500 0 0 1 10.500 -0.500C8 -4 4 -6 0 -4C-4 -6 -8 -4 -10.500 -0.500z",
        "afro": "M-10.300 -2A10.500 10.500 0 0 1 10.300 -2C5 -6 -5 -6 -10.300 -2z",
        "topete": "M-10.500 0C-13.500 -9 -6 -16 3 -13.500C9.500 -15 14 -8 10.500 0C8 -5 3 -6.500 -2 -4.500C-5 -3.500 -9 -3 -10.500 0z",
    }
    if estilo in franja:
        o.append(f'<path d="{franja[estilo]}" fill="{cabelo}"/>')
    if estilo == "bone":
        o.append(f'<path d="M-11 -1.500A11 11 0 0 1 11 -1.500z" fill="{cabelo}"/><path d="M4 -1.500H18Q17 -6 9 -5.500" fill="{cabelo}"/><circle cx="0" cy="-12.500" r="1.400" fill="{T}" stroke="none"/>')
    if estilo == "chiquinhas":
        o.append(f'<circle cx="-10" cy="-4.500" r="2.300" fill="{cor2}" stroke-width="1.5"/><circle cx="10" cy="-4.500" r="2.300" fill="{cor2}" stroke-width="1.5"/>')

    # rosto
    o.append('<g stroke="none"><circle cx="-6.500" cy="4.800" r="2.100" fill="#ff7a90" opacity=".55"/><circle cx="6.500" cy="4.800" r="2.100" fill="#ff7a90" opacity=".55"/></g>')
    if "oculos" in extra:
        o.append(f'<g stroke-width="1.4"><rect x="-9" y="-2" width="7.600" height="5.600" rx="2.400" fill="{T}"/><rect x="1.400" y="-2" width="7.600" height="5.600" rx="2.400" fill="{T}"/><path d="M-1.400 0.300h2.800" fill="none"/></g><path d="M-7.300 -0.300l2 0M3.100 -0.300l2 0" stroke="#fff" stroke-width="1" fill="none"/>')
    elif "oculoscor" in extra:
        o.append(f'<g stroke-width="1.5"><path d="{estrela(-5, 1, 4.6)}" fill="{cor2}"/><path d="{estrela(5, 1, 4.6)}" fill="{cor2}"/></g>')
    else:
        o.append(f'<g fill="{T}" stroke="none"><circle cx="-4" cy="1" r="1.500"/><circle cx="4" cy="1" r="1.500"/></g>')
    if boca == "aberta":
        o.append(f'<path d="M-3.800 4.600Q0 10.500 3.800 4.600z" fill="{T}" stroke-width="1.2"/><path d="M-1.800 7.300Q0 6.300 1.800 7.300Q0 8.800 -1.800 7.300z" fill="#ff7a90" stroke="none"/>')
    else:
        o.append('<path d="M-3.500 5Q0 8.300 3.500 5" fill="none" stroke-width="1.6"/>')

    if "fone" in extra:
        o.append(f'<rect x="-14.500" y="-3" width="5" height="9.500" rx="2.300" fill="{cor2}" stroke-width="1.8"/><rect x="9.500" y="-3" width="5" height="9.500" rx="2.300" fill="{cor2}" stroke-width="1.8"/>')
    if "tiara" in extra:
        o.append(f'<path d="M-6.500 -8.500L-7.500 -15.500L-3 -12L0 -17L3 -12L7.500 -15.500L6.500 -8.500z" fill="{OURO}" stroke-width="1.6"/><circle cx="0" cy="-12" r="1.200" fill="{ROSA}" stroke="none"/>')
    if "chapeu" in extra:
        o.append(f'<path d="M-7 -8.500L1.500 -25L8.500 -9.500z" fill="{cor2}" stroke-width="1.8"/><path d="M-3.300 -15.500L5.300 -17M-0.300 -21L3.300 -21.700" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="1.500" cy="-25.500" r="2.400" fill="{VERM}" stroke-width="1.5"/>')
    if "faixa" in extra:
        o.append(f'<path d="M-10.200 -3Q0 -8.500 10.200 -3" fill="none" stroke-width="4.600"/><path d="M-10.200 -3Q0 -8.500 10.200 -3" fill="none" stroke="{cor2}" stroke-width="2.200"/>')
    if "glitter" in extra:
        o.append(brilho(-13, -11, 3.2, sw=1.1) + brilho(14, -7, 2.4, cor="#fff", sw=1.1))
    if "pompom" in extra:
        for px in (-21, 21):
            o.append(f'<path d="{estrela(px, 3, 8.5, 9, 5)}" fill="{cor2}" stroke-width="1.6"/>')
    o.append("</g>")
    return "".join(o)


def confete(rng, x0, x1, y0, y1, qt, evita=None):
    cores = [VERM, AZUL, ROXO, OURO, "#fff", ROSA, VERDE]
    o = ['<g>']
    for _ in range(qt):
        for _t in range(20):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            if not evita or not evita(x, y):
                break
        c = rng.choice(cores)
        if rng.random() < .45:
            o.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(rng.uniform(1.6, 3.2))}" fill="{c}"/>')
        else:
            o.append(f'<rect x="{n(x - 4)}" y="{n(y - 2)}" width="8" height="4" rx="1" fill="{c}" transform="rotate({int(rng.uniform(0, 180))} {n(x)} {n(y)})"/>')
    o.append('</g>')
    return "".join(o)


def bandeirinhas(p0, pc, p1, qt, cores=(VERM, OURO, AZUL, ROSA, VERDE, ROXO), tam=9):
    def pt(t):
        return ((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * pc[0] + t * t * p1[0],
                (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * pc[1] + t * t * p1[1])
    o = [f'<path d="M{p0[0]} {p0[1]}Q{pc[0]} {pc[1]} {p1[0]} {p1[1]}" fill="none" stroke="{T}" stroke-width="1.6"/>',
         f'<g stroke="{T}" stroke-width="1.6" stroke-linejoin="round">']
    for i in range(qt):
        t = (i + .5) / qt
        x, y = pt(t)
        xa, ya = pt(max(0, t - .5 / qt * .8)); xb, yb = pt(min(1, t + .5 / qt * .8))
        o.append(f'<path d="M{n(xa)} {n(ya)}L{n(xb)} {n(yb)}L{n(x)} {n(y + tam * 1.5)}z" fill="{cores[i % len(cores)]}"/>')
    o.append('</g>')
    return "".join(o)


# ------------------------------------------------------------------ cena 1: The Atro
def cena_atro():
    rng = random.Random(7)
    o = ['<svg viewBox="0 0 360 240" role="img" aria-label="Desenho da fachada do The Atro, na Rua Rui Barbosa, 201, com os foliões reunidos na rua para a concentração às 13h">']
    o.append('<defs><linearGradient id="ceu1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fbdfb"/><stop offset="1" stop-color="#d6efff"/></linearGradient></defs>')
    o.append('<rect width="360" height="240" fill="url(#ceu1)"/>')
    # sol e nuvens
    raios = "".join(f'<path d="M{n(318 + 25 * math.cos(math.radians(a)))} {n(36 + 25 * math.sin(math.radians(a)))}L{n(318 + 33 * math.cos(math.radians(a)))} {n(36 + 33 * math.sin(math.radians(a)))}"/>' for a in range(0, 360, 30))
    o.append(f'<g stroke="{T}" stroke-width="2.400" stroke-linecap="round">{raios}<circle cx="318" cy="36" r="18" fill="{OURO}"/></g><path d="M308 30a11 11 0 0 1 12 -7" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>')
    o.append(f'<g fill="#fff" stroke="{T}" stroke-width="2" stroke-linejoin="round"><path d="M22 44a8 8 0 0 1 9 -9a11 11 0 0 1 21 -1a8 8 0 0 1 9 10z"/><path d="M226 26a6 6 0 0 1 7 -6a8 8 0 0 1 15 0a6 6 0 0 1 6 6z"/></g>')
    # predios ao fundo
    o.append('<g fill="#a5d6fb"><path d="M0 172V84h26v-14h22v102zM58 172V58h30v26h14v88zM268 172V76h20v-18h26v114zM322 172V96h38v76z"/></g>'
             '<g fill="#c4e5ff"><path d="M8 94h5v7h-5zM18 94h5v7h-5zM8 108h5v7h-5zM18 108h5v7h-5zM31 80h5v7h-5zM31 94h5v7h-5zM66 68h5v7h-5zM76 68h5v7h-5zM66 82h5v7h-5zM76 82h5v7h-5zM276 86h5v7h-5zM296 68h5v7h-5zM304 68h5v7h-5zM296 82h5v7h-5zM304 82h5v7h-5zM332 106h5v7h-5zM344 106h5v7h-5z"/></g>')
    # bandeirinhas
    o.append(bandeirinhas((-6, 52), (96, 92), (189, 60), 9))
    o.append(bandeirinhas((189, 60), (280, 96), (366, 58), 9, cores=(AZUL, ROSA, OURO, VERDE, VERM, ROXO)))
    o.append(f'<g stroke="{T}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">')
    # vizinho da esquerda: muro claro com portao de grade
    o.append('<path d="M-4 172V116L40 100L88 116V172z" fill="#f3e7d2"/><path d="M-4 116L40 100L88 116" fill="none"/>'
             '<rect x="8" y="128" width="62" height="44" fill="#5b5266"/>')
    o.append(f'<path d="{"".join(f"M{x} 128v44" for x in range(14, 70, 6))}" stroke="#efe7f5" stroke-width="1.6" fill="none"/><path d="M8 148h62" stroke="#efe7f5" stroke-width="1.6" fill="none"/>')
    o.append('<rect x="72" y="120" width="8" height="52" fill="#fff"/>')
    # vizinho da direita: sobrado verde com toldo
    o.append('<path d="M300 172V78h64v94z" fill="#86cfa1"/><path d="M300 78h64" fill="none"/>'
             '<rect x="318" y="92" width="30" height="20" fill="#eafff0"/><path d="M328 92v20M338 92v20M318 102h30" stroke-width="1.500" fill="none"/>'
             f'<path d="M300 138L364 124V140L300 152z" fill="{VERM}"/><path d="M316 134.500V148.900M332 131V145.800M348 127.500V142.900" stroke="#fff" stroke-width="3" fill="none"/>'
             '<rect x="322" y="152" width="26" height="20" fill="#3f8f5f"/>')
    # The Atro: corpo de cima, com o frontao em arco
    o.append('<path d="M116 140V72H130Q189 30 248 72H262V140z" fill="#b53c4b"/>'
             '<path d="M246 78Q255 80 256 88V140H262V72H248z" fill="#98303f" stroke="none"/>'
             '<path d="M122 78H131.500Q189 38 246.500 78H256" fill="none" stroke="#dd7480" stroke-width="2"/>')
    for x, w in ((138, 20), (166, 46), (220, 20)):
        o.append(f'<rect x="{x}" y="98" width="{w}" height="26" fill="#f6efe2"/>')
        o.append(f'<path d="{"".join(f"M{x + k} 100v22" for k in range(4, w, 4))}" stroke="#cfc4b2" stroke-width="1.200" fill="none"/>')
        o.append(f'<path d="M{x - 2} 124h{w + 4}" stroke-width="3"/>')
    o.append('<path d="M176 98v26M202 98v26" stroke-width="2" fill="none"/>')
    # muro de baixo, portoes e letreiro
    o.append('<path d="M84 172V130H300V172z" fill="#7d2131"/><path d="M84 130H300V139H84z" fill="#5c1423"/>')
    o.append('<g stroke-width="1.800"><rect x="92" y="144" width="58" height="28" fill="#6c1a29"/><path d="M111.300 144v28M130.600 144v28M92 158h58" fill="none" stroke="#571220"/></g>')
    o.append('<rect x="156" y="144" width="76" height="28" fill="#6c1a29" stroke-width="1.800"/>'
             f'<path d="{"".join(f"M{x} 146v24" for x in range(160, 232, 4))}" stroke="#571220" stroke-width="1.300" fill="none"/>')
    o.append('<rect x="250" y="146" width="42" height="26" fill="#6c1a29" stroke-width="1.800"/>'
             f'<path d="{"".join(f"M{x} 148v22" for x in range(254, 292, 4))}" stroke="#571220" stroke-width="1.300" fill="none"/>')
    o.append('<rect x="238" y="117" width="60" height="18" rx="2" fill="#2a0912"/>')
    o.append('<ellipse cx="241" cy="152" rx="7.500" ry="5" fill="#fff8dc" stroke-width="1.600"/>')
    # floreira
    o.append('<path d="M150 172v-5h84v5z" fill="#3a2a2e" stroke-width="1.800"/>'
             '<g fill="#3fae64" stroke-width="1.600"><path d="M154 167c-2 -7 6 -9 8 -4c2 -6 11 -5 10 1c5 -4 10 1 7 3z"/><path d="M186 167c-1 -6 6 -8 8 -3c3 -5 10 -3 9 2c4 -3 8 0 6 1z"/><path d="M212 167c0 -5 6 -6 8 -2c3 -3 8 -1 7 2z"/></g>')
    o.append('</g>')
    o.append(f'<text x="268" y="129.700" text-anchor="middle" {F} font-weight="900" font-size="9" letter-spacing="1.600" fill="#fff8dc">THE ATRO</text>')
    o.append(f'<text x="241" y="154.400" text-anchor="middle" {F} font-weight="900" font-size="6.500" fill="{T}">201</text>')
    # calcada e rua
    o.append(f'<rect y="172" width="360" height="12" fill="#d9d2dd"/><path d="M0 172h360" stroke="{T}" stroke-width="2.600"/><path d="{"".join(f"M{x} 173v10" for x in range(30, 360, 44))}" stroke="#b9afc0" stroke-width="1.500"/>'
             f'<rect y="184" width="360" height="56" fill="#5b5266"/><path d="M0 184h360" stroke="{T}" stroke-width="2.600"/><path d="M0 212h360" stroke="#fff" stroke-width="3" stroke-dasharray="18 14" opacity=".9"/>')
    # placa da concentracao
    o.append(f'<g stroke="{T}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M100 200V104"/><circle cx="100" cy="102" r="3.500" fill="{OURO}"/><path d="M100 108h52l-10 11.500l10 11.500h-52z" fill="{VERM}"/></g>'
             f'<text x="122" y="125.500" text-anchor="middle" {FT} font-size="16" fill="#fff" stroke="{T}" stroke-width="3" paint-order="stroke fill" stroke-linejoin="round">13h</text>')
    o.append(confete(rng, 4, 356, 6, 96, 16, evita=lambda x, y: (290 < x < 346 and y < 66)))
    # folioes: fila de tras e fila da frente
    tras = [
        dict(x=30, y=183, pele=PELES[2], cabelo="#2a1712", estilo="afro", roupa=OURO, estampa="estrela", cor2=VERM),
        dict(x=68, y=180, pele=PELES[0], cabelo="#e7b84a", estilo="longo", roupa=ROSA, extra=("tiara",), bracos="v"),
        dict(x=146, y=182, pele=PELES[3], cabelo="#1d1114", estilo="topete", roupa=AZUL, estampa="gola", bracos="acena"),
        dict(x=186, y=179, pele=PELES[1], cabelo="#7a3b1e", estilo="chiquinhas", roupa="#fff", estampa="coracao", cor2=ROSA, boca="aberta"),
        dict(x=226, y=183, pele=PELES[4], cabelo="#1d1114", estilo="curto", roupa=VERM, estampa="num", extra=("oculos",)),
        dict(x=266, y=180, pele=PELES[0], cabelo="#b0451f", estilo="coque", roupa=ROXO, estampa="listras", cor2=OURO, bracos="v"),
        dict(x=304, y=183, pele=PELES[2], cabelo=AZUL, estilo="bone", roupa=VERDE, estampa="gola", bracos="esq"),
        dict(x=340, y=181, pele=PELES[1], cabelo="#2a1712", estilo="rabo", roupa=LAR, extra=("glitter",)),
    ]
    for p in tras:
        o.append(pessoa(s=.86, corpo=70, **p))
    frente = [
        dict(x=14, y=208, pele=PELES[0], cabelo="#3a1d14", estilo="rabo", roupa=VERM, estampa="torcida", extra=("pompom",), cor2=OURO, boca="aberta"),
        dict(x=62, y=212, pele=PELES[3], cabelo="#1d1114", estilo="afro", roupa=ROXO, extra=("faixa", "oculoscor"), cor2=OURO),
        dict(x=118, y=207, pele=PELES[1], cabelo="#1d1114", estilo="longo", roupa=AZUL, estampa="estrela", extra=("chapeu",), cor2=OURO, bracos="v", boca="aberta"),
        dict(x=170, y=213, pele=PELES[4], cabelo="#1d1114", estilo="coque", roupa=ROSA, estampa="coracao", cor2="#fff", extra=("glitter",)),
        dict(x=222, y=208, pele=PELES[0], cabelo="#d98a2b", estilo="topete", roupa=OURO, estampa="listras", cor2=VERM, bracos="v"),
        dict(x=276, y=212, pele=PELES[2], cabelo="#3a1d14", estilo="chiquinhas", roupa=LAR, extra=("tiara",), cor2=AZUL, boca="aberta"),
        dict(x=332, y=207, pele=PELES[3], cabelo=ROXO, estilo="bone", roupa="#fff", estampa="num"),
    ]
    for p in frente:
        o.append(pessoa(s=1.08, corpo=60, **p))
    o.append('</svg>')
    return "".join(o)


# ------------------------------------------------------------------ cena 2: trio
def caixa(x, y, w=38, h=34):
    cx = x + w / 2
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="#2a0912"/>'
            f'<circle cx="{n(cx)}" cy="{n(y + h * .56)}" r="10.500" fill="#57303f"/><circle cx="{n(cx)}" cy="{n(y + h * .56)}" r="4.500" fill="{OURO}"/>'
            f'<circle cx="{n(x + 7)}" cy="{n(y + 7)}" r="2.300" fill="{OURO}" stroke-width="1.400"/><circle cx="{n(x + w - 7)}" cy="{n(y + 7)}" r="2.300" fill="{OURO}" stroke-width="1.400"/>'
            f'<path d="M{n(cx - 7)} {n(y + h * .56 - 3)}a8 8 0 0 1 5 -5" fill="none" stroke="#b98a9a" stroke-width="1.500"/>')


def cena_trio():
    rng = random.Random(23)
    o = ['<svg viewBox="0 0 360 240" role="img" aria-label="Desenho do trio do bloco, com DJ, cantora, caixas de som, luzes, confete e os foliões em volta">']
    o.append('<rect width="360" height="240" fill="#ffb3d1"/>')
    raios = []
    for i in range(0, 24, 2):
        a0, a1 = math.radians(i * 15 - 90), math.radians((i + 1) * 15 - 90)
        raios.append(f'M180 110L{n(180 + 420 * math.cos(a0))} {n(110 + 420 * math.sin(a0))}L{n(180 + 420 * math.cos(a1))} {n(110 + 420 * math.sin(a1))}z')
    o.append(f'<path d="{"".join(raios)}" fill="#ffc9de"/>')
    o.append(confete(rng, 4, 356, 6, 100, 30, evita=lambda x, y: 36 < x < 258 and y > 20))
    o.append(f'<g fill="none" stroke-width="2.600" stroke-linecap="round"><path d="M14 70q8 -8 0 -16t0 -16t0 -16" stroke="{AZUL}"/><path d="M340 96q-8 -8 0 -16t0 -16t0 -16" stroke="{ROXO}"/><path d="M288 22q8 6 16 0t16 0" stroke="{VERM}"/></g>')
    o.append(brilho(24, 104, 6) + brilho(300, 62, 5, cor="#fff") + brilho(330, 118, 4))
    o.append(f'<rect y="204" width="360" height="36" fill="#5b5266"/><path d="M0 204h360" stroke="{T}" stroke-width="2.600"/>')
    o.append(f'<g stroke="{T}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">')
    # trelica com refletores
    o.append('<path d="M40 60V26M252 60V26" stroke-width="5"/>'
             '<rect x="32" y="20" width="228" height="12" rx="2" fill="#d9d2e6"/>'
             f'<path d="M36 32{"".join(f"L{x} {20 if i % 2 == 0 else 32}" for i, x in enumerate(range(44, 262, 12)))}" fill="none" stroke-width="1.500"/>')
    for x, c in ((84, OURO), (124, AZUL), (168, "#fff"), (208, VERM)):
        o.append(f'<path d="M{x - 9} 86L{x - 5} 44H{x + 5}L{x + 9} 86z" fill="{c}" stroke="none" opacity=".28"/>')
        o.append(f'<path d="M{x} 32v4"/><path d="M{x - 6} 36h12l-2 9h-8z" fill="{T}"/><path d="M{x - 4} 45h8" stroke="{c}" stroke-width="3"/>')
    o.append('</g>')
    # artistas
    o.append(pessoa(88, 82, 1, pele=PELES[1], cabelo="#1d1114", estilo="longo", roupa=ROSA, estampa="estrela", cor2=OURO, bracos="mic", boca="aberta", extra=("glitter",), corpo=44))
    o.append(pessoa(204, 82, 1, pele=PELES[3], cabelo="#1d1114", estilo="afro", roupa=OURO, estampa="coracao", cor2=VERM, bracos="cima", extra=("oculoscor",), corpo=44))
    o.append(pessoa(146, 68, 1, pele=PELES[2], cabelo="#2a1712", estilo="curto", roupa=LAR, estampa="gola", bracos="acena", extra=("fone",), cor2=AZUL, corpo=44))
    o.append(f'<g stroke="{T}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">')
    # mesa do DJ
    o.append(f'<rect x="114" y="98" width="64" height="26" rx="4" fill="{OURO}"/><path d="M114 106h64" stroke-width="1.800"/>'
             '<ellipse cx="130" cy="98" rx="10" ry="3.600" fill="#2a0912"/><ellipse cx="162" cy="98" rx="10" ry="3.600" fill="#2a0912"/><rect x="142" y="94" width="8" height="5" rx="1" fill="#d9d2e6" stroke-width="1.600"/>'
             f'<path d="{estrela(146, 115, 6)}" fill="{VERM}" stroke-width="1.800"/>')
    # caixas de som
    o.append(caixa(32, 56) + caixa(32, 90) + caixa(222, 56) + caixa(222, 90))
    # grade do palco
    o.append(f'<path d="M72 108H112M180 108H220" fill="none" stroke-width="5"/><path d="M72 108H112M180 108H220" fill="none" stroke="{PAPEL}" stroke-width="2"/>'
             f'<path d="{"".join(f"M{x} 108v16" for x in (78, 90, 102, 190, 202, 214))}" fill="none"/>')
    # cabine
    o.append(f'<path d="M262 192V132Q262 126 268 126H296Q301 126 304 130L326 158H332Q338 158 338 164V192z" fill="{VERM}"/>'
             '<path d="M270 134H294L313 158H270z" fill="#bfe6ff"/><path d="M276 152L288 138" stroke="#fff" stroke-width="2.400"/>'
             '<path d="M270 166h34M300 158v34" fill="none" stroke-width="1.800"/><path d="M276 172h8" stroke-width="2.400"/>'
             f'<circle cx="332" cy="170" r="4.500" fill="{OURO}"/><rect x="326" y="182" width="16" height="10" rx="3" fill="#d9d2e6"/>'
             '<path d="M306 146h6v8" fill="none"/>')
    # carroceria
    o.append(f'<rect x="24" y="124" width="240" height="68" rx="7" fill="{ROXO}"/><path d="M24 178H264V185Q264 192 257 192H31Q24 192 24 185z" fill="#4f1e8c"/>')
    o.append(f'<rect x="40" y="140" width="208" height="30" rx="7" fill="{PAPEL}"/>')
    o.append(f'<path d="{estrela(54, 155, 6.5)}" fill="{OURO}" stroke-width="1.800"/><path d="{estrela(234, 155, 6.5)}" fill="{OURO}" stroke-width="1.800"/>')
    luz = "".join(f'<circle cx="{x}" cy="131" r="2.600" fill="{OURO if i % 2 == 0 else "#fff"}" stroke-width="1.400"/>' for i, x in enumerate(range(34, 258, 12)))
    o.append(luz)
    # rodas
    for x in (70, 110, 222, 304):
        o.append(f'<circle cx="{x}" cy="198" r="15.500" fill="#2a0912"/><circle cx="{x}" cy="198" r="7" fill="#d9d2e6" stroke-width="2"/><circle cx="{x}" cy="198" r="2" fill="{T}" stroke="none"/>')
    o.append('</g>')
    o.append(f'<text x="144" y="160.200" text-anchor="middle" {FT} font-size="11.500" fill="{VERM}" textLength="156" lengthAdjust="spacingAndGlyphs">BLOCO A NIGHT TO REMEMBER</text>')
    # folioes em volta
    gente = [
        dict(x=16, y=222, pele=PELES[3], cabelo="#1d1114", estilo="coque", roupa=AZUL, bracos="v", extra=("glitter",)),
        dict(x=52, y=227, pele=PELES[0], cabelo="#e7b84a", estilo="chiquinhas", roupa=VERM, cor2=OURO, boca="aberta"),
        dict(x=150, y=228, pele=PELES[1], cabelo="#7a3b1e", estilo="topete", roupa=VERDE, bracos="v"),
        dict(x=188, y=224, pele=PELES[4], cabelo="#1d1114", estilo="afro", roupa=ROSA, extra=("faixa",), cor2=OURO, boca="aberta"),
        dict(x=262, y=227, pele=PELES[2], cabelo=OURO, estilo="bone", roupa=ROXO, bracos="esq"),
        dict(x=344, y=222, pele=PELES[0], cabelo="#b0451f", estilo="longo", roupa=OURO, extra=("tiara",), bracos="v"),
    ]
    for p in gente:
        o.append(pessoa(s=1, corpo=40, **p))
    o.append('</svg>')
    return "".join(o)


# ------------------------------------------------------------------ cena 3: emergencia
def cena_sos():
    o = ['<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Desenho de um policial ao lado da viatura parada no trajeto e de um folião pedindo ajuda">']
    o.append('<rect width="360" height="150" fill="#cfeaff"/>')
    o.append('<g fill="#b4dcfb"><path d="M0 112V58h30v-16h26v70zM64 112V40h34v24h18v48zM246 112V50h24v-14h30v76zM308 112V66h52v46z"/></g>')
    o.append(bandeirinhas((-6, 14), (90, 44), (180, 20), 9, tam=7))
    o.append(bandeirinhas((180, 20), (270, 46), (366, 14), 9, cores=(AZUL, ROSA, OURO, VERDE, VERM, ROXO), tam=7))
    o.append(f'<rect y="112" width="360" height="38" fill="#5b5266"/><path d="M0 112h360" stroke="{T}" stroke-width="2.600"/><path d="M0 138h360" stroke="#fff" stroke-width="3" stroke-dasharray="18 14" opacity=".9"/>')
    o.append(f'<g stroke="{T}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">')
    # giroflex
    o.append('<path d="M124 38l-8 -7M148 34v-10M172 38l8 -7" fill="none" stroke="#e8232e" stroke-width="2.400"/>')
    o.append(f'<path d="M132 52V46Q132 42 136 42H148V52z" fill="{VERM}"/><path d="M148 52V42H160Q164 42 164 46V52z" fill="{AZUL}"/>')
    # carroceria
    o.append('<path d="M58 118V94Q58 86 66 84L90 80L108 58Q111 52 118 52H180Q187 52 191 57L210 80L236 86Q246 88 246 98V118z" fill="#fff"/>')
    o.append('<path d="M58 104H246V118H58z" fill="#6a6272"/>')
    o.append(f'<path d="M58 98L120 98L140 104H58z" fill="{VERM}" stroke-width="1.800"/>')
    o.append('<path d="M98 80L112 60H146V80z" fill="#9ad3ff"/><path d="M152 60H180L197 80H152z" fill="#9ad3ff"/><path d="M106 76L116 63" stroke="#fff" stroke-width="2.400"/><path d="M160 76L170 63" stroke="#fff" stroke-width="2.400"/>')
    o.append('<path d="M149 60V104M92 82V104M204 82V104" fill="none" stroke-width="1.800"/><path d="M130 88h8M184 88h8" stroke-width="2.400"/>')
    o.append(f'<path d="M246 96h-8v-6" fill="{OURO}"/><rect x="238" y="108" width="14" height="9" rx="3" fill="#d9d2e6"/><rect x="52" y="108" width="12" height="9" rx="3" fill="#d9d2e6"/>')
    for x in (94, 206):
        o.append(f'<circle cx="{x}" cy="118" r="15.500" fill="#2a0912"/><circle cx="{x}" cy="118" r="7" fill="#d9d2e6" stroke-width="2"/><circle cx="{x}" cy="118" r="2" fill="{T}" stroke="none"/>')
    o.append('</g>')
    o.append(f'<text x="176" y="98" text-anchor="middle" {F} font-weight="900" font-size="9.500" letter-spacing=".6" fill="{T}">POLÍCIA</text>')
    # policial ao lado da viatura (desenho fixo)
    o.append('<g transform="translate(34 84) scale(1.05)" stroke="#4a0d1f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-10 24L-15 40" fill="none" stroke-width="7.4"/><path d="M-10 24L-15 40" fill="none" stroke="#2f4fb5" stroke-width="3.2"/><circle cx="-15" cy="40" r="3.1" fill="#e0a878" stroke-width="2"/><path d="M10 24L15 40" fill="none" stroke-width="7.4"/><path d="M10 24L15 40" fill="none" stroke="#2f4fb5" stroke-width="3.2"/><circle cx="15" cy="40" r="3.1" fill="#e0a878" stroke-width="2"/><path d="M-3.3 8h6.6v10h-6.6z" fill="#e0a878"/><path d="M-12.5 64V27Q-12.5 16 0 16Q12.5 16 12.5 27V64z" fill="#2f4fb5"/><path d="M-12.5 47h25" fill="none" stroke-width="3.4"/><path d="M-2.2 45h4.4v4h-4.4z" fill="#ffd84a" stroke-width="1.3"/><path d="M3 24.5h5.4v3.6q0 2.6-2.7 4q-2.7-1.4-2.7-4z" fill="#ffd84a" stroke-width="1.3"/><circle cx="0" cy="0" r="10.5" fill="#e0a878"/><path d="M-10.8 -3.5Q-11.5 -14 0 -14Q11.5 -14 10.8 -3.5z" fill="#1f2f6e"/><path d="M-12.6 -3.6h25.2q1 3.2-3 3.2h-19.2q-4 0-3-3.2z" fill="#14204d"/><circle cx="0" cy="-8.6" r="2.1" fill="#ffd84a" stroke-width="1.3"/><g stroke="none"><circle cx="-6.5" cy="5.2" r="2.1" fill="#ff7a90" opacity=".55"/><circle cx="6.5" cy="5.2" r="2.1" fill="#ff7a90" opacity=".55"/></g><g fill="#4a0d1f" stroke="none"><circle cx="-4" cy="2.4" r="1.5"/><circle cx="4" cy="2.4" r="1.5"/></g><path d="M-3.5 5.6Q0 8.6 3.5 5.6" fill="none" stroke-width="1.6"/></g>')
    # foliao pedindo ajuda e balao com telefone
    o.append(pessoa(292, 84, 1.05, pele=PELES[2], cabelo="#1d1114", estilo="chiquinhas", roupa=ROSA, estampa="estrela", cor2=OURO, bracos="esq", corpo=64))
    o.append(f'<g stroke="{T}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M312 62Q312 34 334 34Q354 34 354 52Q354 68 334 68Q329 68 325 66L314 72z" fill="#fff"/>'
             '</g>')
    o.append(f'<text x="333.500" y="57" text-anchor="middle" {FT} font-size="15" fill="{VERM}">190</text>')
    o.append('</svg>')
    return "".join(o)


# ------------------------------------------------------------------ icones (96 x 96)
def icone(miolo):
    return f'<svg viewBox="0 0 96 96" aria-hidden="true"><g stroke="{T}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">{miolo}</g></svg>'


def ic_torcida():
    m = ['<g transform="rotate(-18 48 46)">',
         f'<rect x="16" y="38" width="12" height="18" rx="4" fill="{AZUL}"/>',
         f'<path d="M28 39L72 20V74L28 55z" fill="{PAPEL}"/><path d="M60 25.200L72 20V74L60 68.800z" fill="{VERM}"/><path d="M38 34.700V59.300" fill="none" stroke="{VERM}" stroke-width="3"/>',
         f'<path d="M40 60v12q0 3 3 3h3q3 0 3 -3V64" fill="{AZUL}"/>',
         '<path d="M79 36q6 11 0 22M86 30q10 17 0 34" fill="none" stroke-width="2.400"/>', '</g>',
         f'<path d="{estrela(25, 73, 17, 11, 10)}" fill="{OURO}"/><path d="M25 62v22M15 67l20 12M35 67L15 79" fill="none" stroke-width="1.400" opacity=".55"/><circle cx="25" cy="73" r="3.500" fill="{VERM}" stroke-width="2"/>',
         brilho(18, 22, 6), brilho(80, 84, 5, cor="#fff")]
    return icone("".join(m))


def ic_basquete():
    m = [f'<path d="M26 12H37Q37 22 47 22Q57 22 57 12H68L80 28L70 37L66 33V78H28V33L24 37L14 28z" fill="{VERM}"/>',
         '<path d="M37 12Q37 22 47 22Q57 22 57 12" fill="none" stroke="#fff" stroke-width="5.500"/><path d="M37 12Q37 22 47 22Q57 22 57 12" fill="none"/>',
         '<path d="M28 70H66" stroke="#fff" stroke-width="3" fill="none"/><path d="M20.500 22.500L28.500 31.500M73.500 22.500L65.500 31.500" stroke="#fff" stroke-width="2.600" fill="none"/>',
         f'<text x="47" y="58" text-anchor="middle" {FT} font-size="25" fill="#fff" stroke="{T}" stroke-width="3" paint-order="stroke fill">27</text>',
         f'<circle cx="74" cy="72" r="15" fill="{LAR}"/><path d="M59 72h30M74 57v30M63.500 61.500q9 10.500 0 21M84.500 61.500q-9 10.500 0 21" fill="none" stroke-width="2"/>',
         '<path d="M65 64a11 11 0 0 1 6 -5" fill="none" stroke="#ffd0a0" stroke-width="2"/>']
    return icone("".join(m))


def ic_popstar():
    m = ['<g transform="rotate(34 48 48)">',
         f'<path d="M41 40H55L52 88Q52 91 49 91H47Q44 91 44 88z" fill="{ROXO}"/><path d="M46 46L47 84" stroke="#b58cf0" stroke-width="2.400" fill="none"/>',
         f'<rect x="39" y="33" width="18" height="9" rx="3" fill="{OURO}"/>',
         '<circle cx="48" cy="19" r="16" fill="#e6e0ef"/>',
         '<path d="M35 10Q48 16 61 10M32.500 19Q48 25 63.500 19M35 28Q48 34 61 28M40 5Q34 19 40 33M48 3V35M56 5Q62 19 56 33" fill="none" stroke-width="1.400" opacity=".6"/>',
         '<path d="M38 12a12 12 0 0 1 8 -6" fill="none" stroke="#fff" stroke-width="2.600"/>', '</g>',
         brilho(20, 22, 9), brilho(80, 50, 6), brilho(14, 58, 4.5, cor="#fff"), brilho(84, 34, 4, cor=ROSA),
         f'<g fill="{ROSA}" stroke-width="2"><ellipse cx="68" cy="89" rx="5" ry="3.800"/><path d="M73 89V72L84 69.500V75" fill="none" stroke-width="2.600"/></g>']
    return icone("".join(m))


def ic_banda():
    m = ['<g transform="rotate(38 48 50)">',
         '<rect x="44" y="8" width="8" height="46" fill="#d49a6a"/>',
         f'<path d="M44 16h8M44 23h8M44 30h8M44 37h8M44 44h8" fill="none" stroke-width="1.300"/>',
         f'<path d="M42 8L43.500 -6H52.500L54 8z" fill="{T}"/><g fill="{OURO}" stroke-width="1.400"><circle cx="41" cy="-3" r="2.200"/><circle cx="41" cy="4" r="2.200"/><circle cx="55" cy="-3" r="2.200"/><circle cx="55" cy="4" r="2.200"/></g>',
         f'<path d="M48 52C41 52 40 46 33 47C25 48 22 56 23 65C24 79 34 88 48 88C62 88 72 79 73 65C74 56 71 48 63 47C56 46 55 52 48 52z" fill="{AZUL}"/>',
         '<path d="M29 58a14 14 0 0 0 2 16" fill="none" stroke="#8fb4ff" stroke-width="2.400"/>',
         f'<path d="M42 58Q60 54 62 70Q54 82 42 76z" fill="{PAPEL}" stroke-width="2"/>',
         f'<rect x="41" y="61" width="14" height="4.500" rx="1.500" fill="{T}" stroke="none"/><rect x="41" y="69" width="14" height="4.500" rx="1.500" fill="{T}" stroke="none"/>',
         f'<rect x="42" y="78" width="12" height="4" rx="1.500" fill="{OURO}" stroke-width="1.600"/>',
         f'<g fill="{OURO}" stroke-width="1.500"><circle cx="63" cy="77" r="2.600"/><circle cx="66" cy="69" r="2.600"/></g>',
         '<path d="M46.500 8V80M49.500 8V80" fill="none" stroke="#fff8dc" stroke-width=".9" opacity=".9"/>', '</g>',
         f'<path d="M20 12L10 28H18L13 42L28 23H19z" fill="{OURO}" stroke-width="2.200"/>', brilho(80, 80, 6, cor="#fff")]
    return icone("".join(m))


def ic_agua():
    m = [f'<rect x="39" y="6" width="18" height="11" rx="3" fill="{AZUL}"/><path d="M44 8.500v6M48 8.500v6M52 8.500v6" fill="none" stroke="#8fb4ff" stroke-width="1.500"/>',
         '<path d="M41 17h14v6h-14z" fill="#e3f4ff"/>',
         '<path d="M41 23H55Q66 29 66 41V82Q66 90 58 90H38Q30 90 30 82V41Q30 29 41 23z" fill="#dff2ff"/>',
         '<path d="M30 46Q39 41 48 46T66 46V82Q66 90 58 90H38Q30 90 30 82z" fill="#7cc4ff" stroke="none"/>',
         f'<path d="M30 52H66V72H30z" fill="#fff"/><path d="M35 64q4.500 -6 9 0t9 0t8 0" fill="none" stroke="{AZUL}" stroke-width="2.400"/><path d="M35 58h12" stroke="#7cc4ff" stroke-width="2.400" fill="none"/>',
         '<path d="M41 23H55Q66 29 66 41V82Q66 90 58 90H38Q30 90 30 82V41Q30 29 41 23z" fill="none"/>',
         '<path d="M36 34Q35 38 35 44M36 78v5" fill="none" stroke="#fff" stroke-width="2.600"/>',
         '<g fill="#7cc4ff" stroke-width="2"><path d="M78 30Q86 41 78 46Q70 41 78 30z"/><path d="M17 50Q23 58 17 62Q11 58 17 50z"/><path d="M82 62Q87 69 82 72Q77 69 82 62z"/></g>']
    return icone("".join(m))


def ic_protetor():
    raios = "".join(f'M{n(72 + 15 * math.cos(math.radians(a)))} {n(24 + 15 * math.sin(math.radians(a)))}L{n(72 + 21 * math.cos(math.radians(a)))} {n(24 + 21 * math.sin(math.radians(a)))}' for a in range(0, 360, 45))
    m = [f'<path d="{raios}" fill="none"/><circle cx="72" cy="24" r="11" fill="{OURO}"/><path d="M66 21a7 7 0 0 1 6 -4" fill="none" stroke="#fff" stroke-width="2"/>',
         f'<rect x="26" y="8" width="20" height="13" rx="4" fill="{LAR}"/><path d="M31 11v7M36 11v7M41 11v7" fill="none" stroke="#ffb07a" stroke-width="1.500"/>',
         '<path d="M22 21H50Q54 21 54 25V80Q54 90 44 90H28Q18 90 18 80V25Q18 21 22 21z" fill="#ffd9ae"/>',
         '<path d="M18 40H54V68H18z" fill="#fff"/>',
         f'<circle cx="36" cy="49" r="4.500" fill="{OURO}" stroke-width="1.800"/><path d="M36 41.500v-1M36 57.500v-1M28.500 49h-1M44.500 49h-1M30.700 43.700l-.7 -.7M41.300 43.700l.7 -.7M30.700 54.300l-.7 .7M41.300 54.300l.7 .7" fill="none" stroke-width="1.600"/>',
         f'<text x="36" y="66" text-anchor="middle" {F} font-weight="900" font-size="8" fill="{T}" stroke="none">FPS 50</text>',
         '<path d="M24 28v8M24 74v6" fill="none" stroke="#fff" stroke-width="2.600"/>',
         f'<path d="M70 62Q82 60 80 72Q78 82 68 80Q60 78 62 70Q63 64 70 62z" fill="#fff"/><path d="M68 67q4 -1 6 2" fill="none" stroke="#ffd9ae" stroke-width="2"/>']
    return icone("".join(m))


def ic_documento():
    m = [f'<path d="M12 50L30 6M84 50L66 6" fill="none" stroke="{ROXO}" stroke-width="5"/><path d="M12 50L30 6M84 50L66 6" fill="none" stroke-width="1" opacity="0"/>',
         '<rect x="6" y="28" width="84" height="58" rx="9" fill="#d3f3cd"/>',
         '<path d="M6 44V37Q6 28 15 28H81Q90 28 90 37V44z" fill="#5fc089"/>',
         '<rect x="40" y="23" width="16" height="9" rx="3" fill="#d9d2e6"/>',
         '<rect x="14" y="50" width="28" height="30" rx="4" fill="#fff"/>',
         f'<path d="M17.500 80V77Q17.500 68.500 28 68.500Q38.500 68.500 38.500 77V80z" fill="{ROSA}" stroke-width="1.800"/>',
         f'<circle cx="28" cy="61" r="6.500" fill="{PELES[2]}" stroke-width="1.800"/><path d="M21.500 60.500A6.500 6.500 0 0 1 34.500 60.500C31 58 27 56.500 25 55.500C24 57.500 23 59 21.500 60.500z" fill="#2a1712" stroke-width="1.500"/>',
         '<path d="M50 54h32M50 63h32M50 72h16" fill="none" stroke-width="3.200"/>',
         f'<path d="{estrela(77, 74, 6.5)}" fill="{OURO}" stroke-width="1.800"/>',
         '<path d="M16 36h22" stroke="#fff" stroke-width="3" fill="none"/>']
    return icone("".join(m))


def ic_encontro():
    m = [f'<path d="M8 44L32 36L62 44L88 36V82L62 90L32 82L8 90z" fill="{PAPEL}"/>',
         '<path d="M32 36L62 44V90L32 82z" fill="#f3e6b8" stroke="none"/>',
         '<path d="M8 66L32 58L62 68L88 58" fill="none" stroke="#9ad3ff" stroke-width="5" opacity=".9"/>',
         '<path d="M70 44Q76 52 72 62T78 84" fill="none" stroke="#9fdcae" stroke-width="5" opacity=".9"/>',
         f'<path d="M18 80Q26 70 38 74T48 62" fill="none" stroke="{ROXO}" stroke-width="2.400" stroke-dasharray="1 6"/>',
         '<path d="M32 36V82M62 44V90" fill="none" stroke-width="1.800"/>',
         f'<path d="M8 44L32 36L62 44L88 36V82L62 90L32 82L8 90z" fill="none"/>',
         f'<ellipse cx="48" cy="62" rx="7" ry="2.600" fill="{T}" stroke="none" opacity=".3"/>',
         f'<path d="M48 60C36 45 31 38 31 28A17 17 0 0 1 65 28C65 38 60 45 48 60z" fill="{VERM}"/><circle cx="48" cy="28" r="7" fill="{OURO}"/><path d="M36.500 24a12 12 0 0 1 6 -8" fill="none" stroke="#ff9aa0" stroke-width="2.400"/>']
    return icone("".join(m)).replace("</g></svg>", "</g>" + pessoa(20, 70, .5, pele=PELES[0], cabelo="#3a1d14", estilo="rabo", roupa=ROSA, bracos="acena", corpo=36)
                                     + pessoa(77, 70, .5, pele=PELES[3], cabelo="#1d1114", estilo="afro", roupa=AZUL, bracos="esq", corpo=36) + "</svg>")


# ------------------------------------------------------------------ avisos do bloco de rua
def selo(fundo, miolo):
    return (f'<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="{T}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">'
            f'<circle cx="24" cy="24" r="22" fill="{fundo}"/>{miolo}</g></svg>')


def avisos():
    crianca = pessoa(24, 19, .8, pele=PELES[1], cabelo="#3a1d14", estilo="chiquinhas", roupa=ROSA, estampa="estrela", cor2=OURO, bracos="nenhum", corpo=29)
    itens = [
        ("#8fd0ff", f'<path d="M36.5 24.0L42.5 24.0M34.8 30.2L37.9 32.0M30.2 34.8L33.2 40.0M24.0 36.5L24.0 40.0M17.8 34.8L14.8 40.0M13.2 30.2L10.1 32.0M11.5 24.0L5.5 24.0M13.2 17.8L10.1 16.0M17.7 13.2L14.7 8.0M24.0 11.5L24.0 8.0M30.2 13.2L33.2 8.0M34.8 17.7L37.9 16.0" fill="none" stroke="{LAR}" stroke-width="5.200"/><path d="M36.5 24.0L42.5 24.0M34.8 30.2L37.9 32.0M30.2 34.8L33.2 40.0M24.0 36.5L24.0 40.0M17.8 34.8L14.8 40.0M13.2 30.2L10.1 32.0M11.5 24.0L5.5 24.0M13.2 17.8L10.1 16.0M17.7 13.2L14.7 8.0M24.0 11.5L24.0 8.0M30.2 13.2L33.2 8.0M34.8 17.7L37.9 16.0" fill="none" stroke="{OURO}" stroke-width="2.400"/><circle cx="24" cy="24" r="10" fill="{OURO}"/><circle cx="24" cy="24" r="6" fill="{LAR}" stroke="none" opacity=".55"/><path d="M18.500 21.500a6.500 6.500 0 0 1 4.500 -4" fill="none" stroke="#fff" stroke-width="2"/>',
         "Evento de rua",
         "O bloco acontece na rua e depende do tempo, do trânsito e das autoridades. Podem acontecer coisas fora do nosso controle: horário, trajeto e programação podem mudar. Confira sempre este site e o Instagram <a href=\'https://www.instagram.com/d1sneypartybr/\' target=\'_blank\' rel=\'noopener\'>@d1sneypartybr</a> antes de sair de casa."),
        ("#c9f0c0", '<polygon points="24.0,8.0 27.2,12.2 32.0,10.1 32.6,15.4 37.9,16.0 35.8,20.8 40.0,24.0 35.8,27.2 37.9,32.0 32.6,32.6 32.0,37.9 27.2,35.8 24.0,40.0 20.8,35.8 16.0,37.9 15.4,32.6 10.1,32.0 12.2,27.2 8.0,24.0 12.2,20.8 10.1,16.0 15.4,15.4 16.0,10.1 20.8,12.2" fill="#ffd84a"/><text x="24" y="28.2" text-anchor="middle" font-family="Titan One,Arial Black,sans-serif" font-size="9.6" fill="#4a0d1f" stroke="none">R$0</text>',
         "Bloco gratuito",
         "O bloco é gratuito e acontece na rua. Não vendemos ingresso nem acesso a nenhuma área do bloco: se alguém oferecer, não compre. Ingresso só existe para as festas, pelo Sympla."),
        ("#ffe08a", f'<path d="M17 17v-3q0 -2 2 -2h10q2 0 2 2v3" fill="none"/><rect x="12" y="21" width="24" height="15" rx="2.500" fill="{AZUL}"/><rect x="10" y="16" width="28" height="7" rx="2.500" fill="#fff"/><path d="M12 29h24" stroke="#fff" stroke-width="2.400"/>',
         "Ambulantes",
         "Compre só de ambulantes cadastrados e oficiais, com identificação. Confira o lacre da bebida e o valor na maquininha antes de pagar."),
        ("#fff", f'<path d="M21 11h6v5l3 5v13q0 2.500 -2.500 2.500h-7q-2.500 0 -2.500 -2.500V21l3 -5z" fill="#9fdcae"/><circle cx="24" cy="24" r="15.500" fill="none" stroke="{VERM}" stroke-width="4.200"/><path d="M13 13L35 35" stroke="{VERM}" stroke-width="4.200"/>',
         "O que não levar",
         "Nada perigoso nem ilícito: vidro, objetos cortantes ou pontiagudos, fogos de artifício, sprays, armas ou drogas. A polícia pode intervir."),
        ("#d9c6ff", f'<path d="M5 21Q24 9 43 21" fill="none"/><path d="M13 20h22q3.500 0 3.500 3.500q0 13.500 -14.500 13.500q-14.500 0 -14.500 -13.500q0 -3.500 3.500 -3.500z" fill="{ROXO}"/><path d="M15 26h18M33 26v4" stroke="{OURO}" stroke-width="2.400"/>',
         "Seus pertences",
         "Leve só o necessário e guarde celular e carteira na frente do corpo, de preferência em pochete ou doleira."),
        ("#c9f0c0", f'<path d="M24 38C9 27 11 14 18.500 14c3.300 0 5.500 2.300 5.500 4.500c0 -2.200 2.200 -4.500 5.500 -4.500C37 14 39 27 24 38z" fill="{VERM}"/><path d="M15.500 21a4 4 0 0 1 3 -3.500" fill="none" stroke="#ff9aa0" stroke-width="2"/>',
         "Respeito",
         "Violência contra a mulher e assédio são crime, assim como racismo e LGBTfobia. Respeite: não é não. Se você vir algo assim, denuncie à polícia: ligue 190 ou 180."),
        ("#ffe08a", "</g>" + crianca + "<g>",
         "Crianças somente com adultos",
         "O bloco é para todas as idades. Criança só acompanhada de um adulto responsável, com nome e telefone anotados na roupa ou em uma pulseira."),
        ("#ffd0e3", f'<path d="M14 15h20l-2.500 21q-.300 2 -2.300 2H18.800q-2 0 -2.300 -2z" fill="#fff"/><path d="M15 22h18l-1.700 14q-.300 2 -2.300 2H19q-2 0 -2.300 -2z" fill="{OURO}" stroke="none"/><path d="M14 15h20l-2.500 21q-.300 2 -2.300 2H18.800q-2 0 -2.300 -2z" fill="none"/><path d="M28 15l3 -7" fill="none"/><rect x="5" y="22" width="38" height="12" rx="2.500" fill="{VERM}" transform="rotate(-10 24 28)"/></g><text x="24" y="32" text-anchor="middle" {FT} font-size="10.500" fill="#fff" transform="rotate(-10 24 28)">18+</text><g>',
         "Bebida somente para maiores de 18 anos",
         "Se você vir algo ilícito ou diferente, denuncie à polícia."),
        ("#bfe6ff", f'<path d="M17 17l2.500 -4.500h9l2.500 4.500" fill="#5b5266"/><rect x="9" y="17" width="30" height="20" rx="4" fill="#5b5266"/><circle cx="24" cy="27" r="7" fill="#fff"/><circle cx="24" cy="27" r="3.500" fill="{AZUL}" stroke-width="1.600"/><rect x="32" y="20" width="4.500" height="3" rx="1" fill="{OURO}" stroke-width="1.400"/>',
         "Fotos e vídeos",
         'O bloco terá cobertura de foto e vídeo. Ao participar, você autoriza o uso gratuito da sua imagem na divulgação do bloco e das nossas festas. Veja as <a href="https://gnarlyeventos.com.br/#politicas">Políticas</a>.'),
    ]
    li = "".join(f'      <li>{selo(f, m)}<div><b>{t}</b><span>{x}</span></div></li>\n' for f, m, t, x in itens)
    return ('  <article class="quadro regras" id="avisos">\n    <div class="txt"><h3>Avisos do bloco de rua</h3></div>\n    <ul class="avisos">\n'
            + li + '    </ul>\n  </article>\n\n')


CSS_AVISOS = """.quadro.regras div.txt{padding-bottom:4px}
.avisos{list-style:none;margin:0;padding:0 16px 8px}
.avisos li{display:grid;grid-template-columns:50px 1fr;gap:12px;align-items:start;padding:14px 0;border-bottom:3px dashed rgba(74,13,31,.22)}
.avisos li:last-child{border-bottom:0}
.avisos svg{width:50px;height:50px}
.avisos b{display:block;font:900 18px/1.2 var(--f)}
.avisos span{display:block;margin-top:3px;font-weight:700;line-height:1.42}
.avisos a{color:inherit;font-weight:900;overflow-wrap:anywhere}
"""
CSS_AVISOS_LARGO = """  .guia .quadro.regras{grid-column:1/-1}
  .guia .avisos{display:grid;grid-template-columns:1fr 1fr;column-gap:28px}
"""


TEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.600 2.500c-1.700 0-3.300 1.500-3 3.700C4.900 14 10 19.100 17.800 20.400c2.200.3 3.700-1.300 3.700-3v-1.700c0-.7-.5-1.300-1.200-1.500l-3.300-.8c-.6-.1-1.200.1-1.500.6l-.9 1.300c-2.500-1.200-4.500-3.200-5.700-5.700l1.300-.9c.5-.300.7-.900.6-1.500l-.8-3.300c-.2-.7-.8-1.200-1.500-1.200z" fill="currentColor"/></svg>'

FONES = [("190", "Polícia Militar", "#2a6df0"), ("192", "SAMU (ambulância)", "#e8232e"), ("193", "Bombeiros", "#c8430d"),
         ("153", "Guarda Civil Metropolitana", "#6a2bb3"), ("180", "Central de Atendimento à Mulher", "#c2185b")]


def limpa(t):
    import re
    return re.sub(r'(\.\d)00(?!\d)', r'\1', t)


def quadro_sos():
    fones = "".join(
        f'      <li><a class="fone" href="tel:{num}" style="--c:{cor}" aria-label="Ligar para {num}, {nome}"><b>{num}</b><span>{nome}</span><i>{TEL}Ligar</i></a></li>\n'
        for num, nome, cor in FONES)
    return limpa(f'''  <article class="quadro sos" id="emergencia">
    {cena_sos()}
    <div class="txt"><h3>Em caso de emergência</h3><p>Procure a viatura de polícia mais próxima ao longo do trajeto ou ligue. A ligação é gratuita.</p>
    <ul class="fones">
{fones}    </ul></div>
  </article>

''')


def secao_sos():
    return ('<section class="guia sos-sec" id="sos" aria-label="Em caso de emergência">\n  <div class="quadros">\n\n'
            + quadro_sos() + '  </div>\n</section>\n')


def secao(sos_dentro=True):
    sos = quadro_sos()
    li = lambda ic, t: f"      <li>{ic}{t}</li>\n"
    fones = "".join(
        f'      <li><a class="fone" href="tel:{num}" style="--c:{cor}" aria-label="Ligar para {num}, {nome}"><b>{num}</b><span>{nome}</span><i>{TEL}Ligar</i></a></li>\n'
        for num, nome, cor in FONES)
    return limpa(f'''<section class="guia" id="guia" aria-labelledby="guia-t">
  <h2 class="tit" id="guia-t">Como vai ser o bloco de rua</h2>
  <div class="quadros">

  <article class="quadro">
    {cena_atro()}
    <div class="txt"><h3>Onde ficar</h3><p>A concentração é às 13h na Rua Rui Barbosa, 201, na Bela Vista (Bixiga), onde fica o The Atro. O desfile sai dali às 14h.</p></div>
  </article>

  <article class="quadro">
    {cena_trio()}
    <div class="txt"><h3>No trio</h3><p>Os DJs da festa, performances e covers dos hits dos anos 2000 e concurso de fantasias.</p></div>
  </article>

  <article class="quadro">
    <ul class="grade">
{li(ic_torcida(), "Líder de torcida")}{li(ic_basquete(), "Time de basquete do colégio")}{li(ic_popstar(), "Popstar dos anos 2000")}{li(ic_banda(), "Banda de garagem")}    </ul>
    <div class="txt"><h3>Ideias de fantasia</h3><p>Clima de anos 2000: glitter, cor e a roupa que você usaria no show da escola. Tem concurso de fantasias no trio.</p></div>
  </article>

  <article class="quadro">
    <ul class="grade">
{li(ic_agua(), "Água")}{li(ic_protetor(), "Protetor solar")}{li(ic_documento(), "Documento com foto")}{li(ic_encontro(), "Ponto de encontro combinado")}    </ul>
    <div class="txt"><h3>Dicas de folião</h3><p>Leve água, passe protetor solar, ande com documento e combine um ponto de encontro com a sua turma antes de sair.</p></div>
  </article>

{avisos()}{sos if sos_dentro else ''}  </div>
</section>
''')


CSS_NOVO = '''.grade svg{width:84px;height:84px;margin:0 auto 6px}
.fones{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:11px}
.fone{display:flex;align-items:center;gap:10px;min-height:62px;padding:8px 9px 8px 13px;border:3px solid var(--tinta);border-radius:16px;background:var(--c);color:#fff;text-decoration:none;box-shadow:0 4px 0 var(--tinta);transition:transform .12s,box-shadow .12s}
.fone:active{transform:translateY(3px);box-shadow:0 1px 0 var(--tinta)}
.fone b{flex:none;min-width:58px;font:400 29px/1 var(--f-tit);letter-spacing:.02em;text-shadow:0 2px 0 rgba(0,0,0,.3)}
.fone span{flex:1;font:900 16px/1.15 var(--f)}
.fone i{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 13px 0 10px;border:3px solid var(--tinta);border-radius:999px;background:var(--papel);color:var(--tinta);font:900 15px/1 var(--f);font-style:normal}
.fone i svg{width:17px;height:17px}
'''
CSS_LARGO = '''  .guia .quadro.sos{grid-column:1/-1}
  .guia .fones{grid-template-columns:1fr 1fr}
'''


def aplica(caminho):
    import re
    h = open(caminho, encoding="utf-8").read()
    h = re.sub(r'<section class="guia sos-sec".*?</section>\n\n?', "", h, flags=re.S)
    tem_agenda = '<section class="agenda"' in h
    a = h.index('<section class="guia" id="guia"'); b = h.index('</section>', a) + len('</section>\n')
    h = h[:a] + secao(sos_dentro=not tem_agenda) + h[b:]
    if tem_agenda:
        # ordem pedida pelo Caio: avisos, Agenda de Carnaval e, por ultimo, a emergencia
        a = h.index('<section class="agenda"'); b = h.index('</section>', a) + len('</section>\n')
        agenda = h[a:b]
        resto = h[b:].lstrip("\n")
        h = h[:a] + resto
        g = h.index('<section class="guia" id="guia"'); f = h.index('</section>', g) + len('</section>\n')
        h = h[:f] + "\n" + agenda + "\n" + secao_sos() + h[f:]
    css = "/* quadros:ini */\n" + CSS_NOVO + CSS_AVISOS + "/* quadros:fim */\n"
    largo = "  /* quadros-largo:ini */\n" + CSS_LARGO + CSS_AVISOS_LARGO + "  /* quadros-largo:fim */\n"
    if "/* quadros:ini */" in h:
        h = re.sub(r"/\* quadros:ini \*/.*?/\* quadros:fim \*/\n", lambda m: css, h, flags=re.S)
        h = re.sub(r"  /\* quadros-largo:ini \*/.*?/\* quadros-largo:fim \*/\n", lambda m: largo, h, flags=re.S)
    else:
        velho = ".grade svg{width:72px;height:72px;margin:0 auto 8px}\n"
        marca = "  .guia .quadro{margin:0}\n"
        assert velho in h and marca in h
        h = h.replace(velho, css).replace(marca, marca + largo)
    open(caminho, "w", encoding="utf-8").write(h)


if __name__ == "__main__":
    for c in sys.argv[1:]:
        aplica(c)
        print("ok", c)
