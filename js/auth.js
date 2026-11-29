/* Shared auth + progress layer: Supabase (email/password + Google) with local-first progress. */
(function () {
  var cfg = window.FA_CONFIG || {};
  var script = document.currentScript;
  var ROOT = script ? script.src.replace(/js\/auth\.js.*$/, "") : "./";
  var LS = "fa-progress-v1";
  var sb = null;
  if (window.supabase && cfg.SUPABASE_URL) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "fa-auth" }
    });
  }

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LS)) || { quiz: {}, videos: {} }; }
    catch (e) { return { quiz: {}, videos: {} }; }
  }
  function writeLocal(d) { try { localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {} }

  var FA = {
    ROOT: ROOT, sb: sb, user: null, profile: null,
    errorAr: function (e) {
      var m = (e && (e.message || e.error_description || e)) + "";
      if (/Invalid login/i.test(m)) return "البريد الإلكتروني أو كلمة المرور غير صحيحة";
      if (/already registered|already been registered/i.test(m)) return "هذا البريد مسجل بالفعل، جرّب تسجيل الدخول";
      if (/Password should/i.test(m)) return "كلمة المرور ضعيفة، استخدم 8 أحرف على الأقل";
      if (/rate limit|too many/i.test(m)) return "محاولات كثيرة، انتظر قليلًا ثم حاول مرة أخرى";
      if (/Email not confirmed/i.test(m)) return "لازم تأكد بريدك الإلكتروني أولًا";
      if (/valid email|invalid format/i.test(m)) return "اكتب بريدًا إلكترونيًا صحيحًا";
      if (/network|fetch/i.test(m)) return "مشكلة في الاتصال بالإنترنت";
      return "حصل خطأ، حاول مرة أخرى";
    },
    getLocal: readLocal,

    signIn: function (email, password) {
      return sb.auth.signInWithPassword({ email: email, password: password });
    },
    signUp: function (email, password, meta) {
      return sb.auth.signUp({ email: email, password: password, options: { data: meta || {}, emailRedirectTo: ROOT + "index.html" } });
    },
    google: function () {
      return sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: ROOT + "index.html" } });
    },
    signOut: function () {
      return sb.auth.signOut().then(function () { location.href = ROOT + "index.html"; });
    },
    reset: function (email) {
      return sb.auth.resetPasswordForEmail(email, { redirectTo: ROOT + "login-page-main/login.html" });
    },

    ensureProfile: function () {
      if (!sb || !FA.user) return Promise.resolve(null);
      var u = FA.user, m = u.user_metadata || {};
      return sb.from("fa_profiles").select("*").eq("id", u.id).maybeSingle().then(function (r) {
        if (r.data) { FA.profile = r.data; return r.data; }
        var full = m.full_name || m.name || "";
        var parts = full.split(" ");
        var row = {
          id: u.id, email: u.email,
          first_name: m.first_name || parts[0] || null,
          last_name: m.last_name || parts.slice(1).join(" ") || null,
          age: m.age ? parseInt(m.age, 10) : null,
          gender: m.gender || null, governorate: m.governorate || null, blood_type: m.blood_type || null
        };
        return sb.from("fa_profiles").upsert(row).select().maybeSingle().then(function (r2) {
          FA.profile = r2.data || row; return FA.profile;
        });
      });
    },
    displayName: function () {
      var p = FA.profile || {}, u = FA.user || {}, m = u.user_metadata || {};
      return p.first_name || (m.full_name || m.name || "").split(" ")[0] || (u.email || "").split("@")[0] || "";
    },

    /* ---------- progress (local first, cloud when logged in) ---------- */
    quizBest: function (slug) { var q = readLocal().quiz[slug]; return q || null; },
    videoDone: function (slug) { return !!readLocal().videos[slug]; },
    passed: function (slug) {
      var q = FA.quizBest(slug);
      return !!q && Math.round((q.best / q.total) * 100) >= (cfg.PASS_PERCENT || 70);
    },
    saveQuiz: function (slug, score, total) {
      var d = readLocal(), cur = d.quiz[slug];
      d.quiz[slug] = { best: Math.max(score, cur ? cur.best : 0), total: total, last: score, at: Date.now(), tries: (cur ? cur.tries : 0) + 1 };
      writeLocal(d);
      if (sb && FA.user) return sb.from("fa_quiz_results").insert({ topic: slug, score: score, total: total });
      return Promise.resolve();
    },
    saveVideo: function (slug) {
      var d = readLocal(); if (d.videos[slug]) return Promise.resolve();
      d.videos[slug] = Date.now(); writeLocal(d);
      if (sb && FA.user) return sb.from("fa_video_progress").upsert({ user_id: FA.user.id, topic: slug });
      return Promise.resolve();
    },
    sync: function () {
      if (!sb || !FA.user) return Promise.resolve();
      var d = readLocal();
      return Promise.all([
        sb.from("fa_quiz_results").select("topic,score,total,created_at").order("created_at"),
        sb.from("fa_video_progress").select("topic")
      ]).then(function (rs) {
        var quiz = rs[0].data || [], vids = rs[1].data || [];
        var cloudBest = {};
        quiz.forEach(function (r) {
          var c = cloudBest[r.topic] || { best: 0, tries: 0 };
          c.best = Math.max(c.best, r.score); c.total = r.total; c.last = r.score; c.tries++;
          c.at = new Date(r.created_at).getTime(); cloudBest[r.topic] = c;
        });
        var up = [];
        Object.keys(d.quiz).forEach(function (s) {
          if (!cloudBest[s] && d.quiz[s].best != null) up.push({ topic: s, score: d.quiz[s].best, total: d.quiz[s].total });
          else if (cloudBest[s] && d.quiz[s].best > cloudBest[s].best) { up.push({ topic: s, score: d.quiz[s].best, total: d.quiz[s].total }); cloudBest[s].best = d.quiz[s].best; }
        });
        Object.keys(cloudBest).forEach(function (s) {
          var l = d.quiz[s]; var c = cloudBest[s];
          d.quiz[s] = { best: Math.max(c.best, l ? l.best : 0), total: c.total, last: c.last, at: c.at, tries: Math.max(c.tries, l ? l.tries : 0) };
        });
        var vup = [];
        vids.forEach(function (v) { d.videos[v.topic] = d.videos[v.topic] || Date.now(); });
        var have = {}; vids.forEach(function (v) { have[v.topic] = 1; });
        Object.keys(d.videos).forEach(function (s) { if (!have[s]) vup.push({ user_id: FA.user.id, topic: s }); });
        writeLocal(d);
        var jobs = [];
        if (up.length) jobs.push(sb.from("fa_quiz_results").insert(up));
        if (vup.length) jobs.push(sb.from("fa_video_progress").upsert(vup));
        return Promise.all(jobs);
      }).catch(function (e) { console.warn("sync", e); });
    }
  };

  function renderNav() {
    if (!FA.user) return;
    [].forEach.call(document.querySelectorAll(".btn-login"), function (login) { login.textContent = "مرحبًا، " + FA.displayName(); login.href = ROOT + "profile.html"; });
    [].forEach.call(document.querySelectorAll(".btn-register"), function (reg) { reg.textContent = "خروج"; reg.href = "#"; reg.onclick = function (e) { e.preventDefault(); FA.signOut(); }; });
  }

  FA.ready = (function () {
    if (!sb) return Promise.resolve(null);
    return sb.auth.getSession().then(function (r) {
      FA.user = r.data.session ? r.data.session.user : null;
      if (!FA.user) return null;
      return FA.ensureProfile().then(function () { return FA.sync(); });
    }).then(function () { renderNav(); document.dispatchEvent(new CustomEvent("fa-ready", { detail: FA })); return FA; })
      .catch(function (e) { console.warn(e); return FA; });
  })();
  if (sb) sb.auth.onAuthStateChange(function (ev, session) {
    var had = !!FA.user;
    FA.user = session ? session.user : null;
    if (ev === "SIGNED_IN" && !had) {
      setTimeout(function () { FA.ensureProfile().then(FA.sync).then(function () { renderNav(); document.dispatchEvent(new CustomEvent("fa-ready", { detail: FA })); }); }, 0);
    }
  });
  window.FA = FA;
})();
