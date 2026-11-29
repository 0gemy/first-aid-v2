window.FA_TOPICS = [
  { slug: "burns",     title: "الحروق",                  quiz: "الحروق.html" },
  { slug: "choking",   title: "الاختناق",                quiz: "الاختناق.html" },
  { slug: "coma",      title: "الغيبوبة",                quiz: "الغيبوبة.html" },
  { slug: "fractures", title: "الكسور",                  quiz: "الكسور.html" },
  { slug: "cpr",       title: "الإنعاش القلبي الرئوي",   quiz: "الانعاش القلبي.html" },
  { slug: "bleeding",  title: "النزيف",                  quiz: "النزيف.html" },
  { slug: "nosebleed", title: "نزيف الأنف",              quiz: "نزيف الانف.html" },
  { slug: "bites",     title: "اللدغات السامة",          quiz: "اللدغات السامة.html" },
  { slug: "drowning",  title: "إنقاذ الغريق",            quiz: "انقاذ غريق.html" },
  { slug: "breathing", title: "الأزمات التنفسية",        quiz: "الازمات التنفسية.html" },
  { slug: "heat",      title: "الإجهاد الحراري",         quiz: "الاجهادالحراري.html" },
  { slug: "epilepsy",  title: "حالات الصرع",             quiz: "حالات الصرع.html" }
];
window.FA_topicByQuizFile = function (file) {
  file = decodeURIComponent(file || "").split("/").pop().split("?")[0];
  return window.FA_TOPICS.find(function (t) { return t.quiz === file; }) || null;
};
window.FA_topicBySlug = function (s) {
  return window.FA_TOPICS.find(function (t) { return t.slug === s; }) || null;
};
