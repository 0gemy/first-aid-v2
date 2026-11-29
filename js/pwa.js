if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    var s = document.querySelector('script[src$="js/pwa.js"]');
    var root = s ? s.src.replace(/js\/pwa\.js.*$/, "") : "./";
    navigator.serviceWorker.register(root + "sw.js", { scope: root }).catch(function (e) { console.warn("sw", e); });
  });
}
