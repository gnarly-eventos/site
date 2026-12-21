/* Caixinha de avisos do bloco (abaixo da contagem). Lê bloco/aovivo.json.
   Para mudar o aviso: editar o aovivo.json e publicar. Sem "ativo": true a caixinha não aparece. */
(function(){
  var cx = document.getElementById("aovivo"); if(!cx) return;
  var base = (document.currentScript && document.currentScript.src || "").replace(/aovivo\.js.*$/, "");
  var RUAS = ["Concentração", "Rua Rui Barbosa", "Rua João Passalaqua", "Rua Santo Antônio", "Rua 13 de Maio", "Chegada no The Atro"];
  var css = document.createElement("style");
  css.textContent =
    ".aovivo{margin:22px auto 0;padding:0 var(--lado);max-width:460px;text-align:left}" +
    ".aovivo[hidden]{display:none}" +
    ".aovivo .cx{border:3px solid var(--tinta);border-radius:18px;background:var(--papel);box-shadow:0 6px 0 var(--tinta);overflow:hidden}" +
    ".aovivo .cab{display:flex;align-items:center;gap:9px;padding:9px 14px 8px;background:var(--tinta);color:var(--creme);font:900 13px/1.2 var(--f);letter-spacing:.09em;text-transform:uppercase}" +
    ".aovivo .cab time{margin-left:auto;letter-spacing:.02em;text-transform:none;font-weight:800;opacity:.9;white-space:nowrap}" +
    ".aovivo .pisca{flex:none;width:11px;height:11px;border-radius:50%;background:var(--c);box-shadow:0 0 0 0 var(--c);animation:aovivo 1.6s ease-out infinite}" +
    "@keyframes aovivo{70%{box-shadow:0 0 0 9px transparent}100%{box-shadow:0 0 0 0 transparent}}" +
    ".aovivo .cor{padding:14px 15px 15px}" +
    ".aovivo .selo-av{display:inline-block;padding:7px 12px 6px;border:3px solid var(--tinta);border-radius:10px;background:var(--c);color:var(--ct);font:400 21px/1.1 var(--f-tit);text-transform:uppercase;letter-spacing:.01em;overflow-wrap:anywhere}" +
    ".aovivo .txt-av{margin-top:10px;font-weight:800;line-height:1.4;overflow-wrap:anywhere;white-space:pre-line}" +
    ".aovivo .onde-av{margin-top:13px;padding-top:12px;border-top:3px dashed rgba(74,13,31,.22)}" +
    ".aovivo .onde-av p{font:900 13px/1.2 var(--f);letter-spacing:.07em;text-transform:uppercase}" +
    ".aovivo .onde-av strong{display:block;margin-top:3px;font:400 22px/1.1 var(--f-tit);color:var(--verm);text-transform:uppercase}" +
    ".aovivo .passos{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:5px}" +
    ".aovivo .passos li{height:12px;border:2.5px solid var(--tinta);border-radius:999px;background:#fff}" +
    ".aovivo .passos li.foi{background:var(--ouro)}" +
    ".aovivo .passos li.aqui{background:var(--verm)}" +
    ".aovivo .acoes{display:grid;gap:9px;margin-top:14px}" +
    ".aovivo .acoes a{display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 14px;border:3px solid var(--tinta);border-radius:999px;background:var(--ouro);color:var(--tinta);font:900 16px/1.15 var(--f);text-decoration:none;text-align:center;box-shadow:0 4px 0 var(--tinta)}" +
    ".aovivo .acoes a.zap{background:#1f9d4d;color:#fff}" +
    ".aovivo .acoes a:active{transform:translateY(3px);box-shadow:0 1px 0 var(--tinta)}" +
    "@media (min-width:420px){.aovivo .acoes{grid-template-columns:1fr 1fr}.aovivo .acoes a:only-child{grid-column:1/-1}}";
  document.head.appendChild(css);

  var CORES = { verde:["#1f9d4d","#fff"], amarelo:["#ffd84a","#4a0d1f"], vermelho:["#e8232e","#fff"] };
  function el(tag, cls, txt){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; }
  function hora(iso){
    var d = new Date(iso); if(isNaN(d)) return "";
    var f = function(o){ return new Intl.DateTimeFormat("pt-BR", Object.assign({timeZone:"America/Sao_Paulo"}, o)).format(d); };
    var h = f({hour:"2-digit", minute:"2-digit"}).replace(":", "h");
    var dia = f({day:"2-digit", month:"2-digit"});
    var hoje = new Intl.DateTimeFormat("pt-BR", {timeZone:"America/Sao_Paulo", day:"2-digit", month:"2-digit"}).format(new Date());
    return dia === hoje ? "Atualizado às " + h : "Atualizado em " + dia + ", " + h;
  }
  function pinta(a){
    if(!a || a.ativo !== true || !(a.selo || a.texto)){ cx.hidden = true; return; }
    var cor = CORES[a.cor] || CORES.verde;
    cx.style.setProperty("--c", cor[0]); cx.style.setProperty("--ct", cor[1]);
    var caixa = el("div", "cx"), cab = el("div", "cab"), corpo = el("div", "cor");
    cab.appendChild(el("span", "pisca")); cab.appendChild(el("span", "", "Avisos do bloco"));
    var t = a.atualizado ? hora(a.atualizado) : ""; if(t){ var tm = el("time", "", t); tm.dateTime = a.atualizado; cab.appendChild(tm); }
    if(a.selo) corpo.appendChild(el("b", "selo-av", String(a.selo).slice(0, 60)));
    if(a.texto) corpo.appendChild(el("p", "txt-av", String(a.texto).slice(0, 600)));
    var n = Number(a.onde) || 0;
    if(n >= 1 && n <= 5){
      var o = el("div", "onde-av"); o.appendChild(el("p", "", "Onde está o bloco agora"));
      o.appendChild(el("strong", "", a.onde_texto ? String(a.onde_texto).slice(0, 80) : RUAS[n]));
      var ol = el("ol", "passos"); ol.setAttribute("aria-label", "Trecho " + n + " de 5 do trajeto");
      for(var i = 1; i <= 5; i++) ol.appendChild(el("li", i < n ? "foi" : i === n ? "aqui" : ""));
      o.appendChild(ol); corpo.appendChild(o);
    }
    var ac = el("div", "acoes");
    if(a.whatsapp && /^https:\/\/(chat\.whatsapp\.com|gnarly\.cc)\//.test(a.whatsapp)){
      var z = el("a", "zap", "Receber avisos no WhatsApp"); z.href = a.whatsapp; z.target = "_blank"; z.rel = "noopener";
      z.addEventListener("click", function(){ evento("whatsapp"); }); ac.appendChild(z);
    }
    if(a.agenda === true && Date.now() < new Date("2027-02-08T18:00:00-03:00").getTime()){
      var g = el("a", "", "Pôr na agenda");
      g.href = /Android/i.test(navigator.userAgent)
        ? "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Bloco A Night To Remember") + "&dates=20270208T160000Z/20270208T210000Z&location=" + encodeURIComponent("Rua Rui Barbosa, 201 - Bela Vista, São Paulo - SP") + "&details=" + encodeURIComponent("Bloco de rua gratuito. Concentração às 13h, desfile às 14h. Acompanhe ao vivo: https://gnarly.cc/bloco")
        : base + "bloco.ics";
      if(/Android/i.test(navigator.userAgent)){ g.target = "_blank"; g.rel = "noopener"; }
      g.addEventListener("click", function(){ evento("agenda"); }); ac.appendChild(g);
    }
    if(ac.children.length) corpo.appendChild(ac);
    caixa.appendChild(cab); caixa.appendChild(corpo);
    cx.textContent = ""; cx.appendChild(caixa); cx.hidden = false;
  }
  function evento(qual){ try{ if(window.gtag) gtag("event", "bloco_avisos", {botao: qual}); }catch(e){} }
  function busca(){
    fetch(base + "aovivo.json?t=" + Math.floor(Date.now() / 60000), {cache:"no-store"})
      .then(function(r){ return r.ok ? r.json() : null; }).then(pinta).catch(function(){});
  }
  busca(); setInterval(function(){ if(!document.hidden) busca(); }, 60000);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) busca(); });
})();
