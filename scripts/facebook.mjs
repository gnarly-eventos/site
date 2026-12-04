// Lê os álbuns de fotos das páginas do Facebook e grava fotos/albuns.json (festa, cidade, data e link de cada álbum)
// e um arquivo por álbum em fotos/a/<id>.json com as fotos (miniatura e tamanho grande), que a página /fotos mostra.
// Os endereços das imagens que o Facebook entrega vencem em poucos dias: por isso o robô refaz tudo a cada rodada.
// Roda no GitHub junto com o robô do Sympla. O token fica no Secret FB_PAGINAS
// (a resposta inteira de me/accounts?fields=name,access_token). Ele nunca aparece no log nem nos arquivos.
// Se uma página falhar, os álbuns dela que já estavam no albuns.json continuam.
// Correções à mão: fotos/ajustes.json  ->  {"albuns": {"<id do álbum>": {"cidade":"Santos", "data":"2026-06-20", "ocultar":true}}}
import { readFile, writeFile, mkdir } from "node:fs/promises";

const aviso = msg => console.log(`::warning::${msg}`);
const ARQ = new URL("../fotos/albuns.json", import.meta.url);
const lerJson = async u => JSON.parse(await readFile(u, "utf8").catch(() => "{}"));

// Páginas: o que não disser a festa no nome vale como a festa da página. Na Que Lugar? só entra o que tiver a festa no nome.
const PADRAO = { "425221790665529": "antr", "467238446471888": "nostalgias" };
const FESTAS = [
  ["antr", /(night|afternoon) t[op] rem/],
  ["nostalgias", /nostalgias|notalgias|reveillon 2000/],
  ["michael", /michael/],
  ["lovatic", /lovatic/],
  ["harry", /harry/],
];
// Cidade: nome ou sigla no nome do álbum. Sem cidade = São Paulo. Cidade nova: acrescentar uma linha.
const CIDADES = [
  ["saopaulo", "São Paulo", /\b(sao paulo|sp|sampa)\b/],
  ["riodejaneiro", "Rio de Janeiro", /\b(rio de janeiro|rj|rio)\b/],
  ["belohorizonte", "Belo Horizonte", /\b(belo horizonte|bh)\b/],
  ["portoalegre", "Porto Alegre", /\b(porto alegre|poa)\b/],
  ["curitiba", "Curitiba", /\b(curitiba|cwb)\b/],
  ["florianopolis", "Florianópolis", /\b(florianopolis|floripa)\b/],
  ["brasilia", "Brasília", /\b(brasilia|bsb)\b/],
  ["salvador", "Salvador", /\bsalvador\b/],
  ["recife", "Recife", /\brecife\b/],
  ["fortaleza", "Fortaleza", /\b(fortaleza|fortal)\b/],
  ["manaus", "Manaus", /\bmanaus\b/],
  ["belem", "Belém", /\bbelem\b/],
  ["saoluis", "São Luís", /\b(sao luis|slz)\b/],
  ["vitoria", "Vitória", /\b(vitoria|vila velha)\b/],
  ["campinas", "Campinas", /\bcampinas\b/],
  ["santos", "Baixada Santista", /\b(santos|baixada santista|baixada|sao vicente)\b/],
  ["maringa", "Maringá", /\bmaringa\b/],
  ["americana", "Americana", /\bamericana\b/],
  ["saojosedoriopreto", "São José do Rio Preto", /\b(sjrp|rio preto)\b/],
  ["juizdefora", "Juiz de Fora", /\b(juiz de fora|jf)\b/],
  ["goiania", "Goiânia", /\b(goiania|gyn)\b/],
  ["balneariocamboriu", "Balneário Camboriú", /\b(balneario camboriu|bc)\b/],
];
// Siglas aceitas nos endereços (gnarly.cc/fotos/antr/sp). Vão dentro do albuns.json: a página, as prévias e o encurtador leem de lá.
// Cidade nova com sigla: acrescentar aqui (e em CIDADES, acima).
const SIGLAS = { sp: "saopaulo", sampa: "saopaulo", rj: "riodejaneiro", rio: "riodejaneiro", bh: "belohorizonte", poa: "portoalegre", jf: "juizdefora",
  baixada: "santos", baixadasantista: "santos", sv: "santos", saovicente: "santos", bsb: "brasilia", df: "brasilia", cwb: "curitiba",
  floripa: "florianopolis", fln: "florianopolis", bc: "balneariocamboriu", ssa: "salvador", rec: "recife", for: "fortaleza", fortal: "fortaleza",
  gyn: "goiania", mao: "manaus", bel: "belem", slz: "saoluis", vv: "vitoria", es: "vitoria", vilavelha: "vitoria", cps: "campinas",
  riopreto: "saojosedoriopreto", sjrp: "saojosedoriopreto" };
const limpa = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const dia = t => new Date(t).toISOString().slice(0, 10);

// dd/mm (ou dd.mm) do nome + ano da criação do álbum. Data impossível ou longe da criação: fica a data de criação.
function dataDoNome(nome, criado) {
  const c = new Date(criado).getTime();
  const m = String(nome).match(/(\d{1,2})\s*[\/.]\s*(\d{1,2})(?!\d)/);
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return dia(c);
  let ano = new Date(c).getUTCFullYear();
  let t = Date.UTC(ano, +m[2] - 1, +m[1]);
  if (t > c + 3 * 864e5) t = Date.UTC(--ano, +m[2] - 1, +m[1]);
  return c - t > 75 * 864e5 ? dia(c) : dia(t);
}

function classifica(pagina, a, ajuste) {
  if (a.type !== "normal" || !a.count || ajuste.ocultar) return null;
  const n = limpa(a.name);
  let festas = FESTAS.filter(f => f[1].test(n)).map(f => f[0]);
  if (!festas.length && PADRAO[pagina]) festas = [PADRAO[pagina]];
  if (!festas.length) return null;
  let cid = CIDADES.find(c => c[2].test(n)) || CIDADES[0];
  if (ajuste.cidade) { const k = limpa(ajuste.cidade).replace(/ /g, ""); cid = CIDADES.find(c => c[0] === k) || [k, ajuste.cidade]; }
  return { id: a.id, p: pagina, f: festas, c: cid[0], cn: cid[1], d: ajuste.data || dataDoNome(a.name, a.created_time),
    n: String(a.name).replace(/\s+/g, " ").trim(), u: a.link, criado: a.created_time };
}

async function albunsDaPagina(token) {
  const todos = [];
  let u = new URL("https://graph.facebook.com/v27.0/me/albums");
  u.searchParams.set("fields", "name,link,created_time,count,type");
  u.searchParams.set("limit", "100");
  u.searchParams.set("access_token", token);
  for (let i = 0; i < 30 && u; i++) {
    const r = await fetch(u);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${j.error ? j.error.message : "sem detalhe"}`);
    todos.push(...(j.data || []));
    u = j.paging && j.paging.next ? new URL(j.paging.next) : null;
  }
  // O Facebook às vezes diz 0 fotos num álbum que tem fotos (segunda parte de uma festa): confere olhando a primeira foto.
  for (const a of todos.filter(x => x.type === "normal" && !x.count)) {
    const f = new URL(`https://graph.facebook.com/v27.0/${a.id}/photos`);
    f.searchParams.set("fields", "id"); f.searchParams.set("limit", "1"); f.searchParams.set("access_token", token);
    const j = await fetch(f).then(r => r.json()).catch(() => ({}));
    if (j.data && j.data.length) { a.count = 1; console.log(`  "${a.name}": o Facebook diz 0 fotos, mas tem.`); }
    else console.log(`  "${a.name}": vazio${j.error ? " (" + j.error.message + ")" : ""}`);
  }
  return todos;
}

// Fotos de um álbum: para cada uma, a miniatura (p) e a maior versão (g).
async function fotosDoAlbum(id, token) {
  const fotos = [];
  let u = new URL(`https://graph.facebook.com/v27.0/${id}/photos`);
  u.searchParams.set("fields", "images");
  u.searchParams.set("limit", "100");
  u.searchParams.set("access_token", token);
  for (let i = 0; i < 40 && u; i++) {
    const r = await fetch(u);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${j.error ? j.error.message : "sem detalhe"}`);
    for (const f of j.data || []) {
      const im = (f.images || []).slice().sort((a, b) => a.width * a.height - b.width * b.height);
      if (!im.length) continue;
      const g = im[im.length - 1], p = im.find(x => Math.min(x.width, x.height) >= 300) || g;
      if (!fotos.length) fotos.media = (im.find(x => Math.min(x.width, x.height) >= 600) || g).source;   // tamanho médio da primeira foto: imagem da prévia do link
      fotos.push({ w: g.width, h: g.height, p: p.source, g: g.source });
    }
    u = j.paging && j.paging.next ? new URL(j.paging.next) : null;
  }
  return fotos;
}
// roda uma função para cada item, poucos de cada vez
async function emFila(itens, quantos, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: quantos }, async () => { while (i < itens.length) await fn(itens[i++]); }));
}

// FB_BRUTO: arquivo com a lista crua já baixada (só para testar a classificação sem falar com o Facebook).
let paginas = [];
const TOKEN = {};
if (process.env.FB_BRUTO) {
  paginas = (await lerJson(process.env.FB_BRUTO)).paginas || [];
} else {
  let contas = [];
  try { contas = JSON.parse(process.env.FB_PAGINAS || "{}").data || []; }
  catch { aviso("Fotos: o Secret FB_PAGINAS não é um JSON válido."); }
  if (!contas.length) aviso("Fotos: FB_PAGINAS vazio. Mantendo o albuns.json atual.");
  for (const p of contas) {
    try {
      const lista = await albunsDaPagina(String(p.access_token || "").trim());
      console.log(`Facebook, ${p.name}: ${lista.length} álbuns`);
      paginas.push({ id: p.id, albuns: lista });
      TOKEN[String(p.id)] = String(p.access_token || "").trim();
    } catch (err) { aviso(`Fotos, ${p.name}: ${err.message}. Mantendo os álbuns que já estavam.`); }
  }
}

const ajustes = (await lerJson(new URL("../fotos/ajustes.json", import.meta.url))).albuns || {};
const antes = (await lerJson(ARQ)).albuns || [];
const lidas = new Set(paginas.map(p => String(p.id)));
const albuns = antes.filter(a => !lidas.has(String(a.p)));
for (const p of paginas) for (const a of p.albuns) {
  const x = classifica(String(p.id), a, ajustes[a.id] || {});
  if (x) albuns.push(x);
}
albuns.sort((a, b) => b.d.localeCompare(a.d) || a.criado.localeCompare(b.criado));

// fotos de cada álbum -> fotos/a/<id>.json. Se um álbum falhar, o arquivo dele que já existia continua.
await mkdir(new URL("../fotos/a/", import.meta.url), { recursive: true });
let total = 0, falhas = 0;
await emFila(albuns.filter(a => TOKEN[a.p]), 5, async a => {
  try {
    const fotos = await fotosDoAlbum(a.id, TOKEN[a.p]);
    a.q = fotos.length; total += fotos.length;
    if (fotos.length) { a.capa = fotos[0].p; a.og = fotos.media; }   // capa: miniatura dos cartões; og: imagem da prévia quando o link é compartilhado
    await writeFile(new URL(`../fotos/a/${a.id}.json`, import.meta.url), JSON.stringify({ id: a.id, fotos }));
  } catch (err) { falhas++; if (falhas <= 5) aviso(`Fotos do álbum "${a.n}": ${err.message}`); }
});
if (Object.keys(TOKEN).length) console.log(`Fotos: ${total} fotos lidas${falhas ? `, ${falhas} álbuns falharam` : ""}`);
const comFotos = albuns.filter(a => a.q !== 0);

if (paginas.length || !antes.length) {
  await writeFile(ARQ, JSON.stringify({ atualizado_em: new Date().toISOString(), siglas: SIGLAS, albuns: comFotos }, null, 1) + "\n");
  console.log(`Fotos: ${comFotos.length} álbuns no albuns.json`);
}
