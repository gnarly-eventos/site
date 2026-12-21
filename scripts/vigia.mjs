// Vigia de evento novo: confere, para cada evento à venda, o que ainda depende de alguém fazer à mão.
// Roda no robô depois do sympla.mjs e ANTES do atalhos.mjs (precisa do atalhos.json como está no repositório).
// Grava vigia.json na raiz (vai para o site). O Worker robo-site lê esse arquivo uma vez por dia e manda
// um e-mail só se houver algo faltando. Nada aqui muda o site: é só conferência.
//   1. aniversariante cadastrado (aniversario/links.json)     2. grupo de WhatsApp da cidade (grupos/grupos.js)
//   3. sigla da cidade nos links curtos                      4. descrição do Sympla no formato novo
//   5. apelido escrito à mão no atalhos.json apontando para evento que já saiu de venda
import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const PASTAS = ["antr2k", "michael", "lovatic", "harry"];
const FESTAS = [
  { k: "antr",    nome: "A Night To Remember",      re: /night\s*to\s*remem/i, grupos: "antr" },
  { k: "2000",    nome: "Nostalgias",               re: /nostalgias/i,         grupos: "antr" },
  { k: "michael", nome: "Festa do Michael Jackson", re: /michael/i,            grupos: "michael" },
  { k: "lovatic", nome: "Lovatic Experience",       re: /lovatic/i,            grupos: "lovatic" },
  { k: "harry",   nome: "Festa do Harry Styles",    re: /harry/i,              grupos: "harry", semNiver: true },
];
// a mesma tabela do atalhos.mjs: cidade nova com sigla entra nas duas
const SIGLA = { saopaulo: "sp", riodejaneiro: "rj", belohorizonte: "bh", portoalegre: "poa", juizdefora: "jf", saovicente: "baixada",
  brasilia: "bsb", curitiba: "cwb", florianopolis: "floripa", balneariocamboriu: "bc", salvador: "ssa", recife: "rec", fortaleza: "for",
  goiania: "gyn", manaus: "mao", belem: "bel", saoluis: "slz", vilavelha: "vv", campinas: "cps", saojosedoriopreto: "riopreto" };
const chave = t => String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const raiz = p => new URL("../" + p, import.meta.url);
const lerJson = async p => JSON.parse(await readFile(raiz(p), "utf8").catch(() => "{}"));
const numero = id => /^s/.test(String(id)) ? parseInt(String(id).slice(1), 16) : Number(id);
const AGORA = process.env.VIGIA_AGORA ? Date.parse(process.env.VIGIA_AGORA) : Date.now();
const dm = iso => iso.slice(8, 10) + "/" + iso.slice(5, 7);

// eventos à venda (mesmo critério dos links curtos)
const vistos = new Set(), eventos = [];
for (const pasta of PASTAS) {
  const ajustes = (await lerJson(`${pasta}/ajustes.json`)).eventos || {};
  for (const e of (await lerJson(`${pasta}/eventos.json`)).eventos || []) {
    if (vistos.has(e.id) || e.publicado === false || e.cancelado || (ajustes[e.id] || {}).ocultar) continue;
    if (!e.inicio || !e.cidade || new Date(e.fim || e.inicio).getTime() <= AGORA) continue;
    vistos.add(e.id); eventos.push(e);
  }
}
eventos.sort((a, b) => new Date(a.inicio) - new Date(b.inicio));

const links = (await lerJson("aniversario/links.json")).eventos || {};
let grupos = {};
try { const caixa = { window: {} }; vm.runInNewContext(await readFile(raiz("grupos/grupos.js"), "utf8"), caixa); grupos = caixa.window.GNARLY_GRUPOS || {}; } catch (_) {}
const temGrupo = (lista, cidade) => (lista || []).some(g => chave(g.c) === chave(cidade) || (g.b || []).some(b => chave(b) === chave(cidade)));
const descricoes = {};
for (const d of (await lerJson("descricoes/atuais.json")).eventos || []) descricoes[String(d.id)] = d.descricao;

const faltas = [];
for (const e of eventos) {
  const festas = FESTAS.filter(f => f.re.test(e.nome));
  if (!festas.length) continue;
  const itens = [];
  // 1. aniversariante
  if (!festas.every(f => f.semNiver)) {
    // o links.json guarda preço e setor; o link com token fica no Worker cupons-niver e não dá para conferir daqui
    const l = links[e.id];
    if (!l || !(l.esgotado || l.preco != null || (l.opcoes || []).length)) itens.push("ingresso de aniversariante: não cadastrado (falta o link e o preço)");
  }
  // 2. grupo da cidade (Michael sem grupo na cidade usa o Grupo Brasil; Lovatic e Harry têm grupo único)
  for (const f of festas) {
    const lista = grupos[f.grupos] || [];
    if (f.grupos === "antr" && !temGrupo(lista, e.cidade)) { itens.push("grupo de WhatsApp: não há grupo de " + e.cidade.trim()); break; }
    if (f.grupos === "michael" && !temGrupo(lista, e.cidade) && !lista.some(g => g.geral)) itens.push("grupo de WhatsApp: não há grupo de " + e.cidade.trim());
  }
  // 3. sigla
  if (!SIGLA[chave(e.cidade)]) itens.push("cidade sem sigla: o link curto fica gnarly.cc/" + festas[0].k + "/" + chave(e.cidade));
  // 4. descrição
  const d = descricoes[e.id];
  if (d != null && !/gnarly\.cc\/grupos/i.test(d)) itens.push("descrição no Sympla: ainda no formato antigo (sem os links gnarly.cc)");
  if (itens.length) faltas.push({ id: e.id, numero: numero(e.id), evento: e.nome, cidade: e.cidade.trim(), inicio: e.inicio, itens });
}

// 5. apelidos escritos à mão que apontam para evento do Sympla fora de venda.
// FESTA/CIDADE fica de fora: o robô troca sozinho e a linha à mão é só reserva.
const aVenda = new Set(eventos.map(e => numero(e.id)));
const cidades = new Set([...Object.values(SIGLA), ...Object.values(grupos).flat().map(g => chave(g.c))]);
const apelidos = [];
for (const [nome, destino] of Object.entries((await lerJson("atalhos.json")).atalhos || {})) {
  const m = /sympla\.com\.br\/.*?(?:\/|__)(\d{6,})(?:[?#]|$)/.exec(String(destino));
  if (!m || aVenda.has(Number(m[1]))) continue;
  const p = nome.split("/");
  if (p.length === 2 && FESTAS.some(f => f.k === p[0]) && cidades.has(p[1])) continue;
  apelidos.push({ atalho: nome, destino });
}

const linhas = [];
for (const f of faltas) linhas.push(`${dm(f.inicio)} · ${f.cidade} · ${f.evento}\n` + f.itens.map(i => "  - " + i).join("\n"));
if (apelidos.length) linhas.push("Links curtos apontando para evento que saiu de venda:\n" + apelidos.map(a => `  - gnarly.cc/${a.atalho}`).join("\n"));
const texto = linhas.length ? linhas.join("\n\n") + "\n\nO que fazer: abrir o projeto Sites Eventos no Claude e mandar o que falta (link e preço do aniversariante, link do grupo) ou pedir para atualizar." : "";

await writeFile(raiz("vigia.json"), JSON.stringify({ conferido_em: new Date(AGORA).toISOString(), eventos: eventos.length, faltas, apelidos, texto }, null, 1) + "\n");
console.log(`Vigia: ${eventos.length} eventos à venda, ${faltas.length} com algo faltando, ${apelidos.length} apelidos vencidos.`);
if (texto) console.log(texto);
