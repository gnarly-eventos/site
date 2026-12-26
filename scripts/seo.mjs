// Dados para o Google, montados a cada rodada do robô (passo "Montar o site", depois da cópia para _site):
//  1. Em cada página de festa, os eventos à venda no formato schema.org/Event (data, local, link do Sympla).
//     Na página inicial vão todos os eventos e os dados da Gnarly.
//  2. O sitemap.xml com as páginas do site.
//  3. Em cada página, a tag canonical (o endereço oficial dela), para o Google não tratar
//     variações do mesmo endereço (com ?utm, sem a barra, http, www) como cópia.
//  4. O llms.txt (resumo do site em texto, para os assistentes de IA): o que é cada festa, o que toca,
//     as próximas datas com link, cidades com grupo, dúvidas e contato.
//  5. Em cada página, a descrição (meta description) e um resumo em texto dentro de <noscript>, porque as
//     páginas montam as datas por script e muito robô (os de IA, principalmente) não roda script.
// Os textos das festas ficam em scripts/festas.json: mudou lá, muda em tudo na rodada seguinte.
// Lê os eventos.json que o scripts/sympla.mjs acabou de gravar, então evento novo no Sympla entra sozinho.
// Uso: node scripts/seo.mjs _site
import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const SITE = "https://gnarlyeventos.com.br/";
const DESTINO = process.argv[2] || "_site";
const agora = Date.now();

const lerJson = async caminho => JSON.parse(await readFile(caminho, "utf8").catch(() => "{}"));
const numeroSympla = id => (/^s/.test(id) ? parseInt(id.slice(1), 16) : id);
const linkSympla = e => e.link || `https://www.sympla.com.br/evento__${numeroSympla(String(e.id))}`;

// Textos das festas (scripts/festas.json, ao lado deste arquivo).
const TEXTOS = JSON.parse(await readFile(new URL("./festas.json", import.meta.url), "utf8"));
const GNARLY = TEXTOS.gnarly;

// Qual festa é cada evento (a pasta antr2k guarda A Night To Remember e Nostalgias juntas).
const FESTAS = Object.fromEntries(TEXTOS.festas.map(f => [f.chave, { ...f, filtro: new RegExp(f.filtro, "i") }]));

const ORG = {
  "@type": "Organization",
  "@id": SITE + "#gnarly",
  name: GNARLY.nome,
  url: SITE,
  logo: SITE + "icone-gnarly.png",
  slogan: GNARLY.frase,
  description: `${GNARLY.resumo} Festas: ${TEXTOS.festas.map(f => f.nome).join(", ")}.`,
  sameAs: [GNARLY.instagram, ...TEXTOS.festas.map(f => f.instagram).filter(Boolean)]
};

// Endereço escrito no nome do evento, quando o Sympla não manda (ex.: "... - The Atro: Rua Rui Barbosa, 201").
const RUA = /^(r\.|rua|av\.?|avenida|al\.|alameda|rod\.?|rodovia|estr\.?|estrada|pça\.?|praça|tv\.?|travessa|largo)\s/i;
function enderecoDoNome(nome) {
  for (const parte of nome.split(/\s+-\s+/).slice(1)) {
    const p = parte.includes(":") ? parte.split(":").pop().trim() : parte.trim();
    if (RUA.test(p) && /\d/.test(p)) return p.replace(/\s*\(.*?\)\s*$/, "");
  }
  return "";
}
// Nome sem o endereço do fim (o endereço já vai no campo próprio).
function nomeLimpo(nome) {
  return nome.split(/\s+-\s+/)
    .filter(parte => !(RUA.test(parte.includes(":") ? parte.split(":").pop().trim() : parte.trim()) && /\d/.test(parte)))
    .join(" - ").replace(/\s*:\s*$/, "").trim();
}

function evento(e, ajuste, festa) {
  const rua = e.endereco || enderecoDoNome(e.nome);
  const titulo = ajuste.titulo ? `${nomeLimpo(e.nome)} · ${ajuste.titulo}` : nomeLimpo(e.nome);
  const esgotado = ajuste.selo === "esgotado";
  const ev = {
    "@type": "Event",
    name: titulo,
    startDate: e.inicio,
    endDate: e.fim || e.inicio,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.local || e.cidade,
      address: {
        "@type": "PostalAddress",
        ...(rua ? { streetAddress: [rua, e.bairro].filter(Boolean).join(", ") } : {}),
        addressLocality: e.cidade,
        ...(e.uf ? { addressRegion: e.uf } : {}),
        addressCountry: "BR"
      }
    },
    description: `${festa.nome} em ${e.cidade}. ${festa.resumo ? festa.resumo + " " : ""}Festa para maiores de 18 anos. Ingressos no Sympla.`,
    organizer: { "@id": SITE + "#gnarly" },
    offers: {
      "@type": "Offer",
      url: linkSympla(e),
      priceCurrency: "BRL",
      availability: esgotado ? "https://schema.org/SoldOut" : "https://schema.org/InStock"
    },
    url: SITE + festa.pagina,
    typicalAgeRange: "18-"
  };
  if (e.imagem) ev.image = [e.imagem];
  return ev;
}

// Eventos de uma pasta, já com o ajuste (selo, título) e só os que ainda não terminaram.
async function eventosDaPasta(pasta) {
  const dados = await lerJson(`${DESTINO}/${pasta}/eventos.json`);
  const ajustes = (await lerJson(`${DESTINO}/${pasta}/ajustes.json`)).eventos || {};
  return (dados.eventos || [])
    .filter(e => e.inicio && new Date(e.fim || e.inicio).getTime() > agora)
    .map(e => ({ e, ajuste: ajustes[e.id] || {} }));
}

function festaDe(e) {
  for (const f of Object.values(FESTAS)) if (f.filtro.test(e.nome)) return f;
  return { nome: "Gnarly Eventos", pagina: "" };
}

function bloco(dados) {
  // "<" escapado para nenhum texto de evento fechar o <script> antes da hora
  return `<script type="application/ld+json" data-seo>${JSON.stringify(dados).replace(/</g, "\\u003c")}</script>\n`;
}

async function colocar(pagina, dados) {
  const arquivo = `${DESTINO}/${pagina}`;
  let html;
  try { html = await readFile(arquivo, "utf8"); } catch { console.log(`::warning::SEO: ${pagina} não encontrada.`); return; }
  html = html.replace(/<script type="application\/ld\+json" data-seo>[\s\S]*?<\/script>\n?/g, "");
  await writeFile(arquivo, html.replace("</head>", bloco(dados) + "</head>"));
}

const todos = [];
const porPasta = {};
for (const pasta of ["antr2k", "michael", "lovatic", "harry"]) {
  porPasta[pasta] = await eventosDaPasta(pasta);
  todos.push(...porPasta[pasta]);
}
todos.sort((a, b) => new Date(a.e.inicio) - new Date(b.e.inicio));
const lista = itens => itens.map(({ e, ajuste }) => evento(e, ajuste, festaDe(e)));
// Perguntas frequentes (as mesmas da seção Dúvidas das festas, em duvidas/perguntas.json)
const perguntas = ((await lerJson(`${DESTINO}/duvidas/perguntas.json`)).perguntas || []);
// "mais": perguntas que só aparecem na página /duvidas/ (as festas mostram as outras)
const faq = lista => ({
  "@type": "FAQPage",
  mainEntity: lista.map(q => ({ "@type": "Question", name: q.p, acceptedAnswer: { "@type": "Answer", text: q.r } }))
});
const dasFestas = perguntas.filter(q => !q.mais);
const FAQ = dasFestas.length ? faq(dasFestas) : null;
const grafo = (itens, comFaq) => ({ "@context": "https://schema.org", "@graph": [ORG, ...lista(itens), ...(comFaq && FAQ ? [FAQ] : [])] });

await colocar("index.html", grafo(todos));
await colocar("antr2k/index.html", grafo(porPasta.antr2k, true));
await colocar("antr/index.html", grafo(porPasta.antr2k.filter(({ e }) => FESTAS.antr.filtro.test(e.nome)), true));
for (const pasta of ["michael", "lovatic", "harry"]) await colocar(`${pasta}/index.html`, grafo(porPasta[pasta], true));
if (perguntas.length) await colocar("duvidas/index.html", { "@context": "https://schema.org", "@graph": [ORG, faq(perguntas.map(q => ({ ...q, r: q.r_geral || q.r })))] });
console.log(`SEO: ${todos.length} eventos nos dados do Google.`);

// sitemap.xml: só as páginas que existem por conta própria (a /2000/ apenas redireciona).
const PAGINAS = ["", "antr/", "antr2k/", "michael/", "lovatic/", "harry/", "aniversario/", "grupos/", "fotos/", "duvidas/", "noticias/", "bloco/", "bloco/desfile/"];
// cada notícia tem página própria (scripts/noticias-paginas.mjs grava o endereço no campo "slug")
const comPagina = JSON.parse(await readFile(`${DESTINO}/noticias/enderecos.json`, "utf8").catch(() => "[]"));
for (const n of comPagina) if (n.slug) PAGINAS.push(`noticias/${n.slug}/`);
const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  PAGINAS.map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${hoje}</lastmod></url>`).join("\n") + `\n</urlset>\n`;
await writeFile(`${DESTINO}/sitemap.xml`, xml);
console.log(`SEO: sitemap.xml com ${PAGINAS.length} páginas.`);

// canonical: o endereço oficial de cada página. A /2000/ aponta para a /antr2k/, que é a página de verdade.
const CANONICAS = [...PAGINAS.map(p => [p, p]), ["2000/", "antr2k/"], ["carnaval/", "bloco/"]];
let canonicas = 0;
for (const [pagina, oficial] of CANONICAS) {
  const arquivo = `${DESTINO}/${pagina}index.html`;
  let html;
  try { html = await readFile(arquivo, "utf8"); } catch { console.log(`::warning::SEO: ${pagina}index.html não encontrada.`); continue; }
  html = html.replace(/<link rel="canonical"[^>]*>\n?/g, "");
  await writeFile(arquivo, html.replace("</head>", `<link rel="canonical" href="${SITE}${oficial}">\n</head>`));
  canonicas++;
}
console.log(`SEO: canonical em ${canonicas} páginas.`);

// ---------- Texto para quem não roda script: llms.txt, descrição e resumo dentro das páginas ----------

const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const FUSO = "America/Sao_Paulo";
// "sáb., 23/01/2027, 23h"
function quando(iso) {
  const d = new Date(iso);
  const dia = d.toLocaleDateString("pt-BR", { timeZone: FUSO, weekday: "short" }).replace(/\.$/, "");
  const data = d.toLocaleDateString("pt-BR", { timeZone: FUSO });
  const [h, m] = d.toLocaleTimeString("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).split(":");
  return `${dia}., ${data}, ${Number(h)}h${m === "00" ? "" : m}`;
}
// Uma data em uma linha: quando · cidade · casa · edição · situação
function linhaEvento({ e, ajuste }, festa) {
  const cidade = e.cidade + (e.uf ? "/" + e.uf : "");
  const nome = nomeLimpo(e.nome).replace(/^esgotado!?\s*/i, "");
  const esgotado = ajuste.selo === "esgotado" || /^esgotado/i.test(e.nome);
  return {
    texto: [quando(e.inicio), cidade, e.local, nome + (ajuste.titulo ? " · " + ajuste.titulo : "")].filter(Boolean).join(" · "),
    situacao: esgotado ? "INGRESSOS ESGOTADOS" : ajuste.selo === "ultimos" ? "últimos ingressos" : "",
    link: linkSympla(e),
    esgotado
  };
}
const eventosDa = festa => todos.filter(({ e }) => festa.filtro.test(e.nome));

// Cidades com grupo de WhatsApp de cada festa (grupos/grupos.js é a lista única do site).
let GRUPOS = {};
try {
  const caixa = { window: {} };
  vm.runInNewContext(await readFile(`${DESTINO}/grupos/grupos.js`, "utf8"), caixa);
  GRUPOS = caixa.window.GNARLY_GRUPOS || {};
} catch { console.log("::warning::SEO: não li grupos/grupos.js; o llms.txt sai sem as cidades."); }
const cidadesDa = festa => (GRUPOS[festa.grupos] || []).filter(g => !g.geral && !g.especial).map(g => g.c);

// llms.txt
const paginaDa = f => SITE + f.pagina + (f.ancora || "");
const atualizado = new Date().toLocaleString("pt-BR", { timeZone: FUSO, dateStyle: "short", timeStyle: "short" });
let txt = `# ${GNARLY.nome}\n\n> ${GNARLY.resumo} ${GNARLY.frase} Festas: ${TEXTOS.festas.map(f => f.nome).join(", ")}. ` +
  `Todas são para maiores de 18 anos. Os ingressos são vendidos só pelo Sympla, pelos links deste site, ou na portaria.\n\n` +
  `Este arquivo é refeito sozinho a cada 30 minutos com as datas que estão à venda no Sympla. Atualizado em ${atualizado} (horário de Brasília).\n\n` +
  `- Site: ${SITE}\n- Instagram: ${GNARLY.instagram}\n\n## Festas\n`;
for (const f of TEXTOS.festas.map(f => FESTAS[f.chave])) {
  txt += `\n### ${f.nome}\n\n${f.resumo}\n\n`;
  if (f.toca) txt += `- O que toca: ${f.toca}\n`;
  if (f.tem) txt += `- Na festa: ${f.tem}\n`;
  if (f.procuram?.length) txt += `- Também procurada como: ${f.procuram.join(", ")}.\n`;
  txt += `- Página e ingressos: ${paginaDa(f)}\n`;
  if (f.instagram) txt += `- Instagram: ${f.instagram}\n`;
  const cidades = cidadesDa(f);
  if (cidades.length) txt += `- Cidades com grupo de WhatsApp da festa: ${cidades.join(", ")}. Grupos: ${SITE}grupos/\n`;
  const datas = eventosDa(f).map(i => linhaEvento(i, f));
  txt += datas.length
    ? `\nPróximas datas:\n\n` + datas.map(d => `- ${d.texto}${d.situacao ? " (" + d.situacao + ")" : ""}. Ingressos: ${d.link}`).join("\n") + "\n"
    : `\nSem data à venda no momento. As datas novas saem primeiro nos grupos de WhatsApp e no Instagram da festa.\n`;
}
txt += `\n## Todas as próximas datas\n\n` + (todos.length
  ? todos.map(i => { const f = festaDe(i.e); const d = linhaEvento(i, f); return `- ${d.texto}${d.situacao ? " (" + d.situacao + ")" : ""}. Ingressos: ${d.link}`; }).join("\n")
  : "Sem data à venda no momento.") + "\n";
if (perguntas.length) txt += `\n## Dúvidas\n\nPágina: ${SITE}duvidas/\n\n` + perguntas.map(q => `- ${q.p} ${q.r_geral || q.r}`).join("\n") + "\n";
txt += `\n## Mais\n\n` +
  `- [Aniversariante](${SITE}aniversario/): ingresso com desconto para quem faz aniversário no mês da festa.\n` +
  `- [Grupos de WhatsApp](${SITE}grupos/): um grupo por festa e por cidade.\n` +
  `- [Fotos](${SITE}fotos/): álbuns das festas, por cidade e data.\n` +
  `- [Notícias](${SITE}noticias/): novidades da Gnarly Eventos.\n` +
  `- [Políticas](${SITE}#politicas): ingressos, imagem, privacidade e cookies.\n` +
  `- Atendimento: WhatsApp (11) 95729-3333 ou atendimento@gnarlyeventos.com.br.\n`;
await writeFile(`${DESTINO}/llms.txt`, txt);
console.log(`SEO: llms.txt com ${TEXTOS.festas.length} festas e ${todos.length} datas.`);

// Descrição (meta description) e resumo em texto dentro de cada página.
const ESTILO = "max-width:640px;margin:24px auto;padding:20px;background:#fff;color:#111;font:16px/1.5 system-ui,sans-serif;border-radius:12px";
function listaDatas(itens) {
  if (!itens.length) return `<p>Sem data à venda no momento.</p>`;
  return `<ul>` + itens.map(i => { const d = linhaEvento(i, festaDe(i.e));
    return `<li>${esc(d.texto)}${d.situacao ? " (" + esc(d.situacao) + ")" : ""}. <a href="${esc(d.link)}">Ingressos no Sympla</a></li>`; }).join("") + `</ul>`;
}
function resumoFesta(f, titulo) {
  return `<${titulo}>${esc(f.nome)}</${titulo}><p>${esc(f.resumo)}</p>` +
    (f.toca ? `<p><b>O que toca:</b> ${esc(f.toca)}</p>` : "") +
    (f.tem ? `<p><b>Na festa:</b> ${esc(f.tem)}</p>` : "") +
    `<p><b>Próximas datas:</b></p>` + listaDatas(eventosDa(f));
}
const RODAPE = `<p>Para maiores de 18 anos, com documento original com foto. Ingressos só pelo Sympla ou na portaria.</p>` +
  `<p><a href="${SITE}aniversario/">Aniversariante</a> · <a href="${SITE}grupos/">Grupos de WhatsApp</a> · <a href="${SITE}fotos/">Fotos</a> · ` +
  `<a href="https://wa.me/5511957293333">WhatsApp (11) 95729-3333</a> · <a href="mailto:atendimento@gnarlyeventos.com.br">atendimento@gnarlyeventos.com.br</a></p>`;
const RESUMOS = {
  "": { descricao: GNARLY.descricao, html: `<h1>${esc(GNARLY.nome)}</h1><p>${esc(GNARLY.resumo)} ${esc(GNARLY.frase)}</p>` +
    TEXTOS.festas.map(f => `<h2><a href="${paginaDa(f)}">${esc(f.nome)}</a></h2><p>${esc(f.resumo)}</p>`).join("") +
    `<h2>Próximas festas</h2>` + listaDatas(todos) },
  "antr2k/": { descricao: TEXTOS.paginas?.["antr2k/"], html: resumoFesta(FESTAS.antr, "h1") + resumoFesta(FESTAS["2000"], "h1") },
  "2000/": { descricao: TEXTOS.paginas?.["2000/"] }
};
for (const f of Object.values(FESTAS)) if (!RESUMOS[f.pagina]) RESUMOS[f.pagina] = { descricao: f.descricao, html: resumoFesta(f, "h1") };

let resumos = 0;
for (const [pagina, r] of Object.entries(RESUMOS)) {
  const arquivo = `${DESTINO}/${pagina}index.html`;
  let html;
  try { html = await readFile(arquivo, "utf8"); } catch { console.log(`::warning::SEO: ${pagina}index.html não encontrada.`); continue; }
  if (r.descricao) html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(r.descricao)}">`);
  html = html.replace(/<noscript data-seo>[\s\S]*?<\/noscript>\n?/g, "");
  if (r.html) html = html.replace("</body>", `<noscript data-seo><div style="${ESTILO}">${r.html}${RODAPE}</div></noscript>\n</body>`);
  await writeFile(arquivo, html);
  resumos++;
}
console.log(`SEO: descrição e resumo em texto em ${resumos} páginas.`);
