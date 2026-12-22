// Único código do Worker site-gnarly. Só roda nos vídeos das notícias (/noticias/vid/*, ver "run_worker_first"
// no wrangler.jsonc); o resto do site é entregue direto, sem passar por aqui e sem contar na cota de pedidos.
// Motivo: os arquivos estáticos da Cloudflare não atendem pedido de "pedaço de arquivo" (cabeçalho Range),
// e o Safari do iPhone exige isso para tocar vídeo. Aqui o pedaço é cortado e devolvido com 206.
export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
    const range = request.headers.get("Range");
    const ida = new Headers();
    if (!range && request.headers.has("If-None-Match")) ida.set("If-None-Match", request.headers.get("If-None-Match"));
    const r = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: ida }));
    if (r.status !== 200) return r;
    const h = new Headers(r.headers);
    h.set("Accept-Ranges", "bytes");
    if (!range || request.method === "HEAD") return new Response(r.body, { status: 200, headers: h });
    const etag = r.headers.get("ETag"), ifRange = request.headers.get("If-Range");
    if (ifRange && ifRange !== etag) return new Response(r.body, { status: 200, headers: h });
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || (m[1] === "" && m[2] === "")) return new Response(r.body, { status: 200, headers: h });
    const dados = await r.arrayBuffer(), total = dados.byteLength;
    let ini, fim;
    if (m[1] === "") { ini = Math.max(0, total - Number(m[2])); fim = total - 1; }
    else { ini = Number(m[1]); fim = m[2] === "" ? total - 1 : Math.min(Number(m[2]), total - 1); }
    if (ini >= total || ini > fim) {
      h.set("Content-Range", "bytes */" + total); h.delete("Content-Length");
      return new Response(null, { status: 416, headers: h });
    }
    h.set("Content-Range", "bytes " + ini + "-" + fim + "/" + total);
    h.set("Content-Length", String(fim - ini + 1));
    return new Response(dados.slice(ini, fim + 1), { status: 206, headers: h });
  },
};
