// Teste: a API entrega as fotos de um álbum? Grava só os dados públicos das fotos (nunca o token).
import { writeFile } from "node:fs/promises";
const contas = JSON.parse(process.env.FB_PAGINAS || "{}").data || [];
const p = contas.find(c => String(c.id) === "425221790665529");
const saida = {};
if (p) {
  const u = new URL("https://graph.facebook.com/v27.0/122236368830483774/photos");
  u.searchParams.set("fields", "id,link,width,height,images,created_time");
  u.searchParams.set("limit", "4");
  u.searchParams.set("access_token", p.access_token);
  const r = await fetch(u); const j = await r.json().catch(() => ({}));
  saida.status = r.status; saida.erro = j.error ? j.error.message : null;
  saida.fotos = j.data || []; saida.tem_proxima = !!(j.paging && j.paging.next);
  const uso = r.headers.get("x-business-use-case-usage") || r.headers.get("x-app-usage") || r.headers.get("x-page-usage");
  saida.uso = uso;
}
await writeFile("/tmp/fotos-album.json", JSON.stringify(saida, null, 1));
