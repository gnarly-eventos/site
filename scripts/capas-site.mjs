// Capas dos eventos: baixa a capa de cada festa (campo "imagem" do eventos.json, que vem do Sympla),
// reduz para o tamanho de celular e guarda em capas/. Grava o caminho no campo "capa" de cada evento.
// Roda depois do scripts/sympla.mjs. Se algo falhar, o evento fica sem "capa" e a página usa a imagem
// direto do Sympla (ou aparece sem capa, como antes).
import { readFile, writeFile, mkdir } from "node:fs/promises";

const PASTAS = ["antr2k", "michael", "lovatic", "harry", "parceiras"];
const LARGURA = 960;
const raiz = new URL("../", import.meta.url);
const aviso = msg => console.log(`::warning::${msg}`);

let sharp = null;
try { sharp = (await import("sharp")).default; } catch { aviso("Capas: sem o redutor de imagens (sharp); as páginas usam a capa direto do Sympla."); }

await mkdir(new URL("capas/", raiz), { recursive: true });
const feitas = new Map();   // endereço no Sympla -> caminho no site

async function reduz(endereco, nomeFixo) {
  if (feitas.has(endereco)) return feitas.get(endereco);
  let caminho = "";
  try {
    // festa parceira: a capa vem de outro site e o endereço nem sempre tem nome de arquivo próprio; usa o id do evento
    const nome = (nomeFixo || new URL(endereco).pathname.split("/").pop() || "").replace(/\.[a-z0-9]+$/i, "").replace(/[^a-z0-9_-]/gi, "");
    if (!nome) throw new Error("endereço sem nome de arquivo");
    const r = await fetch(endereco, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const original = Buffer.from(await r.arrayBuffer());
    const pronta = await sharp(original).rotate().resize({ width: LARGURA, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
    caminho = `capas/${nome}.jpg`;
    await writeFile(new URL(caminho, raiz), pronta);
    console.log(`  ${caminho}: ${Math.round(original.length / 1024)} KB -> ${Math.round(pronta.length / 1024)} KB`);
  } catch (err) { aviso(`Capa ${endereco}: ${err.message}`); }
  feitas.set(endereco, caminho);
  return caminho;
}

for (const pasta of PASTAS) {
  const arquivo = new URL(`${pasta}/eventos.json`, raiz);
  let dados;
  try { dados = JSON.parse(await readFile(arquivo, "utf8")); } catch { continue; }
  let mudou = false;
  for (const e of dados.eventos || []) {
    if (e.capa) { delete e.capa; mudou = true; }
    if (!sharp || !/^https:\/\//.test(e.imagem || "")) continue;
    const caminho = await reduz(e.imagem, e.parceira ? String(e.id || "") : "");
    if (caminho) { e.capa = caminho; mudou = true; }
  }
  if (mudou) await writeFile(arquivo, JSON.stringify(dados, null, 1) + "\n");
  console.log(`${pasta}: ${(dados.eventos || []).filter(e => e.capa).length} de ${(dados.eventos || []).length} eventos com capa.`);
}
