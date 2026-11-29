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

  /* ---- fuzzy matching (Arabic normalization + typo tolerance) ---- */
  function nz(s) { return norm(s).replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/(.)\1{2,}/g, "$1$1"); }
  function strip(t) { return t.length > 4 && t.indexOf("ال") === 0 ? t.slice(2) : t; }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) { var cur = [i]; for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[b.length];
  }
  function tokMatch(t, k) {
    t = strip(t); k = strip(k);
    if (t === k) return 1;
    if (k.length <= 3 || t.length <= 3) return 0;
    if (t.length >= 4 && k.length >= 4 && (t.indexOf(k) === 0 || k.indexOf(t) === 0) && Math.min(t.length, k.length) >= 4) return 0.9;
    if (k.length < 5) return 0;
    var m = k.length >= 7 ? 2 : 1;
    return lev(t, k, m) <= m ? 0.8 : 0;
  }
  var STOP = { "في": 1, "من": 1, "على": 1, "ان": 1, "انا": 1, "هو": 1, "ده": 1, "دي": 1, "ايه": 1, "عمل": 1, "اعمل": 1, "لو": 1, "مش": 1, "عن": 1, "و": 1, "يا": 1, "بتاعي": 1, "عندي": 1, "عنده": 1, "حاجه": 1 };
  function scoreEntry(e, toks, q) {
    var s = 0;
    e.kw.forEach(function (k) {
      var nk = nz(k), kt = nk.split(" ").filter(Boolean); if (!kt.length) return;
      if (kt.length > 1 && q.indexOf(nk) !== -1) { s += kt.length * 2 + 1; return; }
      var tot = 0, ok = true;
      kt.forEach(function (kk) { var best = 0; toks.forEach(function (t) { if (STOP[t]) return; var m = tokMatch(t, kk); if (m > best) best = m; }); if (!best) ok = false; tot += best; });
      if (ok) s += tot * (kt.length > 1 ? 1.5 : 1) + (kt.length > 1 ? 1 : 0);
    });
    return s;
  }
  function rank(q) {
    var toks = q.split(" ").filter(Boolean);
    return window.FA_KB.map(function (e) { return { e: e, s: scoreEntry(e, toks, q) }; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
  }
  function findKb(q) { var r = rank(nz(q)); return r.length ? r[0].e : null; }
  window.FA_find = function (t) { var f = findKb(t); return f ? f.id : null; };
  function suggest(q) { return rank(nz(q)).slice(0, 3).map(function (x) { return x.e; }); }
  function danger(q) { return window.FA_DANGER.some(function (k) { return nz(q).indexOf(nz(k)) !== -1; }); }

  var SYSTEM = "أنت مساعد إسعافات أولية لموقع «الصحة والسلامة». تجاوب بالعامية المصرية المبسطة وبشكل مختصر (حتى 120 كلمة) في خطوات مرقمة. " +
    "تجاوب فقط في الإسعافات الأولية والسلامة العامة، ولو السؤال خارج كده اعتذر بلطف ووجّه للإسعافات. لا تصف أدوية بجرعات ولا تشخّص أمراض. " +
    "في أي حالة خطيرة قول اتصل بالإسعاف 123 فورًا. نبّه إن الكلام مش بديل للطبيب. استخدم صيغة محايدة تناسب الرجال والنساء.";

  function askAI(text) {
    if (!cfg.SUPABASE_URL) return Promise.reject();
    var ctrl = new AbortController(), t = setTimeout(function () { ctrl.abort(); }, 20000);
    var msgs = history.slice(-6).concat([{ role: "user", content: text }]);
    return fetch(cfg.SUPABASE_URL + "/functions/v1/first-aid-chat", {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", apikey: cfg.SUPABASE_ANON_KEY, Authorization: "Bearer " + cfg.SUPABASE_ANON_KEY },
      body: JSON.stringify({ messages: msgs })
    }).then(function (r) { clearTimeout(t); return r.json(); }).then(function (j) {
      if (!j || !j.reply || j.reply.length < 15) throw new Error("bad");
      return j.reply;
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
    busy = true;
    var wait = add("ai", "جاري التفكير…", "typing");
    askAI(raw).then(function (out) {
      wait.classList.remove("typing");
      wait.innerHTML = "<div>" + esc(out).replace(/\n/g, "<br>") + "</div>" + DISCLAIMER;
      chatBox.scrollTop = chatBox.scrollHeight;
      history.push({ role: "user", content: raw }, { role: "assistant", content: out });
    }).catch(function () {
      wait.classList.remove("typing");
      if (e) {
        wait.innerHTML = kbHtml(e) + (e.urgent && !danger(q) ? CALL : "") + DISCLAIMER;
        history.push({ role: "user", content: raw }, { role: "assistant", content: e.title });
        return;
      }
      var sg = suggest(raw), all = window.FA_KB.filter(function (x) { return ["burns", "bleeding", "fracture", "choking", "faint", "bites"].indexOf(x.id) !== -1; });
      var list = (sg.length ? sg : all.slice(0, 4));
      wait.innerHTML = (sg.length ? "مش متأكد إني فهمت قصدك. هل تقصد واحدة من دول؟" : "ماقدرتش أفهم الحالة بالظبط. اكتب الإصابة بكلمات بسيطة (زي: رجلي التوت، حرق، جرح، وقعة، سخونية)، أو اختار موضوع:") + '<div class="chips sug"></div><div class="note">لو الحالة خطيرة اتصل بـ 123. معلومات توعوية فقط ومش بديل للطبيب.</div>' + CALL;
      var box = wait.querySelector(".sug");
      list.forEach(function (x) { var bt = document.createElement("button"); bt.type = "button"; bt.textContent = x.title; bt.onclick = function () { add("user", esc(x.title)); add("ai", kbHtml(x) + (x.urgent ? CALL : "") + DISCLAIMER); }; box.appendChild(bt); });
    }).then(function () { busy = false; });
  };
  input.addEventListener("keypress", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); window.sendMessage(); } });
  document.addEventListener("DOMContentLoaded", chips);
  if (document.readyState !== "loading") chips();
})();
