// Notícias: lê os posts do Instagram @gnarly.eventos e grava noticias/noticias.json (data, texto, link e imagem de cada post).
// A imagem de cada post é baixada, reduzida e guardada em noticias/img/<id>.jpg, porque os endereços que o Instagram
// entrega vencem em poucos dias. As páginas mostram as notícias no visual da Gnarly, sem carregar nada do Instagram.
// Roda no GitHub junto com os outros robôs. O acesso fica no Secret IG_CONTAS (a resposta inteira de
// me/accounts?fields=name,access_token,instagram_business_account{username}). O token nunca aparece no log nem nos arquivos.
// Se o Instagram falhar, o noticias.json que já estava continua valendo.
// Vídeos (reels e carrossel que começa com vídeo): o vídeo é baixado, reduzido (até 720 px, com ffmpeg) e guardado em
// noticias/vid/<id>.mp4, para tocar no próprio cartão quando a pessoa aperta o play. Vídeo que já está guardado não é baixado de novo.
// Correções à mão: noticias/ajustes.json  ->  {"posts": {"<código do post, ex. DgnklyxxVbs>": {"ocultar": true, "titulo": "..."}}}
import { readFile, writeFile, mkdir, stat, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const aviso = msg => console.log(`::warning::${msg}`);
const raiz = new URL("../", import.meta.url);
const ARQ = new URL("noticias/noticias.json", raiz);
const CONTA = "gnarly.eventos";
const QUANTOS = 30;      // posts mais recentes
const DESDE = "2026-12-01";   // o perfil tem posts antigos (2025) de divulgação de festas que já passaram; notícia é o que saiu a partir daqui
const LARGURA = 960;
const API = "https://graph.facebook.com/v27.0/";
const lerJson = async u => JSON.parse(await readFile(u, "utf8").catch(() => "{}"));
// nunca deixa um token escapar numa mensagem de erro
const limpa = t => String(t).replace(/access_token=[^&\s"']+/g, "access_token=***").replace(/EAA[A-Za-z0-9]{20,}/g, "***");

let contas = [];
try { contas = JSON.parse(process.env.IG_CONTAS || "{}").data || []; } catch { aviso("Notícias: o Secret IG_CONTAS não é um JSON válido."); }
const pagina = contas.find(c => c.access_token && c.instagram_business_account && (c.instagram_business_account.username || "").toLowerCase() === CONTA)
  || contas.find(c => c.access_token && c.instagram_business_account);
if (!pagina) { aviso("Notícias: sem acesso ao Instagram (Secret IG_CONTAS vazio ou sem a conta). As notícias ficam como estavam."); process.exit(0); }

async function api(caminho, params) {
  const u = new URL(caminho, API);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set("access_token", pagina.access_token);
  const r = await fetch(u, { signal: AbortSignal.timeout(25000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(limpa(`HTTP ${r.status}: ${(j.error && j.error.message) || "sem resposta"}`));
  return j;
}

let posts;
try {
  const r = await api(`${pagina.instagram_business_account.id}/media`, {
    fields: "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}",
    limit: String(QUANTOS),
  });
  posts = r.data || [];
} catch (err) { aviso(`Notícias: o Instagram não respondeu (${limpa(err.message)}). As notícias ficam como estavam.`); process.exit(0); }

let sharp = null;
try { sharp = (await import("sharp")).default; } catch { aviso("Notícias: sem o redutor de imagens (sharp); os posts entram sem imagem."); }
await mkdir(new URL("noticias/img/", raiz), { recursive: true });
await mkdir(new URL("noticias/vid/", raiz), { recursive: true });

// ffmpeg: o do pacote ffmpeg-static (instalado pelo robô); sem ele, o do sistema
let FFMPEG = "ffmpeg";
try { const m = (await import("ffmpeg-static")).default; if (m) FFMPEG = m; } catch {}
const roda = promisify(execFile);
let temFfmpeg = true;
try { await roda(FFMPEG, ["-version"]); } catch { temFfmpeg = false; aviso("Notícias: sem o ffmpeg; os vídeos entram só com a capa."); }

const ajustes = (await lerJson(new URL("noticias/ajustes.json", raiz))).posts || {};
const codigo = link => ((/\/(?:p|reel|tv)\/([\w-]+)/.exec(link || "") || [])[1] || "");

async function imagem(post) {
  // foto: a própria; carrossel: a primeira; vídeo/reel: a capa do vídeo
  const k = post.children && post.children.data && post.children.data[0];
  const origem = post.media_type === "VIDEO" ? post.thumbnail_url
    : post.media_type === "CAROUSEL_ALBUM" && k ? (k.media_type === "VIDEO" ? k.thumbnail_url : k.media_url)
    : post.media_url;
  if (!sharp || !origem) return null;
  try {
    const r = await fetch(origem, { signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const original = Buffer.from(await r.arrayBuffer());
    const img = sharp(original).rotate().resize({ width: LARGURA, withoutEnlargement: true });
    const { data, info } = await img.jpeg({ quality: 78, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    const caminho = `noticias/img/${post.id}.jpg`;
    await writeFile(new URL(caminho, raiz), data);
    return { img: caminho, w: info.width, h: info.height };
  } catch (err) { aviso(`Notícias: imagem do post ${codigo(post.permalink)} não baixou (${limpa(err.message)}).`); return null; }
}

const existe = async u => { try { return (await stat(u)).size > 0; } catch { return false; } };
async function video(post) {
  const k = post.children && post.children.data && post.children.data[0];
  const origem = post.media_type === "VIDEO" ? post.media_url
    : post.media_type === "CAROUSEL_ALBUM" && k && k.media_type === "VIDEO" ? k.media_url : null;
  if (!origem || !temFfmpeg) return null;
  const caminho = `noticias/vid/${post.id}.mp4`, destino = new URL(caminho, raiz);
  if (await existe(destino)) return { video: caminho };
  const bruto = new URL(`noticias/vid/${post.id}.bruto`, raiz);
  try {
    const r = await fetch(origem, { signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    await writeFile(bruto, Buffer.from(await r.arrayBuffer()));
    await roda(FFMPEG, ["-y", "-loglevel", "error", "-i", fileURLToPath(bruto),
      "-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", fileURLToPath(destino)], { timeout: 300000 });
    return { video: caminho };
  } catch (err) {
    aviso(`Notícias: vídeo do post ${codigo(post.permalink)} não baixou (${limpa(err.message)}).`);
    await rm(destino, { force: true });
    return null;
  } finally { await rm(bruto, { force: true }); }
}

const noticias = [];
for (const p of posts) {
  const cod = codigo(p.permalink), aj = ajustes[cod] || ajustes[p.id] || {};
  if (aj.ocultar || !p.permalink || (p.timestamp || "") < DESDE) continue;
  const foto = await imagem(p);
  const vid = foto ? await video(p) : null;
  noticias.push({
    id: p.id, cod, link: p.permalink, data: p.timestamp,
    tipo: p.media_type === "VIDEO" ? "video" : p.media_type === "CAROUSEL_ALBUM" ? "carrossel" : "foto",
    titulo: aj.titulo || "", texto: (p.caption || "").trim(),
    ...(foto || {}), ...(vid || {}),
  });
}
if (!noticias.length) { aviso("Notícias: o Instagram não devolveu nenhum post. As notícias ficam como estavam."); process.exit(0); }

await writeFile(ARQ, JSON.stringify({ atualizado_em: new Date().toISOString(), conta: CONTA, noticias }, null, 1) + "\n");
// vídeos guardados de posts que saíram da lista são apagados
const usados = new Set(noticias.filter(n => n.video).map(n => n.video.split("/").pop()));
for (const f of await (await import("node:fs/promises")).readdir(new URL("noticias/vid/", raiz)))
  if (!usados.has(f)) await rm(new URL(`noticias/vid/${f}`, raiz), { force: true });
console.log(`Notícias: ${noticias.length} posts de @${CONTA}, ${noticias.filter(n => n.img).length} com imagem, ${noticias.filter(n => n.video).length} com vídeo.`);
