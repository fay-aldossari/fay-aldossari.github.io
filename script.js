/* ==========================================================
   1. Language switch (English <-> Arabic, LTR <-> RTL)
   2. Chat window: answers questions about me, typing them out
   ========================================================== */

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Chat content ---------- */
const CHAT = {
  en: {
    intro: { q: "Who is Fay?", a: "A front-end developer at the Saudi Industrial Development Fund. I build Angular apps, including an AI chatbot interface and a Procure-to-Pay system, and I specialize in interfaces that work in both Arabic and English." },
    chips: [
      { q: "What are you working on?", a: "The front-end of an AI chatbot that runs on local language models through Ollama, and contract generation as PDF files with Carbone in the fund's Procure-to-Pay system.", go: "#work" },
      { q: "How did you start at SIDF?", a: "I joined as an IT co-op trainee in 2024, rotated through networking, cybersecurity and software development, and was hired full-time as a front-end developer after the program.", go: "#experience" },
      { q: "Which tech do you use?", a: "Angular and TypeScript every day, plus HTML, CSS, Git and Figma. I'm also CAPM certified.", go: "#skills" },
      { q: "How can I reach you?", a: "Email is fastest: Fay.fbm@gmail.com. You can also find me on LinkedIn, or download my CV from the top of this page.", go: "#contact" },
    ],
  },
  ar: {
    intro: { q: "مين في؟", a: "مطوّرة واجهات أمامية في صندوق التنمية الصناعية السعودي. أبني تطبيقات Angular، منها واجهة شات بوت بالذكاء الاصطناعي ونظام للمشتريات والدفع، وتخصصي الواجهات اللي تشتغل بالعربي والإنجليزي." },
    chips: [
      { q: "وش تشتغلين عليه؟", a: "الواجهة الأمامية لشات بوت بالذكاء الاصطناعي يشتغل على نماذج لغوية محلية عبر Ollama، وإنشاء العقود كملفات PDF باستخدام Carbone في نظام المشتريات والدفع.", go: "#work" },
      { q: "كيف بديتي في الصندوق؟", a: "بديت متدربة تعاونية في ٢٠٢٤، وتنقلت بين الشبكات والأمن السيبراني وتطوير البرمجيات، وتوظفت بدوام كامل كمطوّرة واجهات بعد البرنامج.", go: "#experience" },
      { q: "وش التقنيات اللي تستخدمينها؟", a: "Angular وTypeScript يوميًا، ومعها HTML وCSS وGit وFigma. وعندي شهادة CAPM في إدارة المشاريع.", go: "#skills" },
      { q: "كيف أتواصل معك؟", a: "الإيميل أسرع: Fay.fbm@gmail.com. وتقدر تلقاني في LinkedIn، أو تحمّل سيرتي الذاتية من أعلى الصفحة.", go: "#contact" },
    ],
  },
};

const chatBody = document.getElementById("chatBody");
const chatChips = document.getElementById("chatChips");
let history = [];       // [{ type: "intro" | index }] so we can re-render after a language switch
let typingTimer = null;

function addMessage(text, who) {
  const el = document.createElement("div");
  el.className = "msg " + who;
  el.textContent = text;
  chatBody.appendChild(el);
  chatBody.scrollTop = chatBody.scrollHeight;
  return el;
}

/** Types a bot reply a few characters at a time, like a streamed AI answer */
function typeReply(text, done) {
  const el = addMessage("", "bot typing");
  if (reduceMotion) {
    el.textContent = text;
    el.classList.remove("typing");
    return done && done();
  }
  let i = 0;
  clearInterval(typingTimer);
  typingTimer = setInterval(() => {
    i += 2;
    el.textContent = text.slice(0, i);
    chatBody.scrollTop = chatBody.scrollHeight;
    if (i >= text.length) {
      clearInterval(typingTimer);
      el.classList.remove("typing");
      done && done();
    }
  }, 18);
}

function setChipsDisabled(disabled) {
  chatChips.querySelectorAll(".chip").forEach((c) => (c.disabled = disabled));
}

function renderChips() {
  const lang = root.dataset.lang;
  chatChips.innerHTML = "";
  CHAT[lang].chips.forEach((chip, index) => {
    if (history.includes(index)) return; // hide questions already asked
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = chip.q;
    btn.addEventListener("click", () => ask(index));
    chatChips.appendChild(btn);
  });
}

function ask(index) {
  const chip = CHAT[root.dataset.lang].chips[index];
  history.push(index);
  addMessage(chip.q, "user");
  setChipsDisabled(true);
  typeReply(chip.a, () => renderChips());
}

/** Rebuild the whole conversation instantly (used after switching language) */
function rebuildChat() {
  clearInterval(typingTimer);
  const lang = root.dataset.lang;
  chatBody.innerHTML = "";
  addMessage(CHAT[lang].intro.q, "user");
  addMessage(CHAT[lang].intro.a, "bot");
  history.forEach((i) => {
    addMessage(CHAT[lang].chips[i].q, "user");
    addMessage(CHAT[lang].chips[i].a, "bot");
  });
  renderChips();
}

function startChat() {
  const lang = root.dataset.lang;
  addMessage(CHAT[lang].intro.q, "user");
  setTimeout(() => typeReply(CHAT[lang].intro.a, renderChips), reduceMotion ? 0 : 500);
}

/* ---------- Language ---------- */
function setLanguage(lang, animate) {
  root.dataset.lang = lang;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = lang === "ar" ? "في الدوسري | مطوّرة واجهات أمامية" : "Fay Aldossari | Front-End Developer";
  try { localStorage.setItem("cv-lang", lang); } catch (e) { /* storage blocked */ }

  if (animate && !reduceMotion) {
    document.body.classList.remove("switching");
    void document.body.offsetWidth; // restart the animation
    document.body.classList.add("switching");
  }
}

document.getElementById("langToggle").addEventListener("click", () => {
  setLanguage(root.dataset.lang === "en" ? "ar" : "en", true);
  rebuildChat();
});

/* ---------- Start ---------- */
let saved = null;
try { saved = localStorage.getItem("cv-lang"); } catch (e) { /* ignore */ }
setLanguage(saved === "ar" ? "ar" : "en", false);
startChat();
