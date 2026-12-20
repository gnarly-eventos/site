/* Balão do Bloco A Night To Remember (Carnaval 2027): aparece em todas as páginas do site e leva para /bloco/.
   Cada página chama este arquivo com <script src=".../bloco/balao.js" defer></script>.
   Some sozinho depois de 08/02/2027. Quem fecha no X não vê de novo nesta visita.
   Para tirar antes: apagar a linha do <script> das páginas ou trocar LIGADO para false. */
(function(){
  var LIGADO = true, FIM = Date.parse("2027-02-09T00:00:00-03:00"), K = "gnarly_balao_bloco";
  if (!LIGADO || Date.now() >= FIM) return;
  if (/\/(bloco|carnaval)\//.test(location.pathname)) return;
  try { if (sessionStorage.getItem(K) === "x") return; } catch (e) {}
  var eu = document.currentScript, destino = eu ? new URL("./", eu.src).href : "/bloco/";
  var subir = eu && eu.getAttribute("data-baixo") ? parseInt(eu.getAttribute("data-baixo"), 10) || 0 : 0;

  function monta(){
    var st = document.createElement("style");
    st.textContent =
      ".bb{position:fixed;z-index:2147482000;right:calc(10px + env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px) + var(--bb-sobe,0px));display:flex;align-items:stretch;max-width:calc(100vw - 20px);filter:drop-shadow(0 6px 14px rgba(0,0,0,.35));font:800 14px/1.15 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;letter-spacing:0;text-transform:none;text-align:left;transition:bottom .25s;animation:bb-entra .5s cubic-bezier(.3,1.5,.5,1) .9s backwards}" +
      ".bb a{display:flex;align-items:center;gap:9px;padding:8px 12px 8px 8px;border:3px solid #4a0d1f;border-right:0;border-radius:999px 0 0 999px;background:#e8232e;color:#fff;text-decoration:none}" +
      ".bb svg{width:40px;height:40px;flex:none;animation:bb-balanca 2.6s ease-in-out infinite}" +
      ".bb small{display:block;font-size:11px;font-weight:800;line-height:1;letter-spacing:.08em;text-transform:uppercase;color:#ffd84a;margin-bottom:3px}" +
      ".bb b{display:block;font-weight:900;font-size:14px;color:#fff}" +
      ".bb em{display:block;font-style:normal;font-weight:800;font-size:12px;margin-top:3px;color:#fff;text-decoration:underline;text-underline-offset:2px}" +
      ".bb button{flex:none;width:38px;border:3px solid #4a0d1f;border-radius:0 999px 999px 0;background:#ffd84a;color:#4a0d1f;font:900 18px/1 system-ui,sans-serif;cursor:pointer;padding:0 4px 0 0}" +
      "@keyframes bb-entra{from{transform:translateY(140%)}}" +
      "@keyframes bb-balanca{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}" +
      "@media (prefers-reduced-motion:reduce){.bb,.bb svg{animation:none}}";
    document.head.appendChild(st);

    var b = document.createElement("div");
    b.className = "bb"; b.setAttribute("role", "complementary"); b.setAttribute("aria-label", "Carnaval 2027");
    b.innerHTML =
      '<a href="' + destino + '">' +
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#4a0d1f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M22 22C18 12 22 6 28 4c0 8 2 12 6 16M42 22c4-10 0-16-6-18 0 8-2 12-6 16M14 28C8 22 6 16 10 10c4 6 8 8 12 12M50 28c6-6 8-12 4-18-4 6-8 8-12 12" fill="#ff3f8e"/>' +
      '<path d="M6 30c8-6 19-4 26 2 7-6 18-8 26-2 0 14-6 24-15 24-6 0-9-5-11-10-2 5-5 10-11 10C12 54 6 44 6 30z" fill="#ffd84a"/>' +
      '<ellipse cx="20" cy="37" rx="7" ry="4.500" fill="#e8232e"/><ellipse cx="44" cy="37" rx="7" ry="4.500" fill="#e8232e"/></g></svg>' +
      '<span><small>Carnaval 2027 · 08/02</small><b>Bloco A Night To Remember</b><em>Ver o bloco ›</em></span></a>' +
      '<button type="button" aria-label="Fechar">×</button>';
    b.querySelector("button").addEventListener("click", function(){ b.remove(); try { sessionStorage.setItem(K, "x"); } catch (e) {} });
    document.body.appendChild(b);

    /* fica acima do aviso de cookies enquanto ele estiver aberto */
    function ajusta(){ var ck = document.querySelector(".ck"); b.style.setProperty("--bb-sobe", ((ck ? ck.offsetHeight + 10 : 0) + subir) + "px"); }
    ajusta();
    if (window.MutationObserver) new MutationObserver(ajusta).observe(document.body, { childList: true });
  }
  if (document.body) monta(); else document.addEventListener("DOMContentLoaded", monta);
})();
