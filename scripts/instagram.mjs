// Notícias: lê os posts do Instagram @gnarly.eventos e grava noticias/noticias.json (data, texto, link e imagem de cada post).
// A imagem de cada post é baixada, reduzida e guardada em noticias/img/<id>.jpg, porque os endereços que o Instagram
// entrega vencem em poucos dias. As páginas mostram as notícias no visual da Gnarly, sem carregar nada do Instagram.
// Roda no GitHub junto com os outros robôs. O acesso fica no Secret IG_CONTAS (a resposta inteira de
// me/accounts?fields=name,access_token,instagram_business_account{username}). O token nunca aparece no log nem nos arquivos.
// Se o Instagram falhar, o noticias.json que já estava continua valendo.
// Vídeos (reels e carrossel que começa com vídeo): o vídeo é baixado, reduzido (até 720 px, com ffmpeg) e guardado em
// noticias/vid/<id>.mp4, para tocar no próprio cartão quando a pessoa aperta o play. Vídeo que já está guardado não é baixado de novo.
// Título: é o que está escrito na arte do post: o chapéu (a caixinha em maiúsculas) + ": " + a frase grande, lido com o tesseract.
// Se não der para ler com segurança, o cartão fica sem título (não inventa a partir da legenda). Título lido uma vez fica guardado.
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
    fields: "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}",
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

// leitura do título da arte (OCR). Só o texto branco da metade de baixo da imagem.
let temOcr = true;
try { await roda("tesseract", ["--version"]); } catch { temOcr = false; aviso("Notícias: sem o tesseract; os cartões novos ficam sem título."); }
const anteriores = Object.fromEntries(((await lerJson(ARQ)).noticias || []).map(n => [n.id, n]));
async function tituloDaArte(jpg) {
  if (!temOcr || !sharp) return "";
  const tmp = new URL("noticias/vid/ocr.png", raiz);
  try {
    const meta = await sharp(jpg).metadata();
    const y0 = Math.round(meta.height * 0.35), h = Math.round(meta.height * 0.6);
    const { data, info } = await sharp(jpg).extract({ left: 0, top: y0, width: meta.width, height: h }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const m = Buffer.alloc(info.width * info.height);
    for (let i = 0, j = 0; j < m.length; i += 3, j++) {
      const a = data[i], b = data[i + 1], c = data[i + 2], mn = Math.min(a, b, c), mx = Math.max(a, b, c);
      m[j] = mn > 205 && mx - mn < 40 ? 0 : 255;   // branco vira preto (letra), o resto fica branco
    }
    await sharp(m, { raw: { width: info.width, height: info.height, channels: 1 } }).resize({ width: info.width * 2 }).png().toFile(fileURLToPath(tmp));
    const { stdout } = await roda("tesseract", [fileURLToPath(tmp), "-", "-l", "por", "--psm", "4", "tsv"], { timeout: 60000 });
    const linhas = new Map();
    for (const l of stdout.split("\n").slice(1)) {
      const c = l.split("\t"); if (c[0] !== "5" || !(c[11] || "").trim()) continue;
      const k = c.slice(2, 5).join("-");
      if (!linhas.has(k)) linhas.set(k, { top: +c[7], conf: [], txt: [] });
      const L = linhas.get(k); L.top = Math.min(L.top, +c[7]); L.conf.push(+c[10]); L.txt.push(c[11].trim());
    }
    const L = [...linhas.values()].sort((a, b) => a.top - b.top)
      .map(l => ({ txt: l.txt.join(" "), conf: l.conf.reduce((x, y) => x + y, 0) / l.conf.length }));
    // pula o chapéu (linha toda em maiúsculas) e pega as linhas seguidas de texto normal, bem lidas
    let i = L.findIndex(l => l.conf >= 80 && /\p{Ll}/u.test(l.txt));
    if (i < 0) return "";
    // chapéu: a linha toda em maiúsculas logo acima do título (a caixinha colorida, ex. "AO VIVO NA GLOBO")
    const ch = i > 0 && L[i - 1].conf >= 80 && !/\p{Ll}/u.test(L[i - 1].txt) && /\p{Lu}{2}/u.test(L[i - 1].txt)
      ? L[i - 1].txt.replace(/^À /, "A ").replace(/[^\p{L}\p{N}]+$/u, "").trim() : "";
    const t = [];
    for (; i < L.length && L[i].conf >= 80 && /\p{Ll}/u.test(L[i].txt); i++) t.push(L[i].txt);
    const titulo = t.join(" ").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
    return titulo.length >= 20 && titulo.length <= 160 ? (ch ? ch + ": " + titulo : titulo) : "";
  } catch (err) { aviso(`Notícias: não deu para ler o título da arte (${limpa(err.message)}).`); return ""; }
  finally { await rm(tmp, { force: true }); }
}

const ajustes = (await lerJson(new URL("noticias/ajustes.json", raiz))).posts || {};
const codigo = link => ((/\/(?:p|reel|tv)\/([\w-]+)/.exec(link || "") || [])[1] || "");

// baixa e reduz uma imagem; nome = arquivo em noticias/img/
async function baixaImg(origem, nome, cod) {
  if (!sharp || !origem) return null;
  try {
    const r = await fetch(origem, { signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const original = Buffer.from(await r.arrayBuffer());
    const img = sharp(original).rotate().resize({ width: LARGURA, withoutEnlargement: true });
    const { data, info } = await img.jpeg({ quality: 78, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    const caminho = `noticias/img/${nome}.jpg`;
    await writeFile(new URL(caminho, raiz), data);
    return { img: caminho, w: info.width, h: info.height, jpg: data };
  } catch (err) { aviso(`Notícias: imagem do post ${cod} não baixou (${limpa(err.message)}).`); return null; }
}

const existe = async u => { try { return (await stat(u)).size > 0; } catch { return false; } };
// baixa e reduz um vídeo; nome = arquivo em noticias/vid/. Vídeo já guardado não é baixado de novo.
async function baixaVid(origem, nome, cod) {
  if (!origem || !temFfmpeg) return null;
  const caminho = `noticias/vid/${nome}.mp4`, destino = new URL(caminho, raiz);
  if (await existe(destino)) return { video: caminho };
  const bruto = new URL(`noticias/vid/${nome}.bruto`, raiz);
  try {
    const r = await fetch(origem, { signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    await writeFile(bruto, Buffer.from(await r.arrayBuffer()));
    await roda(FFMPEG, ["-y", "-loglevel", "error", "-i", fileURLToPath(bruto),
      "-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", fileURLToPath(destino)], { timeout: 300000 });
    return { video: caminho };
  } catch (err) {
    aviso(`Notícias: vídeo do post ${cod} não baixou (${limpa(err.message)}).`);
    await rm(destino, { force: true });
    return null;
  } finally { await rm(bruto, { force: true }); }
}

// foto: a própria; vídeo/reel: a capa e o vídeo; carrossel: cada item (até 10), o primeiro vira a capa do cartão
const capaDe = m => m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
async function midia(post) {
  const cod = codigo(post.permalink);
  const filhos = post.media_type === "CAROUSEL_ALBUM" ? ((post.children && post.children.data) || []).slice(0, 10) : [post];
  const itens = [];
  for (let i = 0; i < filhos.length; i++) {
    const m = filhos[i], nome = i ? `${post.id}-${i}` : post.id;
    const foto = await baixaImg(capaDe(m), nome, cod);
    if (!foto) { if (!i) return null; continue; }
    const vid = m.media_type === "VIDEO" ? await baixaVid(m.media_url, nome, cod) : null;
    itens.push({ ...foto, ...(vid || {}) });
  }
  if (!itens.length) return null;
  const primeiro = itens[0], jpg = primeiro.jpg;
  for (const it of itens) delete it.jpg;
  return { ...primeiro, jpg, ...(itens.length > 1 ? { itens } : {}) };
}

const noticias = [];
for (const p of posts) {
  const cod = codigo(p.permalink), aj = ajustes[cod] || ajustes[p.id] || {};
  if (aj.ocultar || !p.permalink || (p.timestamp || "") < DESDE) continue;
  const foto = await midia(p);
  const ant = anteriores[p.id];
  let arte = ant && "titulo_da_arte" in ant ? ant.titulo_da_arte : "";
  if (foto && !(ant && "titulo_da_arte" in ant)) arte = await tituloDaArte(foto.jpg);
  if (foto) delete foto.jpg;
  noticias.push({
    id: p.id, cod, link: p.permalink, data: p.timestamp,
    tipo: p.media_type === "VIDEO" ? "video" : p.media_type === "CAROUSEL_ALBUM" ? "carrossel" : "foto",
    titulo: aj.titulo || arte || "", ...(foto && temOcr ? { titulo_da_arte: arte } : {}), texto: (p.caption || "").trim(),
    ...(foto || {}),
  });
}
if (!noticias.length) { aviso("Notícias: o Instagram não devolveu nenhum post. As notícias ficam como estavam."); process.exit(0); }

await writeFile(ARQ, JSON.stringify({ atualizado_em: new Date().toISOString(), conta: CONTA, noticias }, null, 1) + "\n");
// vídeos guardados de posts que saíram da lista são apagados
const usados = new Set(noticias.flatMap(n => [n, ...(n.itens || [])]).filter(n => n.video).map(n => n.video.split("/").pop()));
for (const f of await (await import("node:fs/promises")).readdir(new URL("noticias/vid/", raiz)))
  if (!usados.has(f)) await rm(new URL(`noticias/vid/${f}`, raiz), { force: true });
console.log(`Notícias: ${noticias.length} posts de @${CONTA}, ${noticias.filter(n => n.img).length} com imagem, ${noticias.filter(n => n.video || (n.itens || []).some(i => i.video)).length} com vídeo, ${noticias.filter(n => n.itens).length} carrosséis, ${noticias.filter(n => n.titulo_da_arte).length} com título lido da arte.`);
