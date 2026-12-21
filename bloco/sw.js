/* Notificações dos avisos do bloco. O "toque" chega sem texto; o texto vem do serviço dos avisos. */
var API = "https://aovivo.gnarlyeventos.com.br";
var RUAS = ["", "Rua Rui Barbosa", "Rua João Passalaqua", "Rua Santo Antônio", "Rua 13 de Maio", "Chegada no The Atro"];
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function(e){
  e.waitUntil(
    fetch(API + "/estado.json", {cache: "no-store"}).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(a){
      var titulo = "Bloco A Night To Remember", corpo = "Tem aviso novo do bloco. Toque para ver.";
      if(a && a.ativo && (a.selo || a.texto)){
        titulo = a.selo || titulo;
        corpo = (a.texto || "") + (a.onde >= 1 && a.onde <= 5 ? (a.texto ? " " : "") + "Agora: " + (a.onde_texto || RUAS[a.onde]) + "." : "");
      }
      return self.registration.showNotification(titulo, {body: corpo, icon: "icone-bloco.png", badge: "icone-bloco.png", tag: "bloco-aviso", renotify: true, data: {url: "https://gnarlyeventos.com.br/bloco/#aviso"}});
    })
  );
});
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "https://gnarlyeventos.com.br/bloco/#aviso";
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(function(l){
    for(var i = 0; i < l.length; i++){ if(l[i].url.indexOf("/bloco/") > -1 && "focus" in l[i]){ l[i].navigate && l[i].navigate(url); return l[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
