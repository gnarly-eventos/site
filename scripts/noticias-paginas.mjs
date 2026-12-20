// Páginas das notícias: a partir de noticias/noticias.json (gravado pelo scripts/instagram.mjs) monta
//   noticias/index.html            a capa das notícias (manchete, faixa de últimas e a lista)
//   noticias/<endereço>/index.html uma página por notícia, com o texto inteiro, a imagem e link próprio
// e grava o campo "slug" (o endereço) em cada notícia do noticias.json, para a página inicial montar o link.
// Página pronta em HTML porque WhatsApp, Instagram e Google não rodam script: é do HTML que eles tiram título e imagem do link.
// Uso: node scripts/noticias-paginas.mjs [pasta]   (pasta = onde está a pasta noticias/; no robô é _site, sem nada é o repositório)
// Endereço de uma notícia: sai do título. Para fixar ou trocar: noticias/ajustes.json -> {"posts": {"<código>": {"slug": "meu-endereco"}}}
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";

const DESTINO = path.resolve(process.argv[2] || new URL("../", import.meta.url).pathname);
const PASTA = path.join(DESTINO, "noticias");
const SITE = "https://gnarlyeventos.com.br/";
const MARCA = "<!-- montada pelo robô scripts/noticias-paginas.mjs: não editar à mão -->";
const lerJson = async f => JSON.parse(await readFile(f, "utf8").catch(() => "{}"));

const dados = await lerJson(path.join(PASTA, "noticias.json"));
const ajustes = (await lerJson(path.join(PASTA, "ajustes.json"))).posts || {};
const instagram = u => { const m = /^https:\/\/(?:www\.)?instagram\.com\/(p|reel|tv)\/([\w-]+)/.exec(String(u || "")); return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : ""; };
const noticias = (dados.noticias || []).filter(n => instagram(n.link));
if (!noticias.length) { console.log("::warning::Páginas das notícias: sem notícia no noticias.json; nada foi montado."); process.exit(0); }

// ---------- texto ----------
const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const limpo = t => String(t || "").replace(/\r/g, "").trim();
const resumo = (t, max) => { const s = limpo(t).replace(/\s+/g, " "); if (s.length <= max) return s; const c = s.slice(0, max); return c.slice(0, Math.max(c.lastIndexOf(" "), max - 30)).replace(/[\s,;:.!?…-]+$/, "") + "…"; };
// "CHAPÉU: frase": o chapéu é o começo todo em maiúsculas, como na arte do post
function partes(n) {
  const t = limpo(n.titulo);
  const m = /^([^:\p{Ll}]{2,44}):\s+(.{8,})$/su.exec(t);
  if (m && /\p{Lu}{2}/u.test(m[1])) return { chapeu: m[1].trim(), manchete: m[2].trim() };
  return { chapeu: "", manchete: t || resumo(n.texto, 90) || "Notícia da Gnarly" };
}
const fmt = (o, iso) => { const d = new Date(iso); return isNaN(d) ? "" : new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", ...o }).format(d); };
const dataCurta = iso => fmt({ day: "2-digit", month: "short", year: "numeric" }, iso).replace(/\./g, "").replace(/ de /g, " ");
const dataLonga = iso => fmt({ day: "numeric", month: "long", year: "numeric" }, iso);
function slugDe(t) {
  let s = String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (s.length > 64) { s = s.slice(0, 64); const i = s.lastIndexOf("-"); if (i > 36) s = s.slice(0, i); }
  // não termina em palavrinha solta ("...-em", "...-com")
  return s.replace(/(-(a|o|e|as|os|de|da|do|das|dos|em|no|na|nos|nas|com|por|para|como|que|um|uma|ao|aos|seu|sua|se))+$/, "").replace(/-+$/, "");
}
// legenda do post -> parágrafos; endereços e @perfis viram link; a linha só de hashtags fica menor
function corpo(texto) {
  const liga = t => esc(t)
    .replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, (_, a, u) => `${a}<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, "")}</a>`)
    .replace(/(^|[^\w@/.])@([A-Za-z0-9_](?:[A-Za-z0-9_.]{0,28}[A-Za-z0-9_])?)/g, (_, a, u) => `${a}<a href="https://www.instagram.com/${u}/" target="_blank" rel="noopener">@${u}</a>`);
  return limpo(texto).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
    .map(p => `<p${/^(#[\p{L}\p{N}_]+\s*)+$/u.test(p) ? ' class="tags"' : ""}>${liga(p).replace(/\n/g, "<br>")}</p>`).join("\n      ");
}

// ---------- endereços ----------
const RESERVADOS = new Set(["img", "vid", "p", "index"]);
const usados = new Set();
for (const n of noticias) {
  const aj = ajustes[n.cod] || ajustes[n.id] || {};
  const p = partes(n);
  let s = slugDe(aj.slug) || slugDe(n.titulo ? (p.chapeu ? p.chapeu + " " : "") + p.manchete : "") || ("noticia-" + slugDe(n.cod || n.id));
  if (RESERVADOS.has(s)) s += "-noticia";
  for (let i = 2, base = s; usados.has(s); i++) s = `${base}-${i}`;
  usados.add(s); n.slug = s; n._p = p; n._ig = instagram(n.link);
}

// ---------- pedaços iguais nas duas páginas ----------
const CSP = `default-src 'self' https://gnarlyeventos.com.br; script-src 'self' 'unsafe-inline' https://gnarlyeventos.com.br https://*.googletagmanager.com; style-src 'self' 'unsafe-inline' https://gnarlyeventos.com.br https://fonts.googleapis.com; font-src 'self' data: https://gnarlyeventos.com.br https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' blob: data: https://gnarlyeventos.com.br; connect-src 'self' https://gnarlyeventos.com.br https://*.fbcdn.net https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://*.google.com https://*.google.com.br; frame-src https://*.googletagmanager.com; object-src 'none'; base-uri 'self'; form-action 'self'`;
const ANALYTICS = `<!-- Google Analytics (G-437SS7TQKQ): só é carregado depois do "Aceitar" no aviso de cookies -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-437SS7TQKQ');
  var gnarlyCk = (function(){
    var N = "gnarly_cookies", ligado = false;
    var dom = /(^|\\.)gnarlyeventos\\.com\\.br$/.test(location.hostname) ? ";domain=.gnarlyeventos.com.br" : "";
    function ler(){ var m = document.cookie.match(/(?:^|; )gnarly_cookies=(sim|nao)/); return m ? m[1] : null; }
    function gravar(v){ document.cookie = N + "=" + v + ";path=/;max-age=15552000;SameSite=Lax" + (location.protocol === "https:" ? ";Secure" : "") + dom; }
    function ligar(){ if (ligado) return; ligado = true; var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=GTM-W2X5PHGB"; document.head.appendChild(s); }
    function limpar(){ document.cookie.split("; ").forEach(function(c){ var n = c.split("=")[0]; if (/^_g(a|id|at|cl)/.test(n)) ["", dom, ";domain=" + location.hostname].forEach(function(d){ document.cookie = n + "=;path=/;max-age=0" + d; }); }); }
    if (ler() === "sim") ligar();
    return { ler: ler,
      aceitar: function(){ gravar("sim"); ligar(); },
      recusar: function(){ gravar("nao"); limpar(); if (ligado) location.reload(); } };
  })();
</script>`;
const cabeca = ({ titulo, descricao, url, imagem, w, h, tipo, extra = "" }) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
${MARCA}
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="theme-color" content="#000CFF">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${tipo}">
<meta property="og:site_name" content="Gnarly Eventos">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo.replace(/ · Gnarly Eventos$/, ""))}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:image" content="${imagem}">${w && h ? `\n<meta property="og:image:width" content="${w}">\n<meta property="og:image:height" content="${h}">` : ""}
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="apple-touch-icon" href="/icone-gnarly.png">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="/icone-aba.svg">
<link rel="icon" type="image/png" sizes="192x192" href="/icone-aba-192.png">
${ANALYTICS}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,90,900;1,125,900&family=Inter:opsz,wght@14..32,500;14..32,600;14..32,900&display=swap">
<link rel="stylesheet" href="/noticias/jornal.css?v=1">
${extra}</head>`;
const topo = (naNoticia) => `<header class="topo">
  <div class="topo-in">
    <a class="topo-logo" href="/" aria-label="Gnarly Eventos: página inicial"><img src="/gnarly.svg" alt="Gnarly Eventos" width="2608" height="1352"></a>
    <a class="topo-nome" href="/noticias/">Notícias</a>
    <span class="topo-esp"></span>
    <button class="topo-menu" type="button" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu</button>
    <nav class="menu" id="menu" aria-label="Site da Gnarly" hidden>
      <ul>
        <li class="ini"><a href="/">Site da Gnarly</a></li>
        <li><a href="/#agenda">Próximas festas</a></li>
        <li><a href="/noticias/">Todas as notícias</a></li>
        <li><a href="/fotos/">Fotos</a></li>
        <li><a href="/aniversario/">Aniversário</a></li>
        <li><a href="/grupos/">Grupos</a></li>
        <li><a href="https://wa.me/5511957293333" target="_blank" rel="noopener">Atendimento</a></li>
      </ul>
    </nav>
  </div>${naNoticia ? '\n  <i class="progresso" aria-hidden="true"></i>' : ""}
</header>`;
const RODAPE = `<footer>
  <div class="rodape-miolo">
    <strong>PARA MAIORES DE 18 ANOS</strong>
    <span>Obrigatório apresentação de documento original com foto</span>
    <span>Atendimento no WhatsApp <a href="https://wa.me/5511957293333">(11) 95729-3333</a></span>
  </div>
</footer>
<p class="legal legal-fim">Gnarly Eventos Ltda · CNPJ 34.765.492/0001-28<br>R. Serra de Botucatu, 878, sala 1503 · Vila Gomes Cardim<br>São Paulo/SP · CEP 03317-000<br><a href="mailto:atendimento@gnarlyeventos.com.br">atendimento@gnarlyeventos.com.br</a> · <a href="https://gnarlyeventos.com.br/#politicas">Políticas</a> · <a href="#" data-cookies>Cookies</a></p>
<script src="/noticias/jornal.js?v=1"></script>
</body>
</html>
`;
const etiqueta = n => { const it = n.itens || []; const vid = n.video || it.some(i => i.video); return it.length > 1 ? (vid ? "Vídeos" : "Mais fotos") : vid ? "Vídeo" : ""; };
const item = (n, lugar) => `<li class="item"><a href="/noticias/${n.slug}/" data-nota="${esc(n.cod)}" data-lugar="${lugar}">
        <span class="item-img">${n.img ? `<img src="/${esc(n.img)}" alt="" loading="lazy" decoding="async"${n.w && n.h ? ` width="${n.w}" height="${n.h}"` : ""}>` : ""}${etiqueta(n) ? `<i>${etiqueta(n)}</i>` : ""}</span>
        <span class="item-txt">${n._p.chapeu ? `<span class="chapeu">${esc(n._p.chapeu)}</span>` : ""}<h3>${esc(n._p.manchete)}</h3><span class="quando">${esc(dataCurta(n.data))}</span></span>
      </a></li>`;

// ---------- capa das notícias ----------
function capa() {
  const [m, ...resto] = noticias;
  const url = SITE + "noticias/";
  return cabeca({ titulo: "Notícias · Gnarly Eventos", descricao: "Notícias da Gnarly Eventos: festas, datas novas e cultura pop.", url, imagem: SITE + "og-gnarly-3.jpg", tipo: "website" }) + `
<body>
${topo(false)}
<main>
  <div class="cabeca">
    <h1>Notícias</h1>
    <p class="cabeca-linha" style="margin:0"><span id="hoje"></span><i aria-hidden="true"></i><span>Festas de fãs para fãs</span></p>
  </div>

  <div class="faixa" aria-label="Últimas notícias">
    <b>Últimas</b>
    <div class="faixa-trilho"><div class="faixa-fita">
      ${[0, 1].map(k => noticias.slice(0, 8).map(n => `<a href="/noticias/${n.slug}/" data-nota="${esc(n.cod)}" data-lugar="faixa"${k ? ' aria-hidden="true" tabindex="-1"' : ""}>${esc(resumo(n._p.manchete, 90))}</a>`).join("")).join("\n      ")}
    </div></div>
  </div>

  <article class="folha manchete">
    <a class="manchete-img" href="/noticias/${m.slug}/" data-nota="${esc(m.cod)}" data-lugar="manchete" aria-hidden="true" tabindex="-1">${m.img ? `<img src="/${esc(m.img)}" alt=""${m.w && m.h ? ` width="${m.w}" height="${m.h}"` : ""} fetchpriority="high">` : ""}<span class="selo-novo">Mais nova</span></a>
    <div class="manchete-txt">
      ${m._p.chapeu ? `<span class="chapeu">${esc(m._p.chapeu)}</span>` : ""}
      <h2><a href="/noticias/${m.slug}/" data-nota="${esc(m.cod)}" data-lugar="manchete">${esc(m._p.manchete)}</a></h2>
      <span class="quando">${esc(dataCurta(m.data))}</span>
      <p>${esc(resumo(m.texto, 260))}</p>
      <a class="botao" href="/noticias/${m.slug}/" data-nota="${esc(m.cod)}" data-lugar="manchete">Ler a notícia ›</a>
    </div>
  </article>
${resto.length ? `
  <h2 class="tit">Mais notícias</h2>
  <ul class="lista" id="lista">
      ${resto.map(n => item(n, "lista")).join("\n      ")}
  </ul>
  <p class="mais-linha" hidden><button class="botao" id="mais" type="button">Mostrar mais</button></p>` : ""}
</main>
${RODAPE}`;
}

// ---------- página de uma notícia ----------
function midia(n) {
  const itens = n.itens && n.itens.length ? n.itens : (n.img ? [n] : []);
  if (!itens.length) return "";
  const um = (it, i) => it.video
    ? `<video src="/${esc(it.video)}" poster="/${esc(it.img)}" controls playsinline preload="none"${it.w && it.h ? ` width="${it.w}" height="${it.h}"` : ""}></video>`
    : `<img src="/${esc(it.img)}" alt="${i ? "" : esc(n._p.manchete)}"${it.w && it.h ? ` width="${it.w}" height="${it.h}"` : ""}${i ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;
  if (itens.length === 1) return `<figure class="midia">${um(itens[0], 0)}</figure>`;
  const seta = d => `<button class="midia-seta ${d < 0 ? "esq" : "dir"}" type="button" aria-label="${d < 0 ? "Anterior" : "Próxima"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg></button>`;
  return `<figure class="midia">
      <div class="midia-trilho">${itens.map((it, i) => `<div class="midia-slide">${um(it, i)}</div>`).join("")}</div>
      <b class="midia-cont">1/${itens.length}</b>${seta(-1)}${seta(1)}
    </figure>`;
}
function pagina(n) {
  const url = `${SITE}noticias/${n.slug}/`, p = n._p;
  const titulo = (p.chapeu ? p.chapeu + ": " : "") + p.manchete;
  const descricao = resumo(n.texto, 170) || titulo;
  const outras = noticias.filter(o => o !== n).slice(0, 4);
  const ld = {
    "@context": "https://schema.org", "@type": "NewsArticle", headline: resumo(titulo, 110), datePublished: n.data, dateModified: n.data,
    mainEntityOfPage: url, ...(n.img ? { image: [SITE + n.img] } : {}),
    author: { "@type": "Organization", name: "Gnarly Eventos", url: SITE },
    publisher: { "@type": "Organization", name: "Gnarly Eventos", logo: { "@type": "ImageObject", url: SITE + "icone-gnarly.png" } },
  };
  return cabeca({
    titulo: resumo(titulo, 120) + " · Gnarly Eventos", descricao, url, tipo: "article",
    imagem: n.img ? SITE + n.img : SITE + "og-gnarly-3.jpg", w: n.img && n.w, h: n.img && n.h,
    extra: `<meta property="article:published_time" content="${esc(n.data)}">\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n`,
  }) + `
<body data-post="${esc(n.cod)}">
${topo(true)}
<main>
  <a class="volta" href="/noticias/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Todas as notícias</a>
  <article class="folha materia">
    <div class="materia-topo">
      ${p.chapeu ? `<span class="chapeu">${esc(p.chapeu)}</span>` : ""}
      <h1>${esc(p.manchete)}</h1>
      <p class="materia-meta" style="margin:0"><span><time datetime="${esc(n.data)}">${esc(dataLonga(n.data))}</time></span><span aria-hidden="true">·</span><span><b>Gnarly Eventos</b></span></p>
    </div>
    ${midia(n)}
    <div class="texto${/^\p{L}/u.test(limpo(n.texto)) ? " capitular" : ""}">
      ${corpo(n.texto)}
    </div>
    <div class="materia-fim">
      <a class="botao" href="/#agenda">Próximas festas ›</a>
      <a class="botao claro" href="${n._ig}" target="_blank" rel="noopener" data-nota="${esc(n.cod)}" data-lugar="instagram">Ver o post no Instagram ›</a>
    </div>
  </article>
${outras.length ? `
  <h2 class="tit">Leia também</h2>
  <ul class="lista quatro">
      ${outras.map(o => item(o, "leia_tambem")).join("\n      ")}
  </ul>
  <p class="mais-linha"><a class="botao" href="/noticias/">Todas as notícias ›</a></p>` : ""}
</main>
<div class="comp">
  <div class="comp-ops" hidden><a data-zap href="https://wa.me/" target="_blank" rel="noopener">Enviar no WhatsApp</a><button type="button" data-copiar>Copiar o link</button></div>
  <button class="comp-btn" type="button" aria-label="Compartilhar esta notícia" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100"/><circle cx="6" cy="12" r="2.900"/><circle cx="18" cy="5.500" r="2.900"/><circle cx="18" cy="18.500" r="2.900"/></svg></button>
</div>
${RODAPE}`;
}

// ---------- grava ----------
// tira as páginas de notícias que saíram da lista (só as que este robô montou)
for (const d of await readdir(PASTA, { withFileTypes: true })) {
  if (!d.isDirectory() || RESERVADOS.has(d.name) || usados.has(d.name)) continue;
  const f = path.join(PASTA, d.name, "index.html");
  if ((await readFile(f, "utf8").catch(() => "")).includes(MARCA)) await rm(path.join(PASTA, d.name), { recursive: true, force: true });
}
await writeFile(path.join(PASTA, "index.html"), capa());
for (const n of noticias) {
  await mkdir(path.join(PASTA, n.slug), { recursive: true });
  await writeFile(path.join(PASTA, n.slug, "index.html"), pagina(n));
}
const limpas = (dados.noticias || []).map(n => { const { _p, _ig, ...r } = n; return r; });
await writeFile(path.join(PASTA, "noticias.json"), JSON.stringify({ ...dados, noticias: limpas }, null, 1) + "\n");
console.log(`Páginas das notícias: capa e ${noticias.length} notícias, cada uma no seu endereço (noticias/<endereço>/).`);
