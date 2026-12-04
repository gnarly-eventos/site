// Lê os álbuns de fotos das páginas do Facebook e grava fotos/albuns.json.
// O token fica no Secret FB_PAGINAS (resposta de me/accounts?fields=name,access_token). Nunca aparece no log.
import { writeFile, mkdir } from "node:fs/promises";

const aviso = msg => console.log(`::warning::${msg}`);
let paginas = [];
try { paginas = JSON.parse(process.env.FB_PAGINAS || "{}").data || []; }
catch { aviso("FB_PAGINAS não é um JSON válido."); }
if (!paginas.length) { aviso("FB_PAGINAS vazio ou sem páginas."); process.exit(0); }

async function albuns(token) {
  const todos = [];
  let u = new URL("https://graph.facebook.com/v27.0/me/albums");
  u.searchParams.set("fields", "name,link,created_time,updated_time,count,type");
  u.searchParams.set("limit", "100");
  u.searchParams.set("access_token", token);
  for (let i = 0; i < 30 && u; i++) {
    const r = await fetch(u);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${j.error ? j.error.message : "sem detalhe"}`);
    todos.push(...(j.data || []));
    u = j.paging && j.paging.next ? new URL(j.paging.next) : null;
  }
  return todos;
}

const saida = { atualizado_em: new Date().toISOString(), paginas: [] };
for (const p of paginas) {
  try {
    const lista = await albuns(String(p.access_token || "").trim());
    console.log(`${p.name}: ${lista.length} álbuns`);
    saida.paginas.push({ id: p.id, nome: p.name, albuns: lista });
  } catch (err) { aviso(`${p.name}: ${err.message}`); }
}
await mkdir(new URL("../fotos/", import.meta.url), { recursive: true });
await writeFile(new URL("../fotos/albuns.json", import.meta.url), JSON.stringify(saida, null, 1));
