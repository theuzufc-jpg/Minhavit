(function () {
  "use strict";
  if (window.top !== window.self && /^\/exemplo\//.test(location.pathname) && new URLSearchParams(location.search).get("vitrine") === "1") return;
  var key = "mv_cookie_notice";
  var seen = false;
  try { seen = localStorage.getItem(key) === "1"; } catch (_) {}
  if (seen || document.getElementById("mv-cookies-notice") || document.cookie.split(";").some(function (part) { return part.trim() === key + "=1"; })) return;
  if (/^\/(?:central|privacidade|termos)(?:\/|$)/.test(location.pathname)) return;
  var notice = document.createElement("aside");
  notice.id = "mv-cookies-notice";
  notice.setAttribute("aria-label","Aviso de cookies");
  notice.innerHTML = '<div><strong>Cookies e dados do navegador</strong><p>Usamos cookies e armazenamento do navegador para funções como manter sua sessão e lembrar preferências. <a href="/privacidade">Saiba mais</a></p></div><button type="button">Entendi</button>';
  notice.querySelector("button").addEventListener("click", function () {
    document.cookie = key + "=1; Path=/; Max-Age=15552000; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
    try { localStorage.setItem(key,"1"); } catch (_) {}
    notice.remove();
  });
  document.body.appendChild(notice);
})();
