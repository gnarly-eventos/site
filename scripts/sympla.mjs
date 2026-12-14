// Busca os eventos no Sympla e grava o eventos.json de cada página de festa.
// Roda no GitHub (de hora em hora). Os tokens ficam nos "Secrets" do repositório:
//   SYMPLA_TOKEN_1  e  SYMPLA_TOKEN_2  (uma por conta do Sympla)
// Se algo der errado numa conta, as páginas que dependem dela mantêm o eventos.json atual.
import { readFile, writeFile } from "node:fs/promises";

// pasta = endereço da página (gnarlyeventos.com.br/<pasta>); contas = de quais contas do Sympla ela lê.
const PAGINAS = [
  { pasta: "antr2k",  nome: "ANTR e Nostalgias", filtro: /night\s*to\s*remem|nostalgias/i, contas: [1, 2] },
  { pasta: "michael", nome: "Festa do Michael",  filtro: /michael/i,                        contas: [1] },
  { pasta: "lovatic", nome: "Lovatic",           filtro: /lovatic/i,                        contas: [1, 2] },
  { pasta: "harry",   nome: "Festa do Harry",    filtro: /harry/i,                          contas: [1, 2] },
];
const TOKENS = { 1: process.env.SYMPLA_TOKEN_1, 2: process.env.SYMPLA_TOKEN_2 };
const VERSOES = ["v1.6.0", "v1.5.1"];
const aviso = msg => console.log(`::warning::${msg}`);
const ontem = new Date(Date.now() - 864e5).toISOString().slice(0, 10) + " 00:00:00";

async function eventosDaConta(n) {
  const token = (TOKENS[n] || "").trim();
  if (!token) throw new Error(`Token da conta ${n} não cadastrado (SYMPLA_TOKEN_${n}).`);
  for (const v of VERSOES) {
    const todos = [];
    let pagina = 1, ok = true;
    while (pagina <= 20) {
      const u = new URL(`https://api.sympla.com.br/public/${v}/events`);
      u.searchParams.set("from", ontem);
      u.searchParams.set("page_size", "200");
      u.searchParams.set("page", String(pagina));
      u.searchParams.set("field_sort", "start_date");
      u.searchParams.set("sort", "ASC");
      const r = await fetch(u, { headers: { s_token: token, accept: "application/json" } });
      if (!r.ok) { console.log(`Conta ${n}, API ${v}: HTTP ${r.status}`); ok = false; break; }
      const j = await r.json();
      todos.push(...(j.data || []));
      if (!j.pagination || !j.pagination.has_next) break;
      pagina++;
    }
    if (ok) { console.log(`Conta ${n}: ${todos.length} eventos (API ${v})`); return todos; }
  }
  throw new Error(`Não consegui ler a conta ${n} do Sympla. Confira o token.`);
}

const data = s => !s ? null : /T/.test(s) ? s : s.replace(" ", "T") + "-03:00";
const sim = v => v === true || v === 1 || v === "1" || v === "true";
const lerJson = async u => JSON.parse(await readFile(u, "utf8").catch(() => "{}"));

// lê cada conta uma vez só
const contas = {};
for (const n of [...new Set(PAGINAS.flatMap(p => p.contas))]) {
  try { contas[n] = await eventosDaConta(n); }
  catch (err) { contas[n] = null; aviso(err.message); }
}

for (const p of PAGINAS) {
  const arquivo = new URL(`../${p.pasta}/eventos.json`, import.meta.url);
  if (p.contas.some(n => !contas[n])) { aviso(`${p.nome}: mantendo o eventos.json atual.`); continue; }
  const ajustes = (await lerJson(new URL(`../${p.pasta}/ajustes.json`, import.meta.url))).eventos || {};
  const vistos = new Set();
  const eventos = p.contas.flatMap(n => contas[n])
    .map(e => ({
      id: String(e.id),
      nome: e.name || "",
      inicio: data(e.start_date),
      fim: data(e.end_date || e.start_date),
      publicado: sim(e.published),
      cancelado: sim(e.cancelled),
      cidade: (e.address && e.address.city) || "",
      local: (e.address && e.address.name) || "",
      // endereço completo: usado nos dados de evento para o Google (scripts/seo.mjs)
      endereco: e.address ? [e.address.address, e.address.address_num].filter(Boolean).join(", ") : "",
      bairro: (e.address && e.address.neighborhood) || "",
      uf: (e.address && e.address.state) || "",
      link: e.url || "",
      imagem: typeof e.image === "string" && /^https:\/\//.test(e.image) ? e.image : ""
    }))
    .filter(e => p.filtro.test(e.nome) && e.publicado && !e.cancelado && e.inicio)
    .filter(e => !(ajustes[e.id] && ajustes[e.id].ocultar))
    .filter(e => !vistos.has(e.id) && vistos.add(e.id))
    .sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
  const atual = await lerJson(arquivo);
  const mudou = JSON.stringify(atual.eventos || []) !== JSON.stringify(eventos);
  await writeFile(arquivo, JSON.stringify({ atualizado_em: new Date().toISOString(), fonte: "sympla", eventos }, null, 1) + "\n");
  console.log(`${p.nome}: ${eventos.length} eventos gravados em ${p.pasta}/eventos.json${mudou ? " (com mudanças)" : ""}.`);
  for (const e of eventos) console.log(`  ${e.inicio.slice(0, 16)} | ${e.cidade} | ${e.local} | id ${e.id} | ${e.link || "(sem link)"} | ${e.nome}`);
}

// Descrição atual de cada evento à venda (campo "detail" do Sympla), para montar as descrições novas.
// Fica em descricoes/atuais.json, que não vai para o site: o fluxo guarda na branch "sympla-descricoes".
try {
  const lista = [];
  const vistos = new Set();
  for (const n of Object.keys(contas)) for (const e of contas[n] || []) {
    const id = String(e.id);
    if (vistos.has(id) || !sim(e.published) || sim(e.cancelled) || !PAGINAS.some(p => p.filtro.test(e.name || ""))) continue;
    vistos.add(id);
    let detalhe = e.detail;
    if (detalhe == null) {
      for (const v of VERSOES) {
        const r = await fetch(`https://api.sympla.com.br/public/${v}/events/${id}`, { headers: { s_token: (TOKENS[n] || "").trim(), accept: "application/json" } }).catch(() => null);
        if (r && r.ok) { const j = await r.json(); detalhe = (j.data || {}).detail; if (detalhe != null) break; }
      }
    }
    lista.push({ id, nome: e.name || "", inicio: data(e.start_date), descricao: detalhe == null ? null : String(detalhe), campos: Object.keys(e) });
  }
  await writeFile(new URL("../descricoes/atuais.json", import.meta.url), JSON.stringify({ lido_em: new Date().toISOString(), eventos: lista }, null, 1) + "\n");
  console.log(`Descrições atuais: ${lista.length} eventos, ${lista.filter(x => x.descricao).length} com texto.`);
} catch (err) { aviso("Não consegui guardar as descrições atuais: " + err.message); }
