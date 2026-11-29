(function () {
  var chatBox = document.querySelector(".chat-box");
  var input = document.getElementById("userQuestion");
  var cfg = window.FA_CONFIG || {};
  var history = [];

  function norm(s) {
    return (s || "").toLowerCase().replace(/[\u064B-\u065F\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[؟?!.,،:؛"'()]/g, " ").replace(/\s+/g, " ").trim();
  }
  function add(who, html, cls) {
    var d = document.createElement("div");
    d.className = "message " + who + (cls ? " " + cls : "");
    d.innerHTML = html;
    chatBox.appendChild(d); chatBox.scrollTop = chatBox.scrollHeight;
    return d;
  }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function kbHtml(e) {
    return "<strong>" + e.title + "</strong><ol>" + e.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
  }
  var CALL = '<a class="call-link" href="tel:123">📞 اتصل بالإسعاف 123</a>';
  var DISCLAIMER = '<div class="note">معلومات توعوية فقط ومش بديل للطبيب. في الحالات الخطرة اتصل بـ 123.</div>';

  function findKb(q) {
    var best = null, bs = 0;
    window.FA_KB.forEach(function (e) {
      var s = 0;
      e.kw.forEach(function (k) { var nk = norm(k); var hit = nk.length <= 3 ? (" " + q + " ").indexOf(" " + nk + " ") !== -1 : q.indexOf(nk) !== -1; if (hit) s += nk.split(" ").length + 1; });
      if (s > bs) { bs = s; best = e; }
    });
    return bs > 0 ? best : null;
  }
  function danger(q) { return window.FA_DANGER.some(function (k) { return q.indexOf(norm(k)) !== -1; }); }

  var SYSTEM = "أنت مساعد إسعافات أولية لموقع «الصحة والسلامة». تجاوب بالعامية المصرية المبسطة وبشكل مختصر (حتى 120 كلمة) في خطوات مرقمة. " +
    "تجاوب فقط في الإسعافات الأولية والسلامة العامة، ولو السؤال خارج كده اعتذر بلطف ووجّه للإسعافات. لا تصف أدوية بجرعات ولا تشخّص أمراض. " +
    "في أي حالة خطيرة قول اتصل بالإسعاف 123 فورًا. نبّه إن الكلام مش بديل للطبيب. استخدم صيغة محايدة تناسب الرجال والنساء.";

  function askAI(text) {
    if (!cfg.AI_ENDPOINT) return Promise.reject();
    var ctrl = new AbortController(), t = setTimeout(function () { ctrl.abort(); }, 14000);
    var msgs = [{ role: "system", content: SYSTEM }].concat(history.slice(-6), [{ role: "user", content: text }]);
    return fetch(cfg.AI_ENDPOINT, {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
      body: JSON.stringify({ model: "openai", messages: msgs, temperature: 0.3, private: true })
    }).then(function (r) { clearTimeout(t); return r.json(); }).then(function (j) {
      var c = j && j.choices && j.choices[0];
      var out = c && c.message && c.message.content;
      if (!out || (c.finish_reason && c.finish_reason !== "stop") || !/[\u0600-\u06FF]/.test(out) || out.length < 20) throw new Error("bad");
      return out;
    });
  }

  function chips() {
    var c = document.querySelector(".chips"); if (!c) return;
    ["حروق", "جرح ونزيف", "اختناق", "كسر", "إغماء", "لدغة", "ضربة شمس", "توقف القلب"].forEach(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = function () { input.value = t; window.sendMessage(); };
      c.appendChild(b);
    });
  }

  var busy = false;
  window.sendMessage = function () {
    var raw = input.value.trim(); if (!raw || busy) return;
    var hello = document.querySelector(".ai-response-display"); if (hello) hello.parentNode.style.display = "none";
    add("user", esc(raw)); input.value = "";
    var q = norm(raw), e = findKb(q);
    if (danger(q)) add("ai", '<div class="alert">⚠️ حالة ممكن تكون خطيرة. اتصل بالإسعاف الآن.</div>' + CALL, "urgent");
    if (e) {
      add("ai", kbHtml(e) + (e.urgent && !danger(q) ? CALL : "") + DISCLAIMER);
      history.push({ role: "user", content: raw }, { role: "assistant", content: e.title });
      return;
    }
    busy = true;
    var wait = add("ai", "جاري التفكير…", "typing");
    askAI(raw).then(function (out) {
      wait.classList.remove("typing");
      wait.innerHTML = "<div>" + esc(out).replace(/\n/g, "<br>") + "</div>" + DISCLAIMER;
      history.push({ role: "user", content: raw }, { role: "assistant", content: out });
    }).catch(function () {
      wait.classList.remove("typing");
      wait.innerHTML = "ماقدرتش أفهم سؤالك بالظبط. جرّب تكتب الحالة بكلمات بسيطة زي: <b>حرق، جرح، كسر، اختناق، إغماء، لدغة، ضربة شمس</b>، أو اختار من الأزرار تحت. لو الحالة خطيرة اتصل بـ 123." + CALL;
    }).then(function () { busy = false; });
  };
  input.addEventListener("keypress", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); window.sendMessage(); } });
  document.addEventListener("DOMContentLoaded", chips);
  if (document.readyState !== "loading") chips();
})();
