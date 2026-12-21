/* Controle dos avisos do bloco. Fala com o Worker bloco-aovivo; a senha é conferida lá. */
(function(){
  var API = "https://aovivo." + "gnarlyeventos.com.br";
  var RUAS = ["Não mostrar", "Rua Rui Barbosa", "Rua João Passalaqua", "Rua Santo Antônio", "Rua 13 de Maio", "Chegou no The Atro"];
  // [botão, cor, frase, texto, trecho]
  var PRONTOS = [
    ["Bloco confirmado", "verde", "Bloco confirmado", "O bloco sai normalmente hoje. Concentração às 13h na Rua Rui Barbosa, 201.", 0],
    ["Concentração aberta", "verde", "Concentração aberta", "Já estamos na Rua Rui Barbosa, 201. O trio sai às 14h.", 0],
    ["O trio saiu", "verde", "O trio saiu", "O bloco está na rua. Tudo rolando certinho, vem atrás do trio!", 1],
    ["João Passalaqua", "verde", "Bloco na rua", "Tudo rolando certinho, sem problemas.", 2],
    ["Santo Antônio", "verde", "Bloco na rua", "Tudo rolando certinho, sem problemas.", 3],
    ["13 de Maio", "verde", "Bloco na rua", "Tudo rolando certinho, sem problemas.", 4],
    ["Chegou no The Atro", "verde", "Chegamos", "O trio chegou na Rua Rui Barbosa, 201. O after no The Atro vai até as 23h (18+, com ingresso).", 5],
    ["Atraso", "amarelo", "Saída atrasada", "", 0],
    ["Encerrado", "verde", "Bloco encerrado", "Obrigado por vir! Até o próximo Carnaval.", 0],
    ["Em branco", "verde", "", "", 0]
  ];
  var $ = function(i){ return document.getElementById(i); };
  var token = "", ESTADO = null, HIST = [], cor = "verde", onde = 0;
  try { token = sessionStorage.getItem("bloco_controle") || ""; } catch(e){}

  function guarda(t){ token = t; try { t ? sessionStorage.setItem("bloco_controle", t) : sessionStorage.removeItem("bloco_controle"); } catch(e){} }
  function chama(caminho, corpo){
    var o = { method: corpo ? "POST" : "GET", headers: {} };
    if(corpo){ o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(corpo); }
    if(token) o.headers.Authorization = "Bearer " + token;
    return fetch(API + caminho, o).then(function(r){ return r.json().then(function(j){ j._st = r.status; return j; }); });
  }
  function tela(qual){ $("tela-entrar").hidden = qual !== "entrar"; $("tela-controle").hidden = qual !== "controle"; }
  function marca(){
    [].forEach.call(document.querySelectorAll("#cores button"), function(b){ b.classList.toggle("sel", b.dataset.cor === cor); });
    [].forEach.call(document.querySelectorAll("#ondes button"), function(b){ b.classList.toggle("sel", +b.dataset.o === onde); });
  }
  function hora(q){ try { return new Intl.DateTimeFormat("pt-BR", {timeZone:"America/Sao_Paulo", day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit"}).format(new Date(q)); } catch(e){ return q; } }
  function el(tag, txt){ var e = document.createElement(tag); if(txt != null) e.textContent = txt; return e; }
  function pinta(){
    var a = $("agora"); a.textContent = "";
    if(!ESTADO || !ESTADO.ativo) a.textContent = ESTADO ? "A caixinha está escondida." : "Nada publicado por aqui ainda (o site mostra o recado fixo).";
    else {
      var b = el("b", ESTADO.selo || "(sem frase)");
      b.style.background = ESTADO.cor === "vermelho" ? "#e8232e" : ESTADO.cor === "amarelo" ? "#ffd84a" : "#1f9d4d";
      b.style.color = ESTADO.cor === "amarelo" ? "#4a0d1f" : "#fff";
      a.appendChild(b); a.appendChild(el("p", ESTADO.texto));
      if(ESTADO.onde) a.appendChild(el("p", "Trio: " + (ESTADO.onde_texto || RUAS[ESTADO.onde])));
      if(ESTADO.atualizado) a.appendChild(el("small", "Publicado em " + hora(ESTADO.atualizado)));
    }
    var tem = !!(ESTADO && ESTADO.ativo);
    $("zap").hidden = !tem; $("zap-dica").hidden = !tem; $("copiar").textContent = "Copiar para o WhatsApp";
    var h = $("hist"); h.textContent = "";
    HIST.slice(0, 12).forEach(function(x){ h.appendChild(el("li", hora(x.q) + " · " + (x.selo || "") + (x.onde ? " · " + (x.onde_texto || RUAS[x.onde]) : "") + (x.texto ? " · " + x.texto : ""))); });
    if(!HIST.length) h.appendChild(el("li", "Nenhum ainda."));
  }
  function textoZap(){
    var t = [];
    if(ESTADO.selo) t.push("*" + ESTADO.selo.toUpperCase() + "*");
    if(ESTADO.texto) t.push(ESTADO.texto);
    if(ESTADO.onde) t.push("Trio agora: " + (ESTADO.onde_texto || RUAS[ESTADO.onde]).replace(/^Chegou no /, "") + (ESTADO.onde === 5 ? " (chegada)" : ""));
    t.push("", "Acompanhe ao vivo: gnarly.cc/bloco");
    return t.join("\n");
  }
  function copia(){
    var txt = textoZap(), ok = function(){ $("copiar").textContent = "Copiado! Agora abra o grupo e cole"; };
    var velho = function(){ var a = document.createElement("textarea"); a.value = txt; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try{ document.execCommand("copy"); ok(); }catch(e){ $("copiar").textContent = "Não deu para copiar"; } document.body.removeChild(a); };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, velho); else velho();
  }
  function carrega(){
    return chama("/controle/dados").then(function(d){
      if(d._st === 401){ guarda(""); tela("entrar"); return; }
      ESTADO = d.estado; HIST = d.hist || []; $("nsub").textContent = d.assinantes;
      if(ESTADO && ESTADO.ativo){ cor = ESTADO.cor; onde = ESTADO.onde || 0; $("selo").value = ESTADO.selo || ""; $("texto").value = ESTADO.texto || ""; $("ondet").value = ESTADO.onde_texto || ""; }
      if(d.token_site === false) $("msg").textContent = "Falta o segredo GH_TOKEN na Cloudflare: sem ele o site só atualiza na rodada do robô (até 30 minutos).";
      marca(); pinta(); tela("controle");
    }).catch(function(){ tela("entrar"); $("msg-entrar").textContent = "Sem conexão com o serviço dos avisos. Tente de novo."; });
  }
  function notifica(msg, cursor, tot){
    return chama("/controle/avisar", {cursor: cursor}).then(function(r){
      tot.e += r.enviados || 0; tot.f += r.falharam || 0;
      $("msg").textContent = msg + "\nNotificações enviadas: " + tot.e + (tot.f ? " (falharam " + tot.f + ")" : "");
      if(r.proximo) return notifica(msg, r.proximo, tot);
    });
  }
  function publica(corpo){
    var b = $("publicar"); b.disabled = true; $("msg").textContent = "Publicando...";
    return chama("/controle/salvar", corpo).then(function(r){
      if(r._st === 401){ guarda(""); tela("entrar"); return; }
      if(!r.ok){ $("msg").textContent = r.erro === "vazio" ? "Escreva a frase ou o texto." : "Não deu para salvar. Tente de novo."; return; }
      ESTADO = r.estado; HIST = r.hist || HIST; $("nsub").textContent = r.assinantes; pinta();
      var msg = r.site === "disparado" ? "Salvo. Aparece no site em 2 a 3 minutos."
        : r.site === "sem_token" ? "Salvo, mas falta o segredo GH_TOKEN: o site só atualiza na próxima rodada do robô (até 30 minutos)."
        : "Salvo, mas o aviso ao site falhou (" + r.site + "). O site atualiza na próxima rodada do robô (até 30 minutos).";
      $("msg").textContent = msg;
      if(corpo.avisar) return notifica(msg, null, {e: 0, f: 0});
    }).catch(function(){ $("msg").textContent = "Sem conexão. Tente de novo."; }).then(function(){ b.disabled = false; });
  }

  PRONTOS.forEach(function(p){
    var b = el("button", p[0]); b.type = "button";
    b.onclick = function(){ cor = p[1]; $("selo").value = p[2]; $("texto").value = p[3]; onde = p[4]; $("ondet").value = ""; marca(); $("selo").scrollIntoView({behavior:"smooth", block:"center"}); };
    $("prontos").appendChild(b);
  });
  RUAS.forEach(function(r, i){
    var b = el("button", (i ? i + ". " : "") + r); b.type = "button"; b.className = "c"; b.dataset.o = i;
    b.onclick = function(){ onde = i; marca(); };
    $("ondes").appendChild(b);
  });
  [].forEach.call(document.querySelectorAll("#cores button"), function(b){ b.onclick = function(){ cor = b.dataset.cor; marca(); }; });

  function entra(){
    var s = $("senha").value; if(!s) return;
    $("entrar").disabled = true; $("msg-entrar").textContent = "Entrando...";
    chama("/controle/entrar", {senha: s}).then(function(r){
      $("senha").value = "";
      if(r.token){ guarda(r.token); $("msg-entrar").textContent = ""; return carrega(); }
      $("msg-entrar").textContent = r.erro === "senha" ? "Senha errada." : r.erro === "limite" ? "Muitas tentativas. Espere um minuto." : r.erro === "sem_senha" ? "Falta criar a senha na Cloudflare (segredo SENHA do Worker bloco-aovivo)." : "Não deu para entrar. Tente de novo.";
    }).catch(function(){ $("msg-entrar").textContent = "Sem conexão. Tente de novo."; }).then(function(){ $("entrar").disabled = false; });
  }
  $("entrar").onclick = entra;
  $("senha").addEventListener("keydown", function(e){ if(e.key === "Enter") entra(); });
  $("publicar").onclick = function(){
    var selo = $("selo").value.trim(), texto = $("texto").value.trim();
    if(!selo && !texto){ $("msg").textContent = "Escreva a frase ou o texto."; return; }
    var ot = $("ondet").value.trim();
    if(!confirm("Publicar no site" + ($("avisar").checked ? " e mandar notificação" : "") + "?\n\n" + selo + "\n" + texto + (onde ? "\nTrio: " + (ot || RUAS[onde]) : ""))) return;
    publica({ativo: true, cor: cor, selo: selo, texto: texto, onde: onde, onde_texto: ot, avisar: $("avisar").checked});
  };
  $("desligar").onclick = function(){ if(confirm("Esconder a caixinha de avisos do site?")) publica({ativo: false, avisar: false}); };
  $("copiar").onclick = copia;
  $("sair").onclick = function(){ guarda(""); tela("entrar"); };

  if(token) carrega(); else tela("entrar");
})();
