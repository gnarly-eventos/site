// Links curtos por evento (gnarly.cc/FESTA/CIDADE), montados sozinhos a partir dos eventos do Sympla.
// Roda no robô depois do sympla.mjs e completa o atalhos.json que vai para o site (não grava no repositório).
//   gnarly.cc/FESTA/CIDADE       -> próxima data da festa na cidade
//   gnarly.cc/FESTA/CIDADE/DDMM  -> só quando a festa tem mais de uma data na cidade (uma linha por data)
// O que estiver escrito à mão no atalhos.json continua valendo; o automático só passa por cima
// quando o nome é o mesmo e existe evento à venda (assim "antr/sp" troca de edição sem ninguém mexer).
// A lista "por_evento" no mesmo arquivo é para quem quiser mostrar os links (painel).
import { readFile, writeFile } from "node:fs/promises";

const PASTAS = ["antr2k", "michael", "lovatic", "harry"];
const FESTAS = [
  { k: "antr",    nome: "A Night To Remember",      re: /night\s*to\s*remem/i },
  { k: "2000",    nome: "Nostalgias 2000",          re: /nostalgias/i },
  { k: "michael", nome: "Festa do Michael Jackson", re: /michael/i },
  { k: "lovatic", nome: "Lovatic Experience",       re: /lovatic/i },
  { k: "harry",   nome: "Festa do Harry Styles",    re: /harry/i },
];
// cidade (sem espaço nem acento) -> sigla usada no link. Cidade fora da lista entra com o nome inteiro.
const SIGLA = { saopaulo: "sp", riodejaneiro: "rj", belohorizonte: "bh", portoalegre: "poa", juizdefora: "jf", saovicente: "baixada",
  brasilia: "bsb", curitiba: "cwb", florianopolis: "floripa", balneariocamboriu: "bc", salvador: "ssa", recife: "rec", fortaleza: "for",
  goiania: "gyn", manaus: "mao", belem: "bel", saoluis: "slz", vilavelha: "vv", campinas: "cps", saojosedoriopreto: "riopreto" };
const chave = t => String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const lerJson = async u => JSON.parse(await readFile(u, "utf8").catch(() => "{}"));
const numero = id => /^s/.test(id) ? parseInt(id.slice(1), 16) : id;

const arquivo = new URL("../atalhos.json", import.meta.url);
const base = await lerJson(arquivo);
const agora = Date.now(), vistos = new Set(), eventos = [];
for (const pasta of PASTAS) {
  const ajustes = (await lerJson(new URL(`../${pasta}/ajustes.json`, import.meta.url))).eventos || {};
  for (const e of (await lerJson(new URL(`../${pasta}/eventos.json`, import.meta.url))).eventos || []) {
    if (vistos.has(e.id) || e.publicado === false || e.cancelado || (ajustes[e.id] || {}).ocultar) continue;
    if (!e.inicio || !e.cidade || new Date(e.fim || e.inicio).getTime() <= agora) continue;
    vistos.add(e.id);
    eventos.push(e);
  }
}
eventos.sort((a, b) => new Date(a.inicio) - new Date(b.inicio));

const novos = {}, porEvento = [];
for (const f of FESTAS) {
  const porCidade = {};
  for (const e of eventos.filter(e => f.re.test(e.nome))) {
    const c = chave(e.cidade);
    (porCidade[SIGLA[c] || c] ||= []).push(e);
  }
  for (const [cidade, lista] of Object.entries(porCidade)) {
    lista.forEach((e, i) => {
      const destino = e.link || `https://www.sympla.com.br/evento__${numero(e.id)}`;
      const dia = e.inicio.slice(8, 10) + e.inicio.slice(5, 7);
      const nomes = [];
      if (i === 0) nomes.push(`${f.k}/${cidade}`);
      if (lista.length > 1) nomes.push(`${f.k}/${cidade}/${dia}`);
      for (const n of nomes) if (!novos[n]) novos[n] = destino;
      porEvento.push({ atalho: nomes[nomes.length - 1], festa: f.k, festa_nome: f.nome, cidade: e.cidade, inicio: e.inicio, evento: e.nome, id: String(numero(e.id)), destino });
    });
  }
}

base.atalhos = { ...(base.atalhos || {}), ...novos };
base.por_evento = porEvento.sort((a, b) => new Date(a.inicio) - new Date(b.inicio) || a.atalho.localeCompare(b.atalho));
base.por_evento_em = new Date().toISOString();
await writeFile(arquivo, JSON.stringify(base, null, 2) + "\n");
console.log(`Links por evento: ${Object.keys(novos).length} atalhos de ${eventos.length} eventos.`);
for (const p of base.por_evento) console.log(`  gnarly.cc/${p.atalho} -> ${p.destino} | ${p.inicio.slice(0, 10)} | ${p.evento}`);
