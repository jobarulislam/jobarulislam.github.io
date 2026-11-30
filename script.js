const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---- Theme: light → dark → hacker ----
const themes = ["light", "dark", "hacker"];
const icons = { light: "🌞", dark: "🌙", hacker: "💀" };
const themeBtn = $("#theme");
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
const menu = $("#menu");
$("#burger").onclick = () => menu.classList.toggle("open");
$$("a", menu).forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

// ---- Typed roles ----
let roles = [];
try { roles = JSON.parse(document.body.dataset.roles || "[]"); } catch (e) {}
const typed = $("#typed");
if (typed && roles.length > 1 && !reduced) {
  let r = 0, i = roles[0].length, del = true;
  (function tick() {
    typed.textContent = roles[r].slice(0, i);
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
const term = $("#term");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const termIn = $("#termIn"), termLine = $("#termLine"), termBody = $("#termBody");
let interactive = false, introDone = false;

function out(text, cls = "o") {
  term.insertAdjacentHTML("beforeend", `<span class="${cls}">${text}</span>\n`);
  termBody.scrollTop = termBody.scrollHeight;
}
function echoCmd(cmd) { term.insertAdjacentHTML("beforeend", `<span class="p">$ </span><span class="c">${esc(cmd)}</span>\n`); }

function startInteractive() {
  if (interactive) return;
  interactive = true; introDone = true;
  term.innerHTML = script.map(([p, t]) => p === "$ " ? `<span class="p">$ </span><span class="c">${esc(t)}</span>` :
    `<span class="${p === "h" ? "h" : "o"}">${esc(t)}</span>`).join("\n") + "\n";
  out("");
  out("🏴 Psst… this terminal is real. Type <b>help</b> and capture the flag!", "h");
  termLine.hidden = false;
  termBody.scrollTop = termBody.scrollHeight;
}

if (term) {
  if (reduced) startInteractive();
  else {
    let line = 0, ch = 0, html = "";
    (function type() {
      if (introDone) return;
      if (line >= script.length) return startInteractive();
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
  $("#terminal").addEventListener("click", () => {
    if (!interactive) startInteractive();
    if (window.getSelection().toString() === "") termIn.focus({ preventScroll: true });
  });
  if (window.CTF) window.CTF.init({ out, echoCmd, esc, term, termIn, termBody });
}

// ---- Project filters (hide buttons for empty categories) ----
const projs = $$(".proj");
const showMore = $("#showMore");
const VISIBLE = 6;
function collapse(on) {
  projs.forEach((p, i) => p.classList.toggle("collapsed", on && i >= VISIBLE));
  if (showMore) showMore.hidden = !on || projs.length <= VISIBLE;
}
let expanded = false;
collapse(true);
if (showMore) showMore.onclick = () => { expanded = true; collapse(false); };
$$(".filters button").forEach(b => {
  if (b.dataset.f !== "all" && !projs.some(p => p.dataset.cat === b.dataset.f)) b.remove();
  b.onclick = () => {
    $$(".filters button").forEach(x => x.classList.toggle("on", x === b));
    projs.forEach(p => p.classList.toggle("hide", b.dataset.f !== "all" && p.dataset.cat !== b.dataset.f));
    collapse(b.dataset.f === "all" && !expanded);
  };
});

// ---- Safe external links + close mobile menu on outside click ----
$$('a[target="_blank"]').forEach(a => a.rel = "noopener noreferrer");
document.addEventListener("click", e => {
  if (menu.classList.contains("open") && !menu.contains(e.target) && e.target.id !== "burger") menu.classList.remove("open");
});

// ---- Shorts: YouTube / Shorts / mp4 ----
function ytId(u) {
  const m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|embed\/|watch\?v=|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}
$$(".short-frame").forEach(f => {
  const u = (f.dataset.video || "").trim();
  if (!u) return;
  const id = ytId(u);
  if (id) {
    f.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" loading="lazy"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) {
    f.innerHTML = `<video src="${u}" controls playsinline preload="metadata"></video>`;
  } else {
    f.innerHTML = `<a class="link" href="${u}" target="_blank" rel="noopener">▶ Watch video</a>`;
  }
});

// ---- Code: highlight + copy ----
if (window.hljs) $$("pre code").forEach(el => window.hljs.highlightElement(el));
$$(".copy").forEach(btn => btn.onclick = async () => {
  try { await navigator.clipboard.writeText(btn.nextElementSibling.innerText); btn.textContent = "Copied ✓"; }
  catch (e) { btn.textContent = "Select & copy"; }
  setTimeout(() => btn.textContent = "Copy", 1500);
});

// ---- Lightbox for photos ----
const lb = $("#lightbox");
if (lb) {
  $$(".zoomable").forEach(img => img.addEventListener("click", () => {
    $("img", lb).src = img.src;
    $("figcaption", lb).textContent = img.dataset.caption || img.alt || "";
    lb.hidden = false;
  }));
  lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-close")) lb.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") lb.hidden = true; });
}

// ---- Count-up stats ----
function countUp(el) {
  const end = +el.dataset.count, suf = el.dataset.suffix || "";
  if (reduced || !end) { el.textContent = end + suf; return; }
  let n = 0; const step = Math.max(1, Math.ceil(end / 40));
  el.textContent = "0" + suf;
  const t = setInterval(() => { n = Math.min(end, n + step); el.textContent = n + suf; if (n >= end) clearInterval(t); }, 30);
}

// ---- Scroll reveal + nav highlight ----
const links = $$("a", menu);
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && e.target.id) links.forEach(l => l.classList.toggle("active", l.getAttribute("href").endsWith("#" + e.target.id)));
}), { rootMargin: "-40% 0px -55% 0px" });
const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show");
  $$("[data-count]", e.target).forEach(countUp);
  revealIO.unobserve(e.target);
}), { threshold: 0.05 });
$$("main section").forEach(s => {
  if (!s.classList.contains("hero") && !s.classList.contains("split-hero")) s.classList.add("reveal");
  navIO.observe(s); revealIO.observe(s);
});
if (location.pathname.startsWith("/blog")) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "/blog/"));

// ---- Split hero: move the seam with the mouse, network animation on the security side ----
(function splitHero() {
  const stage = $("#shStage"), canvas = $("#netCanvas");
  if (!stage || !canvas) return;
  const fine = matchMedia("(hover: hover) and (min-width: 921px)").matches;
  if (fine && !reduced) {
    stage.addEventListener("mousemove", e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;            // 0..1
      stage.style.setProperty("--split", (50 + (0.5 - x) * 28).toFixed(1) + "%");
    });
    stage.addEventListener("mouseleave", () => stage.style.setProperty("--split", "50%"));
  }
  $$(".sh-side[data-filter]").forEach(a => a.addEventListener("click", () => {
    const b = $(`.filters button[data-f="${a.dataset.filter}"]`); if (b) b.click();
  }));

  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, nodes = [], edges = [], packets = [], dpr = Math.min(devicePixelRatio || 1, 2);
  function setup() {
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.max(12, Math.min(26, W / 45)));
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    nodes = Array.from({ length: n }, () => ({ x: 16 + rnd() * (W * 0.62 - 16), y: 16 + rnd() * (H - 32), r: 1.6 + rnd() * 1.8 }));
    edges = [];
    nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 135) edges.push([a, b]); }));
    packets = edges.length ? Array.from({ length: 7 }, () => ({ e: edges[Math.floor(rnd() * edges.length)], t: rnd(), s: 0.004 + rnd() * 0.006 })) : [];
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(94,227,154,0.16)";
    edges.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    ctx.fillStyle = "rgba(94,227,154,0.55)";
    nodes.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#5ee39a";
    packets.forEach(k => {
      const [a, b] = k.e, x = a.x + (b.x - a.x) * k.t, y = a.y + (b.y - a.y) * k.t;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
    });
  }
  function tick() {
    if (!document.hidden) {
      packets.forEach(k => { k.t += k.s; if (k.t > 1) { k.t = 0; k.e = edges[Math.floor(Math.random() * edges.length)]; } });
      draw();
    }
    requestAnimationFrame(tick);
  }
  setup(); draw();
  addEventListener("resize", () => { setup(); draw(); });
  if (!reduced && packets.length) requestAnimationFrame(tick);
})();

// ---- Live GitHub activity (public API, no token needed) ----
(async function ghActivity() {
  const box = $("#ghActivity");
  if (!box) return;
  const user = box.dataset.user;
  const ago = iso => {
    const d = (Date.now() - new Date(iso)) / 86400000;
    if (d < 1) return "today";
    if (d < 2) return "yesterday";
    if (d < 30) return Math.floor(d) + " days ago";
    if (d < 365) return Math.floor(d / 30) + " months ago";
    return Math.floor(d / 365) + " years ago";
  };
  try {
    const r = await fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=12`);
    if (!r.ok) return;
    const repos = (await r.json()).filter(x => !x.fork && x.name !== `${user}.github.io`).slice(0, 4);
    if (!repos.length) return;
    $("#ghList").innerHTML = repos.map(x => `
      <a class="gh-item" href="${x.html_url}" target="_blank" rel="noopener">
        <b>${esc(x.name.replace(/[_-]+/g, " "))}</b>
        <small>${x.language ? esc(x.language) + " · " : ""}updated ${ago(x.pushed_at)}</small>
      </a>`).join("");
    box.hidden = false;
  } catch (e) { /* stay hidden if GitHub is unreachable */ }
})();

$("#year").textContent = new Date().getFullYear();
