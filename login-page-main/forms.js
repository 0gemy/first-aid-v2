(function () {
  function msg(form, text, type) {
    var m = form.querySelector(".fa-msg");
    if (!m) { m = document.createElement("div"); m.className = "fa-msg"; form.insertBefore(m, form.firstChild); }
    m.textContent = text; m.className = "fa-msg show " + type;
    m.scrollIntoView({ block: "nearest" });
  }
  function busy(btn, on, label) { if (!btn) return; btn.disabled = on; if (label) btn.dataset.l = btn.dataset.l || btn.textContent; btn.textContent = on ? "لحظة…" : (btn.dataset.l || btn.textContent); }
  function googleBtn() { var b = document.querySelector("button.google-btn"); if (b) b.addEventListener("click", function () { FA.google().then(function (r) { if (r.error) alert(FA.errorAr(r.error)); }); }); }
  function go() { var n = new URLSearchParams(location.search).get("next"); location.href = n && /^[\w\-\/.%]+$/.test(n) ? FA.ROOT + n : FA.ROOT + "index.html"; }
  document.addEventListener("DOMContentLoaded", function () {
    googleBtn();
    var form = document.querySelector("form");
    if (!form || !window.FA || !FA.sb) return;
    FA.ready.then(function () { if (FA.user && /login|signup/.test(location.pathname)) go(); });
    var submit = form.querySelector('button[type="submit"]');

    if (/login\.html/.test(location.pathname)) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = form.querySelector('input[type="email"]').value.trim(), pass = form.querySelector("#password").value;
        if (!pass) return msg(form, "اكتب كلمة المرور", "err");
        busy(submit, true, 1);
        FA.signIn(email, pass).then(function (r) {
          if (r.error) { busy(submit, false); return msg(form, FA.errorAr(r.error), "err"); }
          msg(form, "تم تسجيل الدخول، جاري التحويل…", "ok"); setTimeout(go, 600);
        }).catch(function (er) { busy(submit, false); msg(form, FA.errorAr(er), "err"); });
      });
      var forgot = document.querySelector(".forgot");
      if (forgot) forgot.addEventListener("click", function (e) {
        e.preventDefault();
        var email = form.querySelector('input[type="email"]').value.trim();
        if (!email) return msg(form, "اكتب بريدك الإلكتروني أولًا ثم اضغط «نسيت كلمة المرور»", "err");
        FA.reset(email).then(function (r) { msg(form, r.error ? FA.errorAr(r.error) : "لو البريد مسجل هيوصلك رابط لإعادة تعيين كلمة المرور", r.error ? "err" : "ok"); });
      });
    } else {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ""; };
        var email = v("email"), pass = form.querySelector("#password").value;
        if (!v("first_name")) return msg(form, "اكتب الاسم الأول", "err");
        if (!email) return msg(form, "اكتب البريد الإلكتروني", "err");
        if (pass.length < 8) return msg(form, "كلمة المرور لازم تكون 8 أحرف على الأقل", "err");
        if (!form.querySelector("#agree").checked) return msg(form, "لازم توافق على الشروط والأحكام", "err");
        var meta = { first_name: v("first_name"), last_name: v("last_name"), age: v("age"), gender: v("gender"), governorate: v("governorate"), blood_type: v("blood_type") };
        busy(submit, true, 1);
        FA.signUp(email, pass, meta).then(function (r) {
          if (r.error) { busy(submit, false); return msg(form, FA.errorAr(r.error), "err"); }
          if (r.data && r.data.session) { msg(form, "تم إنشاء حسابك بنجاح 🎉", "ok"); setTimeout(go, 800); }
          else { busy(submit, false); msg(form, "تم إنشاء الحساب. افتح بريدك وأكّد الحساب ثم سجّل دخولك.", "ok"); }
        }).catch(function (er) { busy(submit, false); msg(form, FA.errorAr(er), "err"); });
      });
    }
  });
})();
