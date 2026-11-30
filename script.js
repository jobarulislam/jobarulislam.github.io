const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Theme: light → dark → hacker ----
const themes = ["light", "dark", "hacker"];
const icons = { light: "🌞", dark: "🌙", hacker: "💀" };
const themeBtn = document.getElementById("theme");
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = icons[t];
  try { localStorage.setItem("theme", t); } catch (e) {}
}
setTheme(themes.includes(saved) ? saved : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.onclick = () => setTheme(themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length]);

// ---- Mobile menu ----
const menu = document.getElementById("menu");
document.getElementById("burger").onclick = () => menu.classList.toggle("open");
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

// ---- Typed roles ----
const roles = ["Cybersecurity Enthusiast", "Ethical Hacker (CEH-trained)", "Network Security Learner",
  "Competitive Programmer", "Researcher", "Web Developer"];
const typed = document.getElementById("typed");
if (!reduced) {
  let r = 0, i = roles[0].length, del = true;
  (function tick() {
    const word = roles[r];
    typed.textContent = word.slice(0, i);
    if (del) { i--; if (i < 0) { del = false; r = (r + 1) % roles.length; i = 0; } }
    else { i++; if (i > roles[r].length) { del = true; return setTimeout(tick, 1600); } }
    setTimeout(tick, del ? 35 : 70);
  })();
}

// ---- Terminal animation ----
const script = [
  ["$ ", "whoami"],
  ["", "md-jobarul-islam  // CSE @ AIUB"],
  ["$ ", "cat major.txt"],
  ["", "Cybersecurity & Networking"],
  ["$ ", "nmap -sV jobarul.github.io"],
  ["h", "PORT      STATE  SERVICE"],
  ["", "22/tcp    open   pentesting"],
  ["", "80/tcp    open   networking"],
  ["", "443/tcp   open   research"],
  ["", "1337/tcp  open   competitive-programming"],
  ["$ ", "./internship --from jan-2027"],
  ["h", "[✓] ready to join your team 🚀"],
];
const term = document.getElementById("term");
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function renderAll() {
  term.innerHTML = script.map(([p, t]) =>
    p === "$ " ? `<span class="p">$ </span><span class="c">${esc(t)}</span>` :
    `<span class="${p === "h" ? "h" : "o"}">${esc(t)}</span>`).join("\n");
}
if (reduced) renderAll();
else {
  let line = 0, ch = 0, html = "";
  (function type() {
    if (line >= script.length) { setTimeout(() => { line = 0; ch = 0; html = ""; type(); }, 6000); return; }
    const [p, t] = script[line];
    if (p === "$ ") {
      if (ch === 0) html += `<span class="p">$ </span>`;
      ch++;
      term.innerHTML = html + `<span class="c">${esc(t.slice(0, ch))}</span><span class="caret">▋</span>`;
      if (ch < t.length) return setTimeout(type, 55);
      html += `<span class="c">${esc(t)}</span>\n`;
    } else {
      html += `<span class="${p === "h" ? "h" : "o"}">${esc(t)}</span>\n`;
      term.innerHTML = html;
    }
    line++; ch = 0;
    setTimeout(type, p === "$ " ? 350 : 120);
  })();
}

// ---- Project filters ----
document.querySelectorAll(".filters button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b));
  document.querySelectorAll(".proj").forEach(p => p.classList.toggle("hide", b.dataset.f !== "all" && p.dataset.cat !== b.dataset.f));
});

// ---- Count-up stats ----
function countUp(el) {
  const end = +el.dataset.count, suf = el.dataset.suffix || "";
  if (reduced) { el.textContent = end + suf; return; }
  let n = 0; const step = Math.max(1, Math.ceil(end / 40));
  const t = setInterval(() => { n = Math.min(end, n + step); el.textContent = n + suf; if (n >= end) clearInterval(t); }, 30);
}

// ---- Scroll reveal + nav highlight ----
const links = [...menu.querySelectorAll("a")];
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-40% 0px -55% 0px" });
const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show");
  e.target.querySelectorAll("[data-count]").forEach(countUp);
  revealIO.unobserve(e.target);
}), { threshold: 0.05 });
document.querySelectorAll("main section").forEach(s => {
  if (!s.classList.contains("hero")) s.classList.add("reveal");
  navIO.observe(s); revealIO.observe(s);
});

document.getElementById("year").textContent = new Date().getFullYear();
