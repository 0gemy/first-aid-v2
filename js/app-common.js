/* Floating ambulance button + offline bar + install prompt (all pages) */
(function () {
  function root() { return (window.FA && FA.ROOT) || ""; }
  document.addEventListener("DOMContentLoaded", function () {
    if (!/emergency|chat-ai|login|signup/.test(location.pathname)) {
      var a = document.createElement("a");
      a.className = "fa-call"; a.href = "tel:123"; a.setAttribute("aria-label", "اتصل بالإسعاف 123");
      a.innerHTML = '<i class="fa-solid fa-phone"></i><span>إسعاف 123</span>';
      document.body.appendChild(a);
    }
    var bar = document.createElement("div"); bar.className = "fa-offline"; bar.textContent = "أنت غير متصل بالإنترنت، المحتوى المحفوظ ما زال متاحًا";
    document.body.appendChild(bar);
    function upd() { bar.style.display = navigator.onLine ? "none" : "block"; }
    window.addEventListener("online", upd); window.addEventListener("offline", upd); upd();
  });
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    document.addEventListener("DOMContentLoaded", show);
    if (document.readyState !== "loading") show();
  });
  function show() {
    if (!deferred || document.querySelector(".fa-install")) return;
    var b = document.createElement("button"); b.className = "fa-install-link"; b.textContent = "📲 ثبّت التطبيق على جهازك";
    b.onclick = function () { deferred.prompt(); deferred.userChoice.then(function () { b.remove(); deferred = null; }); };
    var f = document.querySelector("footer"); if (f) f.appendChild(b); /* pages without a footer get no install prompt */
  }
})();
