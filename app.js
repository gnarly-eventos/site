/* App Gnarly: cartão "Baixe o app" e "Avisos no celular", igual em todas as páginas, antes do campo da programação.
   Uso: <link rel="manifest" href="/manifest.json" crossorigin="use-credentials"> no <head> e
        <script src="https://gnarlyeventos.com.br/app.js?v=1" defer></script> antes do </body>.
   O app é o próprio site aberto em tela cheia (manifest.json); as notificações saem pelo app-sw.js.
   Para não mostrar numa página: <body data-sem-app>.
   PRÉVIA: os avisos ainda não saem de verdade. O botão ativa a permissão, guarda a cidade no aparelho e,
   no endereço de teste, mostra exemplos de como a notificação chega. */
(function(){
"use strict";
if (window.__gnarlyApp || document.body.hasAttribute("data-sem-app")) return; window.__gnarlyApp = 1;

var ua = navigator.userAgent || "";
var DENTRO = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\/|Twitter|Threads|Pinterest/i.test(ua);
var IOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
var ANDROID = /Android/i.test(ua);
var TESTE = /^teste\./.test(location.hostname) || location.hostname === "localhost" || location.hostname === "127.0.0.1";
function instalado(){ try { return navigator.standalone === true || matchMedia("(display-mode: standalone)").matches; } catch (e) { return false; } }
function podeAvisar(){ return "serviceWorker" in navigator && "Notification" in window; }

var CIDADES = ["São Paulo","Rio de Janeiro","Belo Horizonte","Americana","Baixada Santista","Balneário Camboriú","Belém","Brasília","Campinas","Curitiba","Florianópolis","Fortaleza","Goiânia","Juiz de Fora","Manaus","Maringá","Porto Alegre","Recife","Salvador","São José do Rio Preto","São Luís","Vila Velha"];
var OUTRA = "Outra cidade";
var pasta = (location.pathname.split("/").filter(Boolean)[0] || "inicio").toLowerCase();
if (pasta === "antr2k" && /nostalgias/i.test(location.hash)) pasta = "2000";
var DO_BLOCO = pasta === "bloco" || pasta === "carnaval";
/* por página: a frase e a cor de destaque */
var PG = {
  antr: ["A Night To Remember e as outras festas da Gnarly na tela do seu celular.", "#6a2bd9"],
  antr2k: ["A Night To Remember, Nostalgias 2000 e as outras festas da Gnarly na tela do seu celular.", "#6a2bd9"],
  "2000": ["Nostalgias 2000 e as outras festas da Gnarly na tela do seu celular.", "#e6007e"],
  michael: ["A Festa do Michael e as outras festas da Gnarly na tela do seu celular.", "#8a6d1f"],
  lovatic: ["A Lovatic e as outras festas da Gnarly na tela do seu celular.", "#c2185b"],
  harry: ["A Festa do Harry Styles e as outras festas da Gnarly na tela do seu celular.", "#1f7a4d"],
  bloco: ["O bloco e as festas da Gnarly na tela do seu celular.", "#d7382f"],
  carnaval: ["O bloco e as festas da Gnarly na tela do seu celular.", "#d7382f"]
};
var P = PG[pasta] || ["Ingressos, fotos e notícias das festas na tela do seu celular.", "#000CFF"];

function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function ev(acao, extra){ try { if (window.gtag) gtag("event", "app_gnarly", Object.assign({acao: acao, pagina: pasta}, extra || {})); } catch (e) {} }
function guarda(k, v){ try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
function le(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }

/* No iPhone, "Adicionar à Tela de Início" usa o ícone da página: aqui passa a ser sempre o do app. */
try {
  var toque = document.querySelectorAll('link[rel="apple-touch-icon"]');
  for (var i = 0; i < toque.length; i++) toque[i].href = "/icone-gnarly.png";
  if (!document.querySelector('meta[name="apple-mobile-web-app-title"]')) { var mt = document.createElement("meta"); mt.name = "apple-mobile-web-app-title"; mt.content = "Gnarly"; document.head.appendChild(mt); }
} catch (e) {}

var css = ".ga{box-sizing:border-box;max-width:560px;margin:28px auto;padding:0 14px;font-family:inherit;text-align:left}"
  + ".ga *{box-sizing:border-box}"
  + ".ga-caixa{background:#fff;color:#111;border:3px solid #111;border-radius:18px;padding:16px;box-shadow:0 5px 0 #111}"
  + ".ga-topo{display:flex;align-items:center;gap:12px}"
  + ".ga-topo img{flex:none;width:60px;height:60px;border-radius:14px;border:2px solid #111;display:block}"
  + ".ga h2{margin:0 0 3px;font:900 1.3rem/1.15 inherit;color:#111;text-transform:none;letter-spacing:0;text-shadow:none}"
  + ".ga h3{margin:0 0 3px;font:900 1.08rem/1.2 inherit;color:#111;text-transform:none;letter-spacing:0;text-shadow:none}"
  + ".ga p{margin:0;font-size:.98rem;line-height:1.4;color:#222}"
  + ".ga-bt{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:12px;padding:12px 14px;border:0;border-radius:12px;background:var(--ga-cor);color:#fff;font:inherit;font-weight:900;font-size:1rem;line-height:1.2;text-align:center;text-decoration:none;text-shadow:0 1px 0 rgba(0,0,0,.25);cursor:pointer}"
  + ".ga-bt:active{transform:translateY(2px)}.ga-bt[disabled]{opacity:.6}"
  + ".ga-bt.preto{background:#111}"
  + ".ga ol{margin:12px 0 0;padding:0;list-style:none;counter-reset:ga}"
  + ".ga ol li{position:relative;margin:0 0 8px;padding:9px 10px 9px 44px;border:2px solid #111;border-radius:12px;font-size:.98rem;line-height:1.35;font-weight:700;color:#111;counter-increment:ga}"
  + ".ga ol li::before{content:counter(ga);position:absolute;left:9px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:50%;background:var(--ga-cor);color:#fff;font-weight:900;font-size:.9rem;display:grid;place-items:center}"
  + ".ga ol svg{width:20px;height:20px;vertical-align:-4px;margin:0 2px}"
  + ".ga-nota{margin-top:10px!important;font-size:.86rem!important;color:#444!important}"
  + ".ga-ok{margin-top:10px!important;font-weight:800;color:#0b6b2e!important}"
  + ".ga-erro{margin-top:10px!important;font-weight:800;color:#b00020!important}"
  + ".ga-av{margin-top:16px;padding-top:14px;border-top:2px dashed #111}"
  + ".ga-av.so{margin-top:0;padding-top:0;border-top:0}"
  + ".ga label{display:block;font-weight:800;font-size:.84rem;margin:11px 0 5px;color:#111}"
  + ".ga select{display:block;width:100%;font:inherit;font-size:16px;font-weight:600;padding:11px 12px;border:2px solid #111;border-radius:10px;background:#fff;color:#111;appearance:auto}"
  + ".ga-lk{margin:8px 0 0;padding:6px 0;border:0;background:none;color:#111;font:inherit;font-weight:800;font-size:.9rem;text-decoration:underline;cursor:pointer}"
  + ".ga-ex{margin-top:14px;padding:12px;border-radius:12px;background:#f1f1f4}"
  + ".ga-ex b{display:block;font-size:.84rem;color:#111}"
  + ".ga-ex .ga-bt{min-height:44px;margin-top:8px;font-size:.92rem}"
  + "@media print{.ga{display:none}}";
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

var SETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

var sec = document.createElement("section");
sec.className = "ga"; sec.id = "app-gnarly"; sec.style.setProperty("--ga-cor", P[1]); sec.setAttribute("aria-label", "App Gnarly");
var caixa = document.createElement("div"); caixa.className = "ga-caixa"; sec.appendChild(caixa);
var antes = document.querySelector("#programacao") || document.querySelector("footer") || document.querySelector(".legal");
if (antes && antes.parentNode) antes.parentNode.insertBefore(sec, antes); else document.body.appendChild(sec);

/* ---------- instalar ---------- */
var pedido = null; /* o convite do Android (Chrome), guardado até a pessoa tocar no botão */
window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); pedido = e; });
window.addEventListener("appinstalled", function(){ ev("instalou"); guarda("gnarly_app", "1"); pinta(); });

function foraDoApp(){
  var u = location.host + location.pathname;
  if (ANDROID) return "intent://" + u + "#Intent;scheme=https;S.browser_fallback_url=" + encodeURIComponent("https://" + u) + ";end";
  if (IOS) return "x-safari-https://" + u;
  return "";
}
function blocoInstalar(){
  var topo = '<div class="ga-topo"><img src="/app-icone-192.png" alt="" width="60" height="60"><div><h2>Baixe o app Gnarly</h2><p>' + esc(P[0]) + '</p></div></div>';
  if (DENTRO) {
    var link = foraDoApp();
    return topo + '<p class="ga-nota">Daqui de dentro não dá para instalar. Abra no navegador do celular:</p>'
      + (link ? '<a class="ga-bt" data-a="navegador" href="' + esc(link) + '">Abrir no navegador</a>' : '');
  }
  if (IOS) {
    return topo + '<ol><li>Toque em ' + SETA + ' <b>Compartilhar</b></li><li>Escolha <b>Adicionar à Tela de Início</b></li><li>Toque em <b>Adicionar</b></li></ol>';
  }
  return topo + '<button type="button" class="ga-bt" data-a="instalar">Instalar o app</button><p class="ga-nota" data-dica hidden></p>';
}

/* ---------- avisos ---------- */
function cidadeSalva(){ return le("gnarly_avisos_cidade") || ""; }
function avisosLigados(){ try { return !!cidadeSalva() && Notification.permission === "granted"; } catch (e) { return false; } }
function opcoes(sel){
  return CIDADES.concat([OUTRA]).map(function(c){ return '<option' + (c === sel ? " selected" : "") + '>' + esc(c) + '</option>'; }).join("");
}
function blocoAvisos(so){
  var h = '<div class="ga-av' + (so ? " so" : "") + '"><h3>Avisos no celular</h3>';
  if (avisosLigados()) {
    var c = cidadeSalva();
    h += '<p class="ga-ok">' + (c === OUTRA ? "Avisos ativados." : "Avisos ativados para " + esc(c) + ".") + '</p>'
      + '<button type="button" class="ga-lk" data-a="trocar">Trocar a cidade</button>';
    if (TESTE) h += '<div class="ga-ex"><b>Só no teste: veja como cada aviso chega</b>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="nova">Festa nova na cidade</button>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="nacional">Aviso nacional</button>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="vespera">Véspera da festa</button>'
      + '<p class="ga-nota">Os avisos de verdade ainda não estão ligados.</p></div>';
    return h + '</div>';
  }
  h += '<p>Festa nova na sua cidade e lembrete quando a data chegar.</p>';
  if (DENTRO) return h + '<p class="ga-nota">Os avisos também só funcionam no navegador do celular.</p></div>';
  if (IOS && !instalado()) return h + '<p class="ga-nota">No iPhone, os avisos funcionam depois de instalar o app.</p></div>';
  if (!podeAvisar()) return h + '<p class="ga-nota">Este navegador não recebe avisos.</p></div>';
  var negado = false; try { negado = Notification.permission === "denied"; } catch (e) {}
  if (negado) return h + '<p class="ga-erro">Os avisos estão bloqueados neste navegador. Libere as notificações deste site nas configurações.</p></div>';
  return h + '<label for="ga-cidade">Sua cidade</label><select id="ga-cidade">' + opcoes(cidadeSalva() || sugerida || "São Paulo") + '</select>'
    + '<button type="button" class="ga-bt" data-a="avisos">Ativar avisos</button><p class="ga-erro" data-erro hidden></p></div>';
}

/* cidade sugerida pela conexão (mesmo serviço do campo da programação) */
var sugerida = "";
function sugere(){
  if (cidadeSalva()) return;
  fetch("https://cupons.gnarlyeventos.com.br/onde").then(function(r){ return r.json(); }).then(function(j){
    var c = j && j.cidade || ""; if (CIDADES.indexOf(c) < 0) return;
    sugerida = c; var s = sec.querySelector("#ga-cidade"); if (s && !s.dataset.mexeu) s.value = c;
  }).catch(function(){});
}

var registro = null;
function registra(){ return registro || (registro = navigator.serviceWorker.register("/app-sw.js", {scope: "/"}).then(function(){ return navigator.serviceWorker.ready; })); }
function exemplo(aviso){
  return registra().then(function(reg){
    var sw = reg.active || reg.waiting || reg.installing; if (!sw) throw new Error("sem app-sw");
    sw.postMessage({tipo: "exemplo", aviso: aviso});
  });
}
function ativar(bt){
  var s = sec.querySelector("#ga-cidade"), cidade = s ? s.value : "", erro = sec.querySelector("[data-erro]");
  bt.disabled = true; bt.textContent = "Ativando…";
  var falha = function(t){ bt.disabled = false; bt.textContent = "Ativar avisos"; if (erro) { erro.textContent = t; erro.hidden = false; } };
  Promise.resolve(Notification.requestPermission()).then(function(p){
    if (p === "denied") { pinta(); return; }
    if (p !== "granted") { falha("Para receber, toque em Permitir quando o celular perguntar."); return; }
    return registra().then(function(){
      guarda("gnarly_avisos_cidade", cidade); ev("avisos", {cidade: cidade}); pinta();
      return exemplo({titulo: "Avisos ativados", texto: cidade === OUTRA ? "Você vai saber das novidades das festas por aqui." : "Você vai saber das festas em " + cidade + " por aqui.", tag: "gnarly-ok", url: "/"});
    });
  }).catch(function(){ falha("Não deu para ativar agora. Tente de novo."); });
}

/* exemplos da prévia: usa uma festa de verdade da agenda, de preferência na cidade escolhida */
var FONTES = [["antr2k", ""], ["michael", "Festa do Michael Jackson"], ["lovatic", "Lovatic Experience"], ["harry", "Festa do Harry Styles"]];
function proxima(cidade){
  return Promise.all(FONTES.map(function(f){
    return fetch("/" + f[0] + "/eventos.json", {cache: "no-store"}).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(j){
      return ((j && j.eventos) || []).map(function(e){ e._pasta = f[0]; e._festa = f[1] || (/nostalgias/i.test(e.nome || "") ? "Nostalgias 2000" : "A Night To Remember"); return e; });
    });
  })).then(function(l){
    var agora = Date.now(), todos = [].concat.apply([], l).filter(function(e){ return !e.cancelado && Date.parse(e.inicio) > agora; });
    todos.sort(function(a, b){ return Date.parse(a.inicio) - Date.parse(b.inicio); });
    var daCidade = todos.filter(function(e){ return e.cidade === cidade; });
    return daCidade[0] || todos[0] || null;
  });
}
function quando(iso){
  var d = new Date(iso), f = function(o){ return new Intl.DateTimeFormat("pt-BR", Object.assign({timeZone: "America/Sao_Paulo"}, o)).format(d); };
  return {dia: f({weekday: "short"}).replace(".", "") + ", " + f({day: "2-digit", month: "2-digit"}), hora: f({hour: "2-digit", minute: "2-digit"}).replace(":", "h").replace("h00", "h")};
}
function mostraExemplo(tipo, bt){
  var antes = bt.textContent; bt.disabled = true;
  var fim = function(){ bt.disabled = false; bt.textContent = antes; };
  if (tipo === "nacional") {
    return exemplo({titulo: "Bloco A Night To Remember", texto: "Segunda de Carnaval, 08/02, em São Paulo. Na rua e gratuito.", tag: "gnarly-nacional", url: "/bloco/"}).then(fim, fim);
  }
  proxima(cidadeSalva()).then(function(e){
    if (!e) return exemplo({titulo: "Gnarly Eventos", texto: "Sem festa na agenda para mostrar de exemplo.", tag: "gnarly-ex", url: "/"});
    var q = quando(e.inicio), local = (e.local || "").trim(), url = "/" + (e._pasta === "antr2k" && e._festa === "A Night To Remember" ? "antr" : e._pasta) + "/";
    if (tipo === "nova") return exemplo({titulo: "Festa nova em " + e.cidade, texto: e._festa + ", " + q.dia + (local ? ", " + local : "") + ". Ingressos no Sympla.", tag: "gnarly-nova", url: url});
    return exemplo({titulo: "É amanhã em " + e.cidade, texto: e._festa + (local ? ", " + local : "") + ", às " + q.hora + ".", tag: "gnarly-vespera", url: url});
  }).then(fim, fim);
}

/* ---------- monta ---------- */
function pinta(){
  var h = "";
  if (instalado()) h = DO_BLOCO ? "" : blocoAvisos(true);
  else h = blocoInstalar() + (DO_BLOCO ? "" : blocoAvisos(false));
  sec.hidden = !h; caixa.innerHTML = h;
}
sec.addEventListener("change", function(e){ if (e.target.id === "ga-cidade") e.target.dataset.mexeu = "1"; });
sec.addEventListener("click", function(e){
  var b = e.target.closest ? e.target.closest("[data-a]") : null; if (!b) return;
  var a = b.getAttribute("data-a");
  if (a === "navegador") { ev("abrir_navegador"); return; }
  if (a === "instalar") {
    ev("instalar_toque");
    if (pedido) {
      var p = pedido; pedido = null; p.prompt();
      if (p.userChoice) p.userChoice.then(function(r){ ev(r && r.outcome === "accepted" ? "instalar_aceitou" : "instalar_recusou"); });
      return;
    }
    var d = sec.querySelector("[data-dica]");
    if (d) { d.hidden = false; d.textContent = ANDROID ? "Abra o menu do navegador (os três pontinhos) e toque em Instalar app ou Adicionar à tela inicial." : "Abra gnarlyeventos.com.br no navegador do celular para instalar."; }
    return;
  }
  if (a === "avisos") return ativar(b);
  if (a === "trocar") { sugerida = cidadeSalva() || sugerida; guarda("gnarly_avisos_cidade", null); pinta(); return; }
  if (a === "ex") return mostraExemplo(b.getAttribute("data-ex"), b);
});
pinta(); if (!DO_BLOCO) sugere();
try { matchMedia("(display-mode: standalone)").addEventListener("change", pinta); } catch (e) {}
if (instalado()) ev("aberto_pelo_app");
})();
