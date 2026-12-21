/* App Gnarly: mostra as notificações. Não guarda página nenhuma: o site sempre vem da internet, atualizado.
   As páginas do bloco têm o próprio arquivo (bloco/sw.js), que cuida dos avisos do bloco. */
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });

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
/* aviso de verdade: ainda não ligado. Quando for, o texto chega aqui. */
self.addEventListener("push", function(e){
  var a = null; try { a = e.data ? e.data.json() : null; } catch (x) {}
  e.waitUntil(mostra(a || { titulo: "Gnarly Eventos", texto: "Tem novidade das festas. Toque para ver." }));
});
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  var url = destino(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(l){
    for (var i = 0; i < l.length; i++) { if ("focus" in l[i]) { if (l[i].navigate) l[i].navigate(url); return l[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
