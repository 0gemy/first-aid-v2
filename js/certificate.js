(function () {
  var params = new URLSearchParams(location.search);
  var topic = window.FA_topicBySlug(params.get("t"));
  var box = document.getElementById("certBox");
  function msg(html) { box.innerHTML = '<p style="font:600 18px Cairo;text-align:center;padding:30px">' + html + "</p>"; }
  if (!topic) { msg('الشهادة غير موجودة. <a href="Education/Education.html">ارجع للدروس</a>'); return; }

  function draw(name) {
    var q = FA.quizBest(topic.slug);
    if (!FA.passed(topic.slug)) { msg('لازم تجتاز اختبار «' + topic.title + '» بنسبة ' + (FA_CONFIG.PASS_PERCENT) + '% على الأقل علشان تاخد الشهادة. <a href="Education/Education.html">اختبر نفسك</a>'); return; }
    var W = 1600, H = 1130, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d");
    x.fillStyle = "#fffaf0"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#650101"; x.lineWidth = 14; x.strokeRect(40, 40, W - 80, H - 80);
    x.strokeStyle = "#c9a24b"; x.lineWidth = 4; x.strokeRect(70, 70, W - 140, H - 140);
    x.direction = "rtl"; x.textAlign = "center";
    function t(s, y, size, w, col) { x.font = w + " " + size + "px Cairo, sans-serif"; x.fillStyle = col; x.fillText(s, W / 2, y); }
    var img = new Image();
    img.onload = function () {
      x.drawImage(img, W / 2 - 80, 110, 160, 160);
      t("الصحة والسلامة", 340, 44, 700, "#650101");
      t("شهادة إتمام", 450, 96, 800, "#650101");
      t("تشهد منصة الصحة والسلامة بأن", 540, 38, 500, "#333");
      t(name, 650, 84, 800, "#1d1d1d");
      x.strokeStyle = "#c9a24b"; x.lineWidth = 3; x.beginPath(); x.moveTo(400, 680); x.lineTo(W - 400, 680); x.stroke();
      t("قد أتمّ بنجاح درس واختبار", 760, 38, 500, "#333");
      t("«" + topic.title + "»", 850, 70, 800, "#650101");
      var pct = Math.round(q.best / q.total * 100);
      t("بنتيجة " + q.best + " من " + q.total + " (" + pct + "%)", 930, 40, 700, "#1d8e4f");
      var d = new Date(q.at || Date.now()).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
      t(d, 1030, 30, 500, "#555");
      box.innerHTML = "";
      c.style.cssText = "width:100%;height:auto;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.2)";
      box.appendChild(c);
      var dl = document.getElementById("certDl"); dl.style.display = "inline-block";
      dl.onclick = function () { var a = document.createElement("a"); a.download = "certificate-" + topic.slug + ".png"; a.href = c.toDataURL("image/png"); a.click(); };
    };
    img.src = "img/IMG-20260308-WA0043 (1).svg";
  }

  function go() {
    var name = (FA.user && ((FA.profile && (FA.profile.first_name + " " + (FA.profile.last_name || ""))) || FA.displayName())) || "";
    name = (name || "").trim();
    if (!name) {
      box.innerHTML = '<div style="text-align:center;padding:30px;font-family:Cairo"><p style="font-size:18px">اكتب اسمك كما تريده على الشهادة</p><input id="certName" style="padding:10px 16px;font:600 18px Cairo;border-radius:30px;border:1px solid #ccc;min-width:260px;text-align:center"> <button id="certGo" style="padding:10px 22px;border:0;border-radius:30px;background:#650101;color:#fff;font:700 16px Cairo;cursor:pointer">إنشاء الشهادة</button></div>';
      document.getElementById("certGo").onclick = function () { var v = document.getElementById("certName").value.trim(); if (v) document.fonts.load("700 40px Cairo", "ع").then(function () { draw(v); }); };
      return;
    }
    document.fonts.load("800 40px Cairo", "ع").then(function () { draw(name); });
  }
  var started = false;
  function start() { if (started) return; started = true; go(); }
  FA.ready.then(start);
})();
