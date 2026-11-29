/* Education page: progress, search, video completion, certificates */
(function () {
  var cards = [].slice.call(document.querySelectorAll(".video-card"));
  if (!cards.length) return;
  cards.forEach(function (c) {
    var a = c.querySelector(".quiz-btn"), t = a && window.FA_topicByQuizFile(a.getAttribute("href"));
    if (t) c.dataset.topic = t.slug;
    var v = c.querySelector("video");
    if (v && t) v.addEventListener("ended", function () { window.FA && FA.saveVideo(t.slug).then(render); });
    if (v && t) v.addEventListener("timeupdate", function () { if (v.duration && v.currentTime / v.duration > 0.9) { window.FA && FA.saveVideo(t.slug).then(render); } });
  });

  var holder = document.querySelector(".search-box");
  var banner = document.createElement("div"); banner.className = "fa-progress-banner";
  if (holder) holder.parentNode.insertBefore(banner, holder);

  function render() {
    var done = 0, total = cards.length;
    cards.forEach(function (c) {
      var s = c.dataset.topic; if (!s) return;
      var old = c.querySelector(".fa-badges"); if (old) old.remove();
      var q = FA.quizBest(s), v = FA.videoDone(s), pass = FA.passed(s);
      var d = document.createElement("div"); d.className = "fa-badges";
      d.innerHTML = (v ? '<span class="fa-badge ok">✔ شاهدت الدرس</span>' : '<span class="fa-badge">لم تشاهد الدرس</span>') +
        (q ? '<span class="fa-badge ' + (pass ? "gold" : "") + '">أفضل نتيجة: ' + q.best + "/" + q.total + "</span>" : '<span class="fa-badge">لم تختبر نفسك</span>');
      c.insertBefore(d, c.querySelector(".quiz-btn"));
      var oc = c.querySelector(".fa-cert-btn"); if (oc) oc.remove();
      if (pass) {
        var a = document.createElement("a"); a.className = "fa-cert-btn"; a.href = "../certificate.html?t=" + s; a.textContent = "🎓 شهادتك";
        c.appendChild(a); done++;
      }
    });
    var logged = window.FA && FA.user;
    banner.innerHTML = '<strong>تقدّمك: ' + done + " من " + total + ' شهادات</strong><div class="bar"><i style="width:' + Math.round(done / total * 100) + '%"></i></div>' +
      (logged ? '<a href="../profile.html">حسابي</a>' : '<span>سجّل دخولك لحفظ تقدمك على حسابك: <a href="../login-page-main/login.html">تسجيل دخول</a></span>');
  }
  render();
  document.addEventListener("fa-ready", render);

  /* working search */
  var input = document.getElementById("searchInput");
  function norm(s) { return (s || "").replace(/[\u064B-\u065F]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim(); }
  if (input) input.addEventListener("input", function () {
    var q = norm(input.value);
    cards.forEach(function (c) {
      var t = norm((c.querySelector(".video-title") || {}).textContent);
      c.classList.toggle("fa-hidden", q && t.indexOf(q) === -1);
    });
  });
})();
