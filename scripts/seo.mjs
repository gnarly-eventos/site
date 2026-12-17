// Dados para o Google, montados a cada rodada do robô (passo "Montar o site", depois da cópia para _site):
//  1. Em cada página de festa, os eventos à venda no formato schema.org/Event (data, local, link do Sympla).
//     Na página inicial vão todos os eventos e os dados da Gnarly.
//  2. O sitemap.xml com as páginas do site.
//  3. Em cada página, a tag canonical (o endereço oficial dela), para o Google não tratar
//     variações do mesmo endereço (com ?utm, sem a barra, http, www) como cópia.
// Lê os eventos.json que o scripts/sympla.mjs acabou de gravar, então evento novo no Sympla entra sozinho.
// Uso: node scripts/seo.mjs _site
import { readFile, writeFile } from "node:fs/promises";

const SITE = "https://gnarlyeventos.com.br/";
const DESTINO = process.argv[2] || "_site";
const agora = Date.now();

const lerJson = async caminho => JSON.parse(await readFile(caminho, "utf8").catch(() => "{}"));
const numeroSympla = id => (/^s/.test(id) ? parseInt(id.slice(1), 16) : id);
const linkSympla = e => e.link || `https://www.sympla.com.br/evento__${numeroSympla(String(e.id))}`;

const ORG = {
  "@type": "Organization",
  "@id": SITE + "#gnarly",
  name: "Gnarly Eventos",
  url: SITE,
  logo: SITE + "icone-gnarly.png",
  sameAs: ["https://www.instagram.com/gnarly.eventos/"]
};

// Qual festa é cada evento (a pasta antr2k guarda A Night To Remember e Nostalgias juntas).
const FESTAS = {
  antr:    { nome: "A Night To Remember",      pagina: "antr/",    filtro: /night\s*to\s*remem/i },
  "2000":  { nome: "Nostalgias 2000",          pagina: "antr2k/", filtro: /nostalgias/i },
  michael: { nome: "Festa do Michael Jackson", pagina: "michael/", filtro: /michael/i },
  lovatic: { nome: "Lovatic Experience",       pagina: "lovatic/", filtro: /lovatic/i },
  harry:   { nome: "Festa do Harry Styles",    pagina: "harry/",   filtro: /harry/i }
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
    description: `${festa.nome} em ${e.cidade}. Festa para maiores de 18 anos. Ingressos no Sympla.`,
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
const FAQ = perguntas.length ? {
  "@type": "FAQPage",
  mainEntity: perguntas.map(q => ({ "@type": "Question", name: q.p, acceptedAnswer: { "@type": "Answer", text: q.r } }))
} : null;
const grafo = (itens, comFaq) => ({ "@context": "https://schema.org", "@graph": [ORG, ...lista(itens), ...(comFaq && FAQ ? [FAQ] : [])] });

await colocar("index.html", grafo(todos));
await colocar("antr2k/index.html", grafo(porPasta.antr2k, true));
await colocar("antr/index.html", grafo(porPasta.antr2k.filter(({ e }) => FESTAS.antr.filtro.test(e.nome)), true));
for (const pasta of ["michael", "lovatic", "harry"]) await colocar(`${pasta}/index.html`, grafo(porPasta[pasta], true));
console.log(`SEO: ${todos.length} eventos nos dados do Google.`);

// sitemap.xml: só as páginas que existem por conta própria (a /2000/ apenas redireciona).
const PAGINAS = ["", "antr/", "antr2k/", "michael/", "lovatic/", "harry/", "aniversario/", "grupos/", "fotos/", "noticias/"];
const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  PAGINAS.map(p => `  <url><loc>${SITE}${p}</loc><lastmod>${hoje}</lastmod></url>`).join("\n") + `\n</urlset>\n`;
await writeFile(`${DESTINO}/sitemap.xml`, xml);
console.log(`SEO: sitemap.xml com ${PAGINAS.length} páginas.`);

// canonical: o endereço oficial de cada página. A /2000/ aponta para a /antr2k/, que é a página de verdade.
const CANONICAS = [...PAGINAS.map(p => [p, p]), ["2000/", "antr2k/"]];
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
