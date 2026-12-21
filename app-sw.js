/* App Gnarly: mostra as notificações e a tela "Sem internet". Não guarda página nenhuma: o site sempre vem da internet, atualizado.
   Só a logo fica guardada, para a tela "Sem internet".
   As páginas do bloco têm o próprio arquivo (bloco/sw.js), que cuida dos avisos do bloco. */
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(GUARDA).then(function(c){ return c.add(LOGO); }).catch(function(){}));
});
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });

var GUARDA = "gnarly-app-1", LOGO = "/gnarly.svg";
/* página que não abriu por falta de internet */
var SEM_INTERNET = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#000CFF"><title>Sem internet</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px 16px;background:#000CFF;color:#111;font:17px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main{width:100%;max-width:400px;text-align:center}img{display:block;width:70%;height:auto;margin:0 auto 20px}div{padding:20px 18px;border:3px solid #0A0A0A;border-radius:18px;background:#fff;box-shadow:5px 5px 0 #0A0A0A}h1{margin:0 0 6px;font-size:1.5rem;font-weight:900}p{margin:0}button{width:100%;min-height:54px;margin-top:16px;border:3px solid #0A0A0A;border-radius:14px;background:#000CFF;color:#fff;font:inherit;font-weight:900;box-shadow:3px 3px 0 #0A0A0A}</style></head><body><main><img src="/gnarly.svg" alt="Gnarly Eventos" width="2608" height="1352"><div><h1>Sem internet</h1><p>Confira o Wi-Fi ou os dados do celular.</p><button type="button" onclick="location.reload()">Tentar de novo</button></div></main><script>addEventListener("online",function(){location.reload()})</scr' + 'ipt></body></html>';
self.addEventListener("fetch", function(e){
  var r = e.request; if (r.method !== "GET") return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).catch(function(){ return new Response(SEM_INTERNET, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }); }));
  } else if (r.url === self.location.origin + LOGO) {
    e.respondWith(fetch(r).catch(function(){ return caches.match(LOGO).then(function(g){ return g || Response.error(); }); }));
  }
});

var ICONE = "/app-icone-192.png", SELO = "/app-selo.png";
function limpa(s, n){ return String(s == null ? "" : s).slice(0, n); }
/* só abre endereço do próprio site */
function destino(u){
  try { var x = new URL(u || "/", self.location.origin); return x.origin === self.location.origin ? x.href : self.location.origin + "/"; }
  catch (e) { return self.location.origin + "/"; }
}
function mostra(a){
  a = a || {};
  return self.registration.showNotification(limpa(a.titulo, 60) || "Gnarly Eventos", {
    body: limpa(a.texto, 180), icon: ICONE, badge: SELO, tag: limpa(a.tag, 40) || "gnarly", renotify: true,
    data: { url: destino(a.url) }
  });
}
/* aviso de exemplo pedido pela própria página (prévia) */
self.addEventListener("message", function(e){
  if (e.data && e.data.tipo === "exemplo") e.waitUntil(mostra(e.data.aviso));
});
/* aviso de verdade, mandado pelo serviço avisos-gnarly */
self.addEventListener("push", function(e){
  var a = null; try { a = e.data ? e.data.json() : null; } catch (x) {}
  e.waitUntil(mostra(a || { titulo: "Gnarly Eventos", texto: "Tem novidade das festas. Toque para ver." }));
});
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  var url = destino(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(l){
    var abre = function(){ return self.clients.openWindow(url); };
    /* página cuidada por outro arquivo (as do bloco) recusa a troca de endereço: nesse caso, abre a certa */
    for (var i = 0; i < l.length; i++) { if (l[i].navigate && "focus" in l[i]) return l[i].navigate(url).then(function(j){ return j ? j.focus() : abre(); }).catch(abre); }
    return abre();
  }));
});
