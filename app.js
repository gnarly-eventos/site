/* App Gnarly: cartão "Baixe o app" e "Avisos no celular", igual em todas as páginas, antes do campo da programação.
   Uso: <link rel="manifest" href="/manifest.json" crossorigin="use-credentials"> no <head> e
        <script src="https://gnarlyeventos.com.br/app.js?v=1" defer></script> antes do </body>.
   O app é o próprio site aberto em tela cheia (manifest.json); as notificações saem pelo app-sw.js.
   Para não mostrar numa página: <body data-sem-app>.
   Com o app instalado, na primeira vez abre a tela de boas-vindas (cidade, festas, avisos; nome e e-mail opcionais).
   No teste, ?boasvindas=1 abre essa tela em qualquer navegador.
   Avisos: "Ativar avisos" pede a permissão e inscreve o aparelho no serviço avisos-gnarly (endereço de notificação,
   cidade, festas e opção de notícias). Quem manda os avisos é o Caio, em /avisos/controle/. "Parar de receber avisos"
   apaga o aparelho de lá. No endereço de teste aparecem exemplos de como cada notificação chega. */
(function(){
"use strict";
if (window.__gnarlyApp || document.body.hasAttribute("data-sem-app")) return; window.__gnarlyApp = 1;

var ua = navigator.userAgent || "";
var IOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
/* navegador de dentro de outro app: os conhecidos pelo nome e, no iPhone, qualquer um que não se apresente como navegador (sem "Safari/") */
var DENTRO = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\/|Twitter|Threads|Pinterest|WhatsApp|LinkedInApp|GSA\//i.test(ua)
  || (IOS && !/Safari\//i.test(ua) && !instalado());
/* iPhone: Chrome, Firefox, Edge etc. (os passos são os do Safari, então a pessoa abre lá antes) */
var OUTRO_IOS = IOS && !DENTRO && /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|YaBrowser/i.test(ua);
/* do Safari 26 em diante a barra vem com os três pontinhos; antes, o Compartilhar fica direto na barra. O número do iOS no
   userAgent ficou congelado em 18, por isso a conta é pelo Version/. iPad: a barra fica no alto. */
var SAFARI = +((/Version\/(\d+)/.exec(ua) || [])[1] || 0);
var IPAD = IOS && !/iPhone|iPod/i.test(ua);
var ANDROID = /Android/i.test(ua);
var TESTE = /^teste\./.test(location.hostname) || location.hostname === "localhost" || location.hostname === "127.0.0.1";
function instalado(){ try { return navigator.standalone === true || matchMedia("(display-mode: standalone)").matches; } catch (e) { return false; } }
function podeAvisar(){ return "serviceWorker" in navigator && "Notification" in window; }

var CIDADES = ["São Paulo","Rio de Janeiro","Belo Horizonte","Americana","Baixada Santista","Balneário Camboriú","Belém","Brasília","Campinas","Curitiba","Florianópolis","Fortaleza","Goiânia","Juiz de Fora","Manaus","Maringá","Porto Alegre","Recife","Salvador","São José do Rio Preto","São Luís","Vila Velha"];
var OUTRA = "Outra cidade";
/* <body data-pasta="antr"> faz a página valer como a daquela festa (ex.: promoção de Natal por festa) */
var pasta = (document.body.getAttribute("data-pasta") || location.pathname.split("/").filter(Boolean)[0] || "inicio").toLowerCase();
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
  + ".ga ol small{display:block;margin-top:2px;font-size:.82rem;font-weight:500;color:#444}"
  + "html.ga-instalando .cp-flut,html.ga-instalando .cp-menu,html.ga-instalando .flut[data-compartilhar]{visibility:hidden!important;pointer-events:none!important}"
  + ".ga-barra{display:block;margin:8px 0 6px;padding:3px 6px;border-radius:14px;background:#dcdce1}.ga .ga-barra svg{display:block;width:100%;height:auto;margin:0;overflow:visible}"
  + ".ga-alvo{fill:var(--ga-cor)}.ga-anel{fill:none;stroke:var(--ga-cor);stroke-width:3;transform-box:fill-box;transform-origin:center;animation:ga-anel 1.6s ease-out infinite}@keyframes ga-anel{from{transform:scale(.9);opacity:.9}to{transform:scale(1.35);opacity:0}}@media (prefers-reduced-motion:reduce){.ga-anel{animation:none}}"
  + ".ga-abre{display:inline-block;padding:10px 4px;font-weight:800;color:#111!important;text-decoration:underline}"
  + ".ga-nota{margin-top:10px!important;font-size:.86rem!important;color:#444!important}"
  + ".ga-ok{margin-top:10px!important;font-weight:800;color:#0b6b2e!important}"
  + ".ga-erro{margin-top:10px!important;font-weight:800;color:#b00020!important}"
  + ".ga-av{margin-top:16px;padding-top:14px;border-top:2px dashed #111}"
  + ".ga-av.so{margin-top:0;padding-top:0;border-top:0}"
  + ".ga label{display:block;font-weight:800;font-size:.84rem;margin:11px 0 5px;color:#111}"
  + ".ga select{display:block;width:100%;font:inherit;font-size:16px;font-weight:600;padding:11px 12px;border:2px solid #111;border-radius:10px;background:#fff;color:#111;appearance:auto}"
  + ".ga-lk{margin:8px 0 0;padding:6px 0;border:0;background:none;color:#111;font:inherit;font-weight:800;font-size:.9rem;text-decoration:underline;cursor:pointer}"
  + ".ga-lk{display:block}.ga-parar{color:#b00020}"
  + ".ga-todas{margin-top:16px;padding-top:16px;border-top:2px dashed #111}"
  /* botão da Gnarly no estilo da logo: azul, contorno branco e preto, sombra dura, retícula e brilhos piscando */
  + ".ga-gnarly{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;width:calc(100% - 11px);min-height:78px;margin:3px 8px 8px 3px;padding:10px 12px;overflow:hidden;border:3px solid #fff;border-radius:18px;background-color:#000CFF;background-image:radial-gradient(rgba(255,255,255,.2) 1.4px,transparent 1.6px);background-size:11px 11px;box-shadow:0 0 0 3px #0A0A0A,5px 5px 0 3px #0A0A0A;color:#fff;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:transform .1s,box-shadow .1s}"
  + ".ga-gnarly:active{transform:translate(3px,3px);box-shadow:0 0 0 3px #0A0A0A,2px 2px 0 3px #0A0A0A}"
  + ".ga-gnarly img{flex:none;width:clamp(84px,37%,132px);height:auto;display:block;filter:drop-shadow(2px 2px 0 rgba(0,0,0,.35))}"
  + ".ga-gnarly span{flex:1;text-align:right;min-width:0;font:italic 900 clamp(.8rem,4.1vw,1.08rem)/1.05 Archivo,Inter,system-ui,sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:.01em;text-shadow:2px 2px 0 #0A0A0A}"
  + ".ga-gnarly b{display:inline-grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:#fff;color:#000CFF;border:2px solid #0A0A0A;font:900 1.3rem/1 system-ui,sans-serif;padding-bottom:3px}"
  + ".ga-gnarly::before,.ga-gnarly::after{content:\"\";position:absolute;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:ga-pisca 1.8s ease-in-out infinite}"
  + ".ga-gnarly::before{width:18px;height:18px;left:38%;top:8px}"
  + ".ga-gnarly::after{width:12px;height:12px;right:58px;bottom:7px;animation-delay:.9s}"
  + "@keyframes ga-pisca{0%,100%{transform:scale(.35) rotate(0);opacity:.25}50%{transform:scale(1) rotate(45deg);opacity:1}}"
  + "@media (prefers-reduced-motion:reduce){.ga-gnarly::before,.ga-gnarly::after{animation:none}}"
  + ".ga-casa{position:fixed;z-index:25;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px) + var(--cp-sobe,0px));width:56px;height:56px;display:grid;place-items:center;border:2px solid rgba(255,255,255,.85);border-radius:50%;background:#000CFF;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.35);opacity:.94;-webkit-tap-highlight-color:transparent;transition:bottom .25s,transform .12s}"
  + ".ga-casa:active{transform:scale(.92)}.ga-casa svg{width:27px;height:27px;display:block}"
  + ".ga-topo-bt{display:flex;align-items:center;justify-content:center;gap:8px;width:max-content;max-width:100%;min-height:46px;margin:0 auto 14px;padding:8px 18px;border:3px solid #0A0A0A;border-radius:999px;background:#FFD400;color:#0A0A0A;font:inherit;font-weight:900;font-size:1rem;line-height:1.2;box-shadow:3px 3px 0 #0A0A0A;cursor:pointer;-webkit-tap-highlight-color:transparent}"
  + ".ga-topo-bt:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0A0A0A}.ga-topo-bt svg{flex:none;width:21px;height:21px}"
  + "@media print{.ga-casa,.ga-topo-bt{display:none}}"
  + ".ga-ex{margin-top:14px;padding:12px;border-radius:12px;background:#f1f1f4}"
  + ".ga-ex b{display:block;font-size:.84rem;color:#111}"
  + ".ga-ex .ga-bt{min-height:44px;margin-top:8px;font-size:.92rem}"
  + ".ga-ck{display:flex!important;align-items:flex-start;gap:10px;margin:12px 0 0!important;padding:10px 12px;border:2px solid #111;border-radius:12px;font-weight:800!important;font-size:.95rem!important;line-height:1.3;color:#111;cursor:pointer}"
  + ".ga-ck input{flex:none;width:22px;height:22px;margin:0;accent-color:var(--ga-cor);background:#fff}"
  + ".ga-ck small{display:block;font-weight:600;font-size:.82rem;color:#444}"
  + ".gb{position:fixed;inset:0;z-index:2147482000;overflow:auto;-webkit-overflow-scrolling:touch;background:#000CFF;color:#111;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;--ga-cor:#000CFF;padding:calc(18px + env(safe-area-inset-top,0px)) 14px calc(110px + env(safe-area-inset-bottom,0px))}"
  + ".gb *{box-sizing:border-box}.gb [hidden]{display:none!important}.gb,.ga{color-scheme:light}"
  + ".gb-in{max-width:480px;margin:0 auto}"
  + ".gb-logo{display:block;width:min(62%,230px);height:auto;margin:0 auto 14px}"
  + ".gb-caixa{background:#fff;border:3px solid #0A0A0A;border-radius:18px;padding:18px 16px 16px;box-shadow:5px 5px 0 #0A0A0A}"
  + ".gb h2{margin:0 0 4px;font:italic 900 1.45rem/1.1 Archivo,Inter,system-ui,sans-serif;font-stretch:125%;text-transform:uppercase;color:#0A0A0A;letter-spacing:0;text-shadow:none}"
  + ".gb p{margin:0;font-size:.98rem;line-height:1.4;color:#222}"
  + ".gb label.gb-r,.gb .gb-r{display:block;font-weight:800;font-size:.86rem;margin:14px 0 6px;color:#111}"
  + ".gb select,.gb input[type=text],.gb input[type=email]{display:block;width:100%;font:inherit;font-size:16px;font-weight:600;padding:11px 12px;border:2px solid #111;border-radius:10px;background:#fff;color:#111;appearance:auto}"
  + ".gb-chips{display:flex;flex-wrap:wrap;gap:7px}"
  + ".gb-chips button{font:inherit;font-weight:800;font-size:.88rem;padding:9px 13px;border:2px solid #111;border-radius:999px;background:#fff;color:#111;cursor:pointer}"
  + ".gb-chips button[aria-pressed=true]{background:#000CFF;border-color:#000CFF;color:#fff}"
  + ".gb .ga-ck{margin-top:8px!important}"
  + ".gb details{margin-top:14px;border:2px dashed #111;border-radius:12px;padding:10px 12px}"
  + ".gb summary{font-weight:800;font-size:.92rem;cursor:pointer;color:#111}"
  + ".gb details .gb-r{margin-top:10px}"
  + ".gb-nota{margin-top:10px!important;font-size:.82rem!important;color:#444!important}.gb-nota a{color:#111;font-weight:800}"
  + ".gb-erro{margin-top:12px!important;font-weight:800;color:#b00020!important}"
  + ".gb-ok{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin-top:14px;padding:12px 14px;border:3px solid #0A0A0A;border-radius:14px;background:#000CFF;color:#fff;font:inherit;font-weight:900;font-size:1.05rem;box-shadow:3px 3px 0 #0A0A0A;cursor:pointer}"
  + ".gb-ok:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0A0A0A}.gb-ok[disabled]{opacity:.6}"
  + ".gb-depois{display:block;width:100%;margin:12px 0 0;padding:12px;border:0;background:none;color:#fff;font:inherit;font-weight:800;font-size:.98rem;text-decoration:underline;cursor:pointer}"
  + ".gb.gf{display:grid;place-items:center;background:rgba(0,0,0,.72);padding:calc(16px + env(safe-area-inset-top,0px)) 14px calc(16px + env(safe-area-inset-bottom,0px))}"
  + ".gf .gb-in{width:100%;max-width:420px}.gf .gb-ok{text-decoration:none;text-align:center}"
  + "html.gb-aberta,html.gb-aberta body{overflow:hidden!important}"
  + "@media print{.ga,.gb{display:none}}";
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* desenho genérico da barra de baixo, com o botão certo em destaque: três pontinhos (Safari 26 em diante) ou Compartilhar no meio (antes) */
function barra(nova){
  var t = 'fill="none" stroke="#555" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  var cx = nova ? 218 : 120;
  return '<span class="ga-barra" aria-hidden="true"><svg viewBox="0 0 240 44">'
    + (nova ? '<circle cx="22" cy="22" r="15" fill="#fff"/><path d="M25 15l-7 7 7 7" ' + t + '/><rect x="44" y="7" width="148" height="30" rx="15" fill="#fff"/><text x="118" y="26.5" text-anchor="middle" font-size="11" font-weight="600" fill="#555">gnarlyeventos.com.br</text>'
      : '<path d="M26 15l-7 7 7 7M69 15l7 7-7 7M161 15c4-2 7-2 9 1v14c-2-3-5-3-9-1zM179 15c-4-2-7-2-9 1v14c2-3 5-3 9-1zM212 18h11v11h-11zM216 14h11v11" ' + t + '/>')
    + '<circle class="ga-anel" cx="' + cx + '" cy="22" r="17"/><circle cx="' + cx + '" cy="22" r="15" class="ga-alvo"/>'
    + (nova ? '<g fill="#fff"><circle cx="211" cy="22" r="2.2"/><circle cx="218" cy="22" r="2.2"/><circle cx="225" cy="22" r="2.2"/></g>'
      : '<path d="M120 24V13M116 17l4-4 4 4M114 21v8h12v-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')
    + '</svg></span>';
}
var SETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

var sec = document.createElement("section");
sec.className = "ga"; sec.id = "app-gnarly"; sec.style.setProperty("--ga-cor", P[1]); sec.setAttribute("aria-label", "App Gnarly");
var caixa = document.createElement("div"); caixa.className = "ga-caixa"; sec.appendChild(caixa);
var antes = document.querySelector("#programacao") || document.querySelector("footer") || document.querySelector(".legal");
if (antes && antes.parentNode) antes.parentNode.insertBefore(sec, antes); else document.body.appendChild(sec);
/* gnarly.cc/app chega com #app-gnarly: o cartão entra depois de a página abrir, então a rolagem é feita aqui */
if (location.hash === "#app-gnarly") setTimeout(function(){ try { sec.scrollIntoView({block:"start"}); } catch (e) {} }, 700);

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
    /* iPhone: a janela do Instagram (e de outros apps) não instala; a pessoa abre no Safari antes. Android fica como estava. */
    var onde = IOS ? (/Instagram/i.test(ua) ? "Você está no navegador do Instagram, que não instala o app. Abra no Safari antes:" : "Você abriu o link por dentro de outro app, que não instala o app. Abra no Safari antes:")
      : "Daqui de dentro não dá para instalar. Abra no navegador do celular:";
    return topo + '<p class="ga-nota">' + onde + '</p>'
      + (link ? '<a class="ga-bt" data-a="navegador" href="' + esc(link) + '">' + (IOS ? 'Abrir no Safari' : 'Abrir no navegador') + '</a>' : '');
  }
  if (OUTRO_IOS) return topo + '<p class="ga-nota">No iPhone, o app é instalado pelo Safari. Abra esta página lá:</p>'
    + '<a class="ga-bt" data-a="navegador" href="' + esc(foraDoApp()) + '">Abrir no Safari</a>';
  if (IOS) {
    /* o botão verde da página (compartilhar.js) tem o mesmo desenho do Compartilhar do Safari e abre uma tela sem "Adicionar à Tela de Início":
       os passos dizem que o botão é o do Safari, e o verde some enquanto esta parte está na tela (ver escondeVerde).
       A janela que alguns apps abrem é igual ao Safari por fora e também não tem a opção: por isso a saída para o Safari fica à mão. */
    var fim = '<li>Toque em <b>Adicionar à Tela de Início</b><small>Role a lista para baixo. Se não achar, toque em Ver Mais. Depois é só confirmar em Adicionar.</small></li></ol>';
    var naoVerde = '<small>É o botão do próprio Safari, não o verde do site.';
    var passos;
    if (IPAD) passos = '<ol><li>No alto da tela, na barra do Safari, toque em ' + SETA + ' <b>Compartilhar</b>' + naoVerde + '</small></li>' + fim;
    else if (SAFARI && SAFARI < 26) passos = '<ol><li>Na barra de baixo do Safari, toque em ' + SETA + ' <b>Compartilhar</b>' + barra(false) + naoVerde + ' A barra sumiu? Role um pouco para cima.</small></li>' + fim;
    else passos = '<ol><li>Na barra de baixo do Safari, toque nos <b>três pontinhos</b>' + barra(true) + naoVerde + ' Não apareceram? Role um pouco para cima.</small></li>'
      + '<li>Toque em ' + SETA + ' <b>Compartilhar</b><small>Se ele já aparece na barra do Safari, toque direto nele.</small></li>' + fim;
    return '<div data-instalar>' + topo
      + '<p class="ga-nota">Não é download da App Store: é um atalho na Tela de Início que abre como aplicativo.</p>' + passos
      + '<p class="ga-nota">Não está no Safari? <a class="ga-abre" data-a="navegador" href="' + esc(foraDoApp()) + '">Abrir no Safari</a></p></div>';
  }
  return topo + '<button type="button" class="ga-bt" data-a="instalar">Instalar o app</button><p class="ga-nota" data-dica hidden></p>';
}

/* dentro do app: em que página ele abre, com o botão para mudar */
function nomeInicio(){ var v = inicioSalvo(); for (var i = 0; i < FESTAS.length; i++) if (FESTAS[i][0] === v) return FESTAS[i][1]; return "Gnarly (todas as festas)"; }
function blocoApp(){
  return '<div class="ga-topo"><img src="/app-icone-192.png" alt="" width="60" height="60"><div><h2>App Gnarly</h2><p>Abre em <b>' + esc(nomeInicio()) + '</b>.</p></div></div>'
    + '<button type="button" class="ga-bt preto" data-a="ola">Mudar abertura, cidade e festas</button>';
}
/* nas páginas das festas, do bloco e das notícias: caminho para a página da Gnarly */
function blocoTodas(){
  return pasta === "inicio" ? "" : '<div class="ga-todas"><a class="ga-gnarly" data-a="gnarly" href="/" aria-label="Todas as festas da Gnarly"><img src="/gnarly.svg" alt="" width="2608" height="1352"><span>Todas as festas</span><b aria-hidden="true">›</b></a></div>';
}

/* ---------- avisos ---------- */
var FESTAS = [["antr","A Night To Remember"],["nostalgias","Nostalgias 2000"],["michael","Festa do Michael"],["lovatic","Lovatic"],["harry","Harry Styles"]];
function cidadeSalva(){ return le("gnarly_avisos_cidade") || ""; }
function querNoticias(){ return le("gnarly_avisos_noticias") === "1"; }
function festasSalvas(){ var v = le("gnarly_festas"); return v ? v.split(",") : []; }
/* página em que o app abre ao tocar no ícone (a troca acontece num script curto no <head> da página inicial) */
var INICIOS = {antr: "/antr/", nostalgias: "/antr2k/#nostalgias", michael: "/michael/", lovatic: "/lovatic/", harry: "/harry/"};
var DA_PASTA = {antr: "antr", "2000": "nostalgias", michael: "michael", lovatic: "lovatic", harry: "harry"};
function inicioSalvo(){ var v = le("gnarly_app_inicio") || ""; return INICIOS[v] ? v : ""; }
function caixaNoticias(marcada){ return '<label class="ga-ck"><input type="checkbox" data-noticias' + (marcada ? " checked" : "") + '><span>Notícias<small>No máximo uma por dia.</small></span></label>'; }
function bloqueado(){ try { return Notification.permission === "denied"; } catch (e) { return false; } }
function avisosLigados(){ try { return !!cidadeSalva() && Notification.permission === "granted"; } catch (e) { return false; } }
function opcoes(sel){
  return CIDADES.concat([OUTRA]).map(function(c){ return '<option' + (c === sel ? " selected" : "") + '>' + esc(c) + '</option>'; }).join("");
}
function blocoAvisos(so){
  var h = '<div class="ga-av' + (so ? " so" : "") + '"><h3>Avisos no celular</h3>';
  if (avisosLigados()) {
    var c = cidadeSalva();
    h += '<p class="ga-ok">' + (c === OUTRA ? "Avisos ativados." : "Avisos ativados para " + esc(c) + ".") + '</p>'
      + (c === OUTRA ? '' : '<p class="ga-nota">Festa nova, lembrete perto da data e fotos quando saírem.</p>')
      + caixaNoticias(querNoticias())
      + (instalado() ? '' : '<button type="button" class="ga-bt preto" data-a="trocar">Trocar a cidade</button>')
      + '<button type="button" class="ga-lk ga-parar" data-a="parar">Parar de receber avisos</button>';
    if (TESTE) h += '<div class="ga-ex"><b>Só no teste: veja como cada aviso chega</b>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="nova">Festa nova na cidade</button>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="nacional">Aviso nacional</button>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="vespera">Véspera da festa</button>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="fotos">Saíram as fotos</button>'
      + '<button type="button" class="ga-bt preto" data-a="ex" data-ex="noticia">Notícia do dia</button>'
      + '<p class="ga-nota">Estes exemplos aparecem só neste celular.</p></div>';
    return h + '</div>';
  }
  h += parou ? '<p class="ga-ok">Avisos desligados neste aparelho.</p>' : '<p>Festa nova na sua cidade, lembrete quando a data chegar e as fotos quando saírem.</p>';
  if (instalado() && !DENTRO && podeAvisar() && !bloqueado()) return h + '<button type="button" class="ga-bt" data-a="ola">Escolher cidade e ativar</button></div>';
  if (DENTRO) return h + '<p class="ga-nota">Os avisos também só funcionam no navegador do celular.</p></div>';
  if (IOS && !instalado()) return h + '<p class="ga-nota">No iPhone, os avisos funcionam depois de instalar o app.</p></div>';
  if (!podeAvisar()) return h + '<p class="ga-nota">Este navegador não recebe avisos.</p></div>';
  if (bloqueado()) return h + '<p class="ga-erro">Os avisos estão bloqueados neste navegador. Libere as notificações deste site nas configurações.</p></div>';
  return h + '<label for="ga-cidade">Cidade das festas</label><select id="ga-cidade">' + opcoes(cidadeSalva() || sugerida || "São Paulo") + '</select>'
    + '<p class="ga-nota" data-sug>' + (sugerida && !cidadeSalva() ? DICA_SUG : DICA_CID) + '</p>'
    + caixaNoticias(pasta === "noticias")
    + '<button type="button" class="ga-bt" data-a="avisos">Ativar avisos</button><p class="ga-erro" data-erro hidden></p></div>';
}

/* cidade sugerida: a cidade com festa mais perto da conexão (aproximado; o serviço não guarda nada) */
var sugerida = "";
var DICA_SUG = "Escolhemos a mais perto de você pela conexão, que nem sempre acerta. Toque na cidade para trocar.", DICA_CID = "Toque na cidade para trocar.";
function sugere(){
  if (cidadeSalva()) return;
  fetch(API + "/onde").then(function(r){ return r.json(); }).then(function(j){
    var c = j && j.cidade || ""; if (CIDADES.indexOf(c) < 0) return;
    sugerida = c; var s = sec.querySelector("#ga-cidade"); if (s && !s.dataset.mexeu) { s.value = c; var d = sec.querySelector("[data-sug]"); if (d) d.textContent = DICA_SUG; }
  }).catch(function(){});
}

var API = "https://avisos.gnarlyeventos.com.br";
var registro = null, parou = false;
function bytes(b){ var s = atob(b.replace(/-/g, "+").replace(/_/g, "/")), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
/* inscreve (ou atualiza) este aparelho no serviço dos avisos; a promessa falha se não der */
function inscreve(cidade, festas, noticias){
  return registra().then(function(reg){
    return reg.pushManager.getSubscription().then(function(s){
      return s || fetch(API + "/chave").then(function(r){ return r.json(); }).then(function(k){ return reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: bytes(k.chave)}); });
    });
  }).then(function(s){
    var j = s.toJSON();
    return fetch(API + "/assinar", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, cidade: cidade === OUTRA ? "" : cidade, festas: festas, noticias: !!noticias})});
  }).then(function(r){ if (!r.ok) throw new Error("assinar"); guarda("gnarly_avisos_sinc", String(Date.now())); });
}
function reinscreve(){ return inscreve(cidadeSalva(), festasSalvas(), querNoticias()).catch(function(){}); }
/* para de vez: apaga as escolhas de aviso e desfaz a inscrição de notificação deste aparelho */
function parar(){
  sugerida = cidadeSalva() !== OUTRA ? cidadeSalva() || sugerida : sugerida;
  guarda("gnarly_avisos_cidade", null); guarda("gnarly_avisos_noticias", null); parou = true; ev("avisos_parou"); pinta();
  guarda("gnarly_avisos_sinc", null);
  try { navigator.serviceWorker.getRegistration("/").then(function(r){ return r && r.pushManager ? r.pushManager.getSubscription() : null; }).then(function(s){
    if (!s) return;
    return fetch(API + "/sair", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({endpoint: s.endpoint})}).catch(function(){}).then(function(){ return s.unsubscribe(); });
  }).catch(function(){}); } catch (e) {}
}
function registra(){ return registro || (registro = navigator.serviceWorker.register("/app-sw.js", {scope: "/"}).then(function(){ return navigator.serviceWorker.ready; })); }
function exemplo(aviso){
  return registra().then(function(reg){
    var sw = reg.active || reg.waiting || reg.installing; if (!sw) throw new Error("sem app-sw");
    sw.postMessage({tipo: "exemplo", aviso: aviso});
  });
}
function ativar(bt){
  var s = sec.querySelector("#ga-cidade"), cidade = s ? s.value : "", erro = sec.querySelector("[data-erro]");
  var nt = sec.querySelector("[data-noticias]"), noticias = !!(nt && nt.checked);
  bt.disabled = true; bt.textContent = "Ativando…";
  var falha = function(t){ bt.disabled = false; bt.textContent = "Ativar avisos"; if (erro) { erro.textContent = t; erro.hidden = false; } };
  Promise.resolve(Notification.requestPermission()).then(function(p){
    if (p === "denied") { pinta(); return; }
    if (p !== "granted") { falha("Para receber, toque em Permitir quando o celular perguntar."); return; }
    return inscreve(cidade, festasSalvas(), noticias).then(function(){
      parou = false; guarda("gnarly_avisos_cidade", cidade); guarda("gnarly_avisos_noticias", noticias ? "1" : null); ev("avisos", {cidade: cidade, noticias: noticias ? "sim" : "nao"}); pinta();
      /* a notificação "Avisos ativados" é mandada pelo próprio serviço quando o aparelho é novo */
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
  if (tipo === "noticia") {
    return fetch("/noticias/noticias.json", {cache: "no-store"}).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(j){
      var n = j && j.noticias && j.noticias[0];
      return exemplo(n ? {titulo: "Notícias da Gnarly", texto: String(n.titulo || "").slice(0, 150), tag: "gnarly-noticia", url: "/noticias/" + (n.slug ? n.slug + "/" : "")}
                       : {titulo: "Notícias da Gnarly", texto: "Sem notícia para mostrar de exemplo.", tag: "gnarly-noticia", url: "/noticias/"});
    }).then(fim, fim);
  }
  if (tipo === "fotos") {
    var c = cidadeSalva(), cid = c && c !== OUTRA ? c : "São Paulo";
    return exemplo({titulo: "Saíram as fotos " + deCidade(cid), texto: "A Night To Remember, 12/12. Veja se você saiu.", tag: "gnarly-fotos", url: "/fotos/"}).then(fim, fim);
  }
  proxima(cidadeSalva()).then(function(e){
    if (!e) return exemplo({titulo: "Gnarly Eventos", texto: "Sem festa na agenda para mostrar de exemplo.", tag: "gnarly-ex", url: "/"});
    var q = quando(e.inicio), local = (e.local || "").trim(), url = "/" + (e._pasta === "antr2k" && e._festa === "A Night To Remember" ? "antr" : e._pasta) + "/";
    if (tipo === "nova") return exemplo({titulo: "Festa nova em " + e.cidade, texto: e._festa + ", " + q.dia + (local ? ", " + local : "") + ". Ingressos no Sympla.", tag: "gnarly-nova", url: url});
    return exemplo({titulo: "É amanhã em " + e.cidade, texto: e._festa + (local ? ", " + local : "") + ", às " + q.hora + ".", tag: "gnarly-vespera", url: url});
  }).then(fim, fim);
}

/* ---------- boas-vindas (primeira vez com o app instalado) ---------- */
var ola = null;
function fechaOla(){ if (ola) { ola.remove(); ola = null; } document.documentElement.classList.remove("gb-aberta"); guarda("gnarly_app_ola", "1"); pinta(); }
function boasVindas(){
  if (ola) return;
  var avisa = podeAvisar() && !bloqueado() && !DENTRO && !(IOS && !instalado());
  var cid = cidadeSalva() || sugerida || "São Paulo", minhas = festasSalvas(), todas = !minhas.length;
  var ini = le("gnarly_app_ola") ? inicioSalvo() : (inicioSalvo() || (INICIOS[le("gnarly_app_sugestao")] ? le("gnarly_app_sugestao") : "") || DA_PASTA[pasta] || "");
  ola = document.createElement("div"); ola.className = "gb"; ola.setAttribute("role", "dialog"); ola.setAttribute("aria-modal", "true"); ola.setAttribute("aria-label", "Sua cidade e suas festas");
  ola.innerHTML = '<div class="gb-in"><img class="gb-logo" src="/gnarly.svg" alt="Gnarly Eventos" width="2608" height="1352"><form class="gb-caixa" novalidate>'
    + '<h2>Sua cidade e suas festas</h2><p>Para os avisos chegarem só do que é seu.</p>'
    + '<label class="gb-r" for="gb-cidade">Cidade das festas</label><select id="gb-cidade">' + opcoes(cid) + '</select>'
    + '<p class="gb-nota" id="gb-sug" style="margin-top:6px!important">' + (sugerida && !cidadeSalva() ? DICA_SUG : DICA_CID) + '</p>'
    + '<span class="gb-r">Festas que você curte</span><div class="gb-chips">'
    + FESTAS.map(function(f){ return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (todas || minhas.indexOf(f[0]) >= 0) + '">' + esc(f[1]) + '</button>'; }).join("")
    + '<button type="button" data-f="todas" aria-pressed="' + todas + '">Todas</button></div>'
    + '<label class="gb-r" for="gb-inicio">Abrir o app em</label><select id="gb-inicio"><option value="">Gnarly (todas as festas)</option>'
    + FESTAS.map(function(f){ return '<option value="' + f[0] + '"' + (f[0] === ini ? " selected" : "") + '>' + esc(f[1]) + '</option>'; }).join("") + '</select>'
    + (avisa
      ? '<span class="gb-r">Avisos no celular</span>'
        + '<label class="ga-ck"><input type="checkbox" data-av="festas" checked><span>Festas na minha cidade<small>Festa nova, lembrete perto da data e fotos quando saírem.</small></span></label>'
        + '<label class="ga-ck"><input type="checkbox" data-av="noticias"' + (querNoticias() || (pasta === "noticias" && !avisosLigados()) ? " checked" : "") + '><span>Notícias<small>No máximo uma por dia.</small></span></label>'
        + '<p class="gb-nota">Avisos grandes, do Brasil todo, vão para todo mundo que ativar.</p>'
      : (bloqueado() ? '<p class="gb-nota">Os avisos estão bloqueados neste aparelho. Dá para liberar nas configurações.</p>' : ''))
    + '<details><summary>Receber a programação também por e-mail</summary>'
    + '<label class="gb-r" for="gb-nome">Seu primeiro nome</label><input type="text" id="gb-nome" maxlength="30" autocomplete="given-name">'
    + '<label class="gb-r" for="gb-mail">Seu e-mail</label><input type="email" id="gb-mail" maxlength="120" inputmode="email" autocomplete="email">'
    + '<p class="gb-nota">Opcional. Todo e-mail tem um link para sair quando quiser.</p></details>'
    + '<p class="gb-erro" role="alert" hidden></p>'
    + '<button type="submit" class="gb-ok">' + (avisa ? "Ativar avisos e entrar" : "Entrar") + '</button>'
    + '<p class="gb-nota">Dá para mudar depois, no fim de qualquer página. <a href="https://' + 'gnarlyeventos.com.br/#politicas">Políticas</a></p>'
    + '</form><button type="button" class="gb-depois">Agora não</button></div>';
  document.body.appendChild(ola); document.documentElement.classList.add("gb-aberta");
  var $ = function(q){ return ola.querySelector(q); }, erro = $(".gb-erro"), chips = $(".gb-chips"), sel = $("#gb-cidade"), ok = $(".gb-ok"), rotulo = ok.textContent;
  sel.addEventListener("change", function(){ sel.dataset.mexeu = "1"; $("#gb-sug").textContent = DICA_CID; });
  if (!cidadeSalva()) fetch(API + "/onde").then(function(r){ return r.json(); }).then(function(j){ var c = j && j.cidade || ""; if (CIDADES.indexOf(c) >= 0 && ola && !sel.dataset.mexeu) { sel.value = c; $("#gb-sug").textContent = DICA_SUG; } }).catch(function(){});
  chips.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return;
    var bs = chips.querySelectorAll("button"), tudo = chips.querySelector('[data-f="todas"]'), on = b.getAttribute("aria-pressed") !== "true", i;
    if (b === tudo) { for (i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", on); return; }
    /* com "Todas" marcado, tocar numa festa escolhe só ela */
    if (tudo.getAttribute("aria-pressed") === "true") { for (i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i] === b); return; }
    b.setAttribute("aria-pressed", on);
    var marcadas = chips.querySelectorAll('button[aria-pressed="true"]:not([data-f="todas"])').length;
    if (marcadas === FESTAS.length) tudo.setAttribute("aria-pressed", "true");
  });
  $(".gb-depois").addEventListener("click", function(){ ev("ola_depois"); fechaOla(); });
  $("form").addEventListener("submit", function(e){
    e.preventDefault();
    var cidade = sel.value, nomeCidade = cidade === OUTRA ? "" : cidade;
    var festas = [].slice.call(chips.querySelectorAll('button[aria-pressed="true"]')).map(function(b){ return b.getAttribute("data-f"); }).filter(function(f){ return f !== "todas"; });
    var nome = $("#gb-nome").value.replace(/\s+/g, " ").trim(), mail = $("#gb-mail").value.trim().toLowerCase();
    var cf = $('[data-av="festas"]'), cn = $('[data-av="noticias"]'), qFestas = !!(cf && cf.checked), qNot = !!(cn && cn.checked);
    var msg = !festas.length ? "Escolha pelo menos uma festa." : "";
    if (!msg && (nome || mail)) msg = nome.length < 2 ? "Escreva o seu primeiro nome." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? "Confira o e-mail." : nomeCidade.length < 2 ? "Para receber por e-mail, escolha uma cidade da lista." : "";
    if (msg) { erro.textContent = msg; erro.hidden = false; return; }
    erro.hidden = true; ok.disabled = true; ok.textContent = "Um instante…";
    guarda("gnarly_festas", festas.length === FESTAS.length ? null : festas.join(","));
    var inicio = $("#gb-inicio").value, mudouInicio = inicio !== inicioSalvo();
    guarda("gnarly_app_inicio", INICIOS[inicio] ? inicio : null); guarda("gnarly_app_sugestao", null);
    var passos = [];
    if (mail) passos.push(fetch("https://cupons.gnarlyeventos.com.br/inscrever", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({nome: nome, email: mail, cidade: nomeCidade, festas: festas, origem: "app"})})
      .then(function(r){ if (r.ok) ev("ola_email"); return r.ok; }).catch(function(){ return false; }));
    var comAviso = avisa && (qFestas || qNot);
    var pede = comAviso ? Promise.resolve(Notification.requestPermission()) : Promise.resolve("nao");
    pede.then(function(p){
      if (p === "granted") {
        return inscreve(qFestas ? cidade : "", festas.length === FESTAS.length ? [] : festas, qNot).then(function(){
          parou = false;
          guarda("gnarly_avisos_cidade", qFestas ? cidade : OUTRA); guarda("gnarly_avisos_noticias", qNot ? "1" : null);
          ev("avisos", {cidade: cidade, noticias: qNot ? "sim" : "nao", onde: "boas-vindas"});
          /* a notificação "Avisos ativados" é mandada pelo próprio serviço quando o aparelho é novo */
          return Promise.all(passos);
        }, function(){
          ok.disabled = false; ok.textContent = rotulo; erro.textContent = "Não deu para ativar os avisos agora. Toque de novo, ou em Agora não."; erro.hidden = false; return "fica";
        });
      } else if (comAviso && p !== "denied") {
        ok.disabled = false; ok.textContent = rotulo; erro.textContent = "Para receber os avisos, toque em Permitir quando o celular perguntar. Ou toque em Agora não."; erro.hidden = false; return "fica";
      } else if (!comAviso) { if (avisosLigados()) parar(); else { guarda("gnarly_avisos_cidade", null); guarda("gnarly_avisos_noticias", null); } }
      return Promise.all(passos);
    }).then(function(r){
      if (r === "fica") return;
      ev("ola_ok", {inicio: inicio || "gnarly"}); fechaOla();
      /* escolheu abrir numa festa e não está nela: vai para lá agora */
      if (mudouInicio && INICIOS[inicio] && DA_PASTA[pasta] !== inicio) location.href = INICIOS[inicio];
    }, function(){ fechaOla(); });
  });
  ev("ola_abriu");
}

/* ---------- aviso de fotos: pop-up aberto pela página de fotos (window.GnarlyAvisoFotos) ----------
   Não existe inscrição só de fotos: é a mesma dos avisos da cidade, e o pop-up diz isso. */
function deCidade(c){ return (c === "Rio de Janeiro" ? "do " : c === "Baixada Santista" ? "da " : "de ") + c; }
var popF = null;
function fechaFotos(){ if (popF) { popF.remove(); popF = null; } if (!ola) document.documentElement.classList.remove("gb-aberta"); }
function avisoFotos(cidadePagina){
  if (popF || ola) return;
  var ja = avisosLigados() && cidadeSalva() !== OUTRA;
  var cid = CIDADES.indexOf(cidadePagina) >= 0 ? cidadePagina : (cidadeSalva() !== OUTRA && cidadeSalva()) || sugerida || "São Paulo";
  var h = '<h2>Aviso de fotos</h2>', fecha = "Agora não";
  if (ja) { h += '<p class="ga-ok">Você já recebe os avisos ' + esc(deCidade(cidadeSalva())) + '.</p><p>Quando saírem fotos de festa nessa cidade, o aviso chega no seu celular.</p><p class="gb-nota">Nem toda festa tem fotógrafo. Para trocar a cidade, use "Avisos no celular", no fim da página.</p>'; fecha = "Fechar"; }
  else {
    h += '<p>Receba um aviso no celular quando saírem as fotos da sua cidade.</p><p class="gb-nota">Nem toda festa tem fotógrafo.</p>';
    if (DENTRO) h += '<p class="gb-nota">Daqui de dentro os avisos não funcionam. Abra no navegador do celular:</p>' + (foraDoApp() ? '<a class="gb-ok" data-f="navegador" href="' + esc(foraDoApp()) + '">' + (IOS ? "Abrir no Safari" : "Abrir no navegador") + '</a>' : '');
    else if (IOS && !instalado()) h += '<p class="gb-nota">No iPhone, os avisos funcionam depois de instalar o app.</p><button type="button" class="gb-ok" data-f="instalar">Ver como instalar</button>';
    else if (!podeAvisar()) h += '<p class="gb-erro">Este navegador não recebe avisos.</p>';
    else if (bloqueado()) h += '<p class="gb-erro">Os avisos estão bloqueados neste navegador. Libere as notificações deste site nas configurações.</p>';
    else h += '<label class="gb-r" for="gf-cidade">Cidade das festas</label><select id="gf-cidade">' + opcoes(cid).replace('<option>' + esc(OUTRA) + '</option>', '') + '</select>'
      + '<p class="gb-nota">Com o aviso ligado, você também recebe festa nova e lembrete dessa cidade. Dá para parar quando quiser.</p>'
      + '<p class="gb-erro" role="alert" hidden></p><button type="button" class="gb-ok" data-f="ativar">Ativar aviso de fotos</button>';
  }
  popF = document.createElement("div"); popF.className = "gb gf"; popF.setAttribute("role", "dialog"); popF.setAttribute("aria-modal", "true"); popF.setAttribute("aria-label", "Aviso de fotos");
  popF.innerHTML = '<div class="gb-in"><div class="gb-caixa">' + h + '</div><button type="button" class="gb-depois" data-f="fechar">' + fecha + '</button></div>';
  document.body.appendChild(popF); document.documentElement.classList.add("gb-aberta");
  ev("fotos_aviso_abriu", {estado: ja ? "ja" : "novo"});
  popF.addEventListener("click", function(e){
    if (e.target === popF) return fechaFotos();
    var b = e.target.closest ? e.target.closest("[data-f]") : null; if (!b) return;
    var a = b.getAttribute("data-f");
    if (a === "fechar") return fechaFotos();
    if (a === "navegador") { ev("abrir_navegador", {onde: "fotos"}); return; }
    if (a === "instalar") { fechaFotos(); try { sec.scrollIntoView({behavior: "smooth", block: "start"}); } catch (x) { sec.scrollIntoView(); } return; }
    if (a !== "ativar") return;
    var cidade = popF.querySelector("#gf-cidade").value, erro = popF.querySelector(".gb-erro"), caixaF = popF.querySelector(".gb-caixa");
    b.disabled = true; b.textContent = "Ativando…"; erro.hidden = true;
    var falha = function(t){ b.disabled = false; b.textContent = "Ativar aviso de fotos"; erro.textContent = t; erro.hidden = false; };
    Promise.resolve(Notification.requestPermission()).then(function(p){
      if (p === "denied") { pinta(); return falha("Os avisos estão bloqueados neste navegador. Libere as notificações deste site nas configurações."); }
      if (p !== "granted") return falha("Para receber, toque em Permitir quando o celular perguntar.");
      return inscreve(cidade, festasSalvas(), querNoticias()).then(function(){
        parou = false; guarda("gnarly_avisos_cidade", cidade); ev("avisos", {cidade: cidade, noticias: querNoticias() ? "sim" : "nao", onde: "fotos"}); pinta();
        if (!popF) return;
        caixaF.innerHTML = '<h2>Aviso de fotos</h2><p class="ga-ok">Pronto. Quando saírem as fotos ' + esc(deCidade(cidade)) + ', o aviso chega no seu celular.</p>';
        popF.querySelector(".gb-depois").textContent = "Fechar";
      });
    }).catch(function(){ falha("Não deu para ativar agora. Tente de novo."); });
  });
}
if (!DO_BLOCO) window.GnarlyAvisoFotos = avisoFotos;

/* ---------- monta ---------- */
function pinta(){
  var h = "";
  if (instalado()) h = blocoApp() + (DO_BLOCO ? "" : blocoAvisos(false));
  else h = blocoInstalar() + (DO_BLOCO ? "" : blocoAvisos(false));
  h += blocoTodas();
  sec.hidden = !h; caixa.innerHTML = h;
  escondeVerde();
}
/* iPhone (Safari), só enquanto o passo a passo de instalar está na tela: o botão verde de compartilhar some, porque o passo 2 manda
   tocar em Compartilhar e a pessoa tocava no verde. Saiu dessa parte, ele volta. Android e as outras páginas não mudam. */
function escondeVerde(){
  /* só some quando os passos chegam de fato à tela (acima do terço de baixo): nas páginas curtas em que o passo 1 só aponta no pé, o verde continua */
  var p = sec.querySelector("[data-instalar] ol"), some = false;
  if (p && !sec.hidden) { var r = p.getBoundingClientRect(); some = r.height > 0 && r.top < innerHeight * .7 && r.bottom > 40; }
  document.documentElement.classList.toggle("ga-instalando", some);
  if (vigia && p && p !== vigiado) { vigia.disconnect(); vigia.observe(p); vigiado = p; }
}
var vigia = null, vigiado = null;
if (IOS && !DENTRO && !OUTRO_IOS && !instalado()) {
  var veEspera = 0, ve = function(){ if (veEspera) return; veEspera = requestAnimationFrame(function(){ veEspera = 0; escondeVerde(); }); };
  /* o IntersectionObserver pega também as páginas que rolam dentro de uma caixa (sem "scroll" na janela) */
  if (window.IntersectionObserver) vigia = new IntersectionObserver(ve, {threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]});
  addEventListener("scroll", ve, {passive: true}); document.addEventListener("scroll", ve, {passive: true, capture: true});
  addEventListener("resize", ve); addEventListener("load", ve); addEventListener("pageshow", ve);
}
sec.addEventListener("change", function(e){
  if (e.target.id === "ga-cidade") e.target.dataset.mexeu = "1";
  if (e.target.hasAttribute("data-noticias") && avisosLigados()) { guarda("gnarly_avisos_noticias", e.target.checked ? "1" : null); ev("noticias", {ligou: e.target.checked ? "sim" : "nao"}); reinscreve(); }
});
sec.addEventListener("click", function(e){
  var b = e.target.closest ? e.target.closest("[data-a]") : null; if (!b) return;
  var a = b.getAttribute("data-a");
  if (a === "navegador") { ev("abrir_navegador"); return; }
  if (a === "gnarly") { ev("ir_gnarly"); return; }
  if (a === "instalar") {
    ev("instalar_toque");
    /* instalou pela página de uma festa: ela vira a sugestão de página de abertura na tela de boas-vindas */
    if (DA_PASTA[pasta] && !le("gnarly_app_ola")) guarda("gnarly_app_sugestao", DA_PASTA[pasta]);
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
  if (a === "ola") return boasVindas();
  if (a === "parar") return parar();
  if (a === "trocar") { if (instalado()) return boasVindas(); sugerida = cidadeSalva() || sugerida; guarda("gnarly_avisos_cidade", null); pinta(); return; }
  if (a === "ex") return mostraExemplo(b.getAttribute("data-ex"), b);
});
pinta(); if (!DO_BLOCO) sugere();
try { matchMedia("(display-mode: standalone)").addEventListener("change", pinta); } catch (e) {}
if (instalado()) ev("aberto_pelo_app");
/* quem já ativou: confirma a inscrição no serviço de tempos em tempos (ela vence depois de 6 meses sem uso) */
try { if (!DO_BLOCO && avisosLigados() && podeAvisar() && !(Date.now() - Number(le("gnarly_avisos_sinc") || 0) < 20 * 86400000)) reinscreve(); } catch (e) {}
/* dentro do app, na página inicial: as opções do app logo no alto (o cartão fica no fim da página) */
var lista = pasta === "inicio" && instalado() && document.querySelector("ul.atalhos");
if (lista) {
  var op = document.createElement("button"); op.type = "button"; op.className = "ga-topo-bt";
  op.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M10 21.500h4"/></svg>Cidade, festas e avisos';
  op.addEventListener("click", function(){ ev("opcoes_topo"); boasVindas(); });
  lista.parentNode.insertBefore(op, lista);
}
/* tela "Sem internet": quem cuida é o app-sw.js, que passa a valer já ao abrir o app, com ou sem avisos */
if (instalado() && !DO_BLOCO && "serviceWorker" in navigator) registra().catch(function(){ registro = null; });
/* dentro do app não existe a barra do navegador: botãozinho fixo para voltar à página da Gnarly */
if (instalado() && pasta !== "inicio" && !document.querySelector(".ga-casa")) {
  var casa = document.createElement("a"); casa.className = "ga-casa"; casa.href = "/"; casa.title = "Gnarly: todas as festas"; casa.setAttribute("aria-label", "Ir para a página da Gnarly, com todas as festas");
  casa.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h4.5V14h3v5.5H18V10"/></svg>';
  casa.addEventListener("click", function(){ ev("ir_gnarly", {por: "botao"}); });
  document.body.appendChild(casa);
}
/* primeira vez dentro do app (fora das páginas do bloco, que têm regras próprias de conexão) */
var forcada = TESTE && /[?&]boasvindas=1/.test(location.search);
if (!DO_BLOCO && (forcada || (instalado() && !le("gnarly_app_ola")))) boasVindas();
})();
