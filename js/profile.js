(function () {
  var box = document.getElementById("profileBox");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render() {
    if (!FA.user) {
      box.innerHTML = '<div class="pf-card" style="text-align:center"><h2>سجّل دخولك لعرض حسابك</h2><p>تقدمك في الدروس والاختبارات بيتحفظ على حسابك.</p><p><a class="pf-btn" href="login-page-main/login.html">تسجيل دخول</a> <a class="pf-btn alt" href="login-page-main/signup.html">إنشاء حساب</a></p></div>';
      return;
    }
    var p = FA.profile || {}, u = FA.user;
    var name = ((p.first_name || "") + " " + (p.last_name || "")).trim() || FA.displayName();
    var rows = window.FA_TOPICS.map(function (t) {
      var q = FA.quizBest(t.slug), v = FA.videoDone(t.slug), pass = FA.passed(t.slug);
      return "<tr><td>" + esc(t.title) + "</td><td>" + (v ? "✔" : "—") + "</td><td>" + (q ? q.best + "/" + q.total : "—") + "</td><td>" +
        (pass ? '<a class="pf-btn small" href="certificate.html?t=' + t.slug + '">🎓 الشهادة</a>' : "—") + "</td></tr>";
    }).join("");
    var certs = window.FA_TOPICS.filter(function (t) { return FA.passed(t.slug); }).length;
    box.innerHTML = '<div class="pf-card"><h2>أهلًا، ' + esc(name) + '</h2><ul class="pf-info">' +
      "<li><b>البريد:</b> " + esc(u.email) + "</li>" +
      (p.age ? "<li><b>العمر:</b> " + esc(p.age) + "</li>" : "") +
      (p.governorate ? "<li><b>المحافظة:</b> " + esc(p.governorate) + "</li>" : "") +
      (p.blood_type ? "<li><b>فصيلة الدم:</b> " + esc(p.blood_type) + "</li>" : "") +
      '</ul><p><b>الشهادات:</b> ' + certs + " من " + window.FA_TOPICS.length + '</p><button class="pf-btn alt" id="pfOut">تسجيل الخروج</button></div>' +
      '<div class="pf-card"><h3>تقدمك في الدروس</h3><div style="overflow:auto"><table class="pf-table"><thead><tr><th>الدرس</th><th>شاهدت</th><th>أفضل نتيجة</th><th>شهادة</th></tr></thead><tbody>' + rows + "</tbody></table></div></div>";
    document.getElementById("pfOut").onclick = FA.signOut;
  }
  FA.ready.then(render);
  document.addEventListener("fa-ready", render);
})();
