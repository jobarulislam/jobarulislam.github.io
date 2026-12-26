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
  ["$ ", "nmap -sV jobarulislam.github.io"],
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
const VISIBLE = matchMedia("(max-width: 640px)").matches ? 4 : 6;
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
  if (!s.classList.contains("hero") && !s.classList.contains("editor-page")) s.classList.add("reveal");
  navIO.observe(s); revealIO.observe(s);
});
if (location.pathname.startsWith("/blog")) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "/blog/"));

// ---- Always show the latest version (GitHub Pages caches HTML for 10 minutes) ----
(function updateChecker() {
  const mine = +(document.body.dataset.build || 0);
  if (!mine) return;
  const started = Date.now();
  let lastCheck = 0, toastShown = false;
  async function check() {
    lastCheck = Date.now();
    try {
      const r = await fetch("/version.json?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const latest = +((await r.json()).build || 0);
      if (latest <= mine) return;
      let tried = null;
      try { tried = sessionStorage.getItem("reloadedFor"); } catch (e) {}
      // Just opened and not reloaded for this build yet: reload quietly once
      if (!document.body.dataset.editor && Date.now() - started < 5000 && tried !== String(latest)) {
        try { sessionStorage.setItem("reloadedFor", String(latest)); } catch (e) {}
        location.reload();
        return;
      }
      // Page has been open a while: don't interrupt, offer a refresh
      if (!toastShown) {
        toastShown = true;
        const t = document.createElement("div");
        t.className = "update-toast"; t.setAttribute("role", "status");
        t.innerHTML = '<span>Site updated</span><button type="button">Refresh</button>';
        t.querySelector("button").onclick = () => location.reload();
        document.body.appendChild(t);
      }
    } catch (e) { /* offline or blocked: ignore */ }
  }
  check();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && Date.now() - lastCheck > 60000) check();
  });
})();

// ---- Feedback box: sends privately to my email (Web3Forms); falls back to a prefilled email ----
(function feedback() {
  const f = $("#feedbackForm");
  if (!f) return;
  const msg = $("#fbMsg"), btn = f.querySelector('button[type="submit"]');
  const key = (f.dataset.key || "").trim();
  const show = (t, kind) => { msg.textContent = t; msg.className = "fb-msg" + (kind ? " " + kind : ""); };
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (d.botcheck) return;                                   // spam bot filled the hidden field
    if (!String(d.name || "").trim() || !String(d.message || "").trim()) { show("Please add your name and a message.", "err"); return; }
    if (d.email && !f.email.checkValidity()) { show("That email address doesn't look right.", "err"); return; }
    if (!key) {                                              // not configured yet: open the visitor's email app instead
      const body = d.message + "\n\n— " + d.name + (d.email ? " (" + d.email + ")" : "");
      location.href = "mailto:" + f.dataset.email + "?subject=" + encodeURIComponent("Portfolio feedback from " + d.name) + "&body=" + encodeURIComponent(body);
      show("Opening your email app…", "ok");
      return;
    }
    btn.disabled = true; show("Sending…");
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: key, subject: "Portfolio feedback from " + d.name, from_name: "Portfolio feedback",
          name: d.name, email: d.email || undefined, replyto: d.email || undefined, message: d.message, page: location.href })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === false) throw new Error(j.message || "Failed");
      f.reset(); show("Thank you! Your feedback was sent.", "ok");
    } catch (err) {
      show("Couldn't send right now. Please email me instead: " + f.dataset.email, "err");
    } finally { btn.disabled = false; }
  });
})();

// ---- Copy email button ----
$$(".mail-copy").forEach(btn => btn.addEventListener("click", async () => {
  const text = btn.dataset.copy;
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (_) {} t.remove();
  }
  btn.textContent = "Copied ✓"; btn.classList.add("done");
  setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1800);
}));

// ---- In-page report viewer (PDF.js, loaded only when needed) ----
(function reportViewer() {
  const box = $("#reportViewer");
  if (!box) return;
  const body = $("#rvBody"), titleEl = $("#rvTitle"), pagesEl = $("#rvPages"), dl = $("#rvDownload");
  const CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  let libPromise = null, doc = null, io = null, lastFocus = null, token = 0, urls = [];

  function loadLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!libPromise) libPromise = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = CDN + "pdf.min.js";
      s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + "pdf.worker.min.js"; res(window.pdfjsLib); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return libPromise;
  }

  async function open(file, title, push = true, startPage = 1) {
    const my = ++token;
    lastFocus = document.activeElement;
    titleEl.textContent = title || "Report";
    pagesEl.textContent = "";
    dl.href = file;
    body.innerHTML = '<p class="rv-msg">Loading report…</p>';
    box.hidden = false;
    document.documentElement.classList.add("rv-open");
    $("#rvClose").focus();
    if (push) history.pushState({ report: file }, "", "#report=" + encodeURIComponent(file.split("/").pop().replace(/\.pdf$/, "")));
    try {
      const lib = await loadLib();
      const pdf = await lib.getDocument(file).promise;
      if (my !== token) { pdf.destroy(); return; }
      doc = pdf;
      pagesEl.textContent = pdf.numPages + (pdf.numPages === 1 ? " page" : " pages");
      body.innerHTML = "";
      const first = await pdf.getPage(1);
      const v1 = first.getViewport({ scale: 1 });
      const holders = [];
      for (let n = 1; n <= pdf.numPages; n++) {
        const d = document.createElement("div");
        d.className = "rv-page"; d.dataset.n = n;
        d.style.aspectRatio = v1.width + " / " + v1.height;
        d.innerHTML = '<span class="rv-num">' + n + "</span>";
        body.appendChild(d); holders.push(d);
      }
      io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !e.target.dataset.done) { e.target.dataset.done = "1"; render(e.target, my); }
      }), { root: body, rootMargin: "800px 0px" });
      holders.forEach(h => io.observe(h));
      const target = holders[Math.min(Math.max(startPage, 1), holders.length) - 1];
      if (target && startPage > 1) body.scrollTop = target.offsetTop - body.offsetTop - 12;
    } catch (err) {
      if (my !== token) return;
      body.innerHTML = '<p class="rv-msg">This report could not be shown here. <a href="' + file + '" target="_blank" rel="noopener">Open the PDF directly ↗</a></p>';
    }
  }

  async function render(holder, my) {
    if (!doc || my !== token) return;
    const page = await doc.getPage(+holder.dataset.n);
    const base = page.getViewport({ scale: 1 });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = (holder.clientWidth / base.width) * dpr;
    const vp = page.getViewport({ scale });
    const c = document.createElement("canvas");
    c.width = vp.width; c.height = vp.height;
    holder.style.aspectRatio = base.width + " / " + base.height;
    // "print" intent renders in one pass without requestAnimationFrame, so it never stalls in background tabs
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp, intent: "print" }).promise;
    if (my !== token) return;
    // Convert to an image: lighter on memory and paints reliably on every browser
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.9));
    if (my !== token || !blob) return;
    const img = new Image();
    img.alt = "Page " + holder.dataset.n;
    img.src = URL.createObjectURL(blob);
    urls.push(img.src);
    holder.innerHTML = ""; holder.appendChild(img);
    c.width = c.height = 0;
  }

  function close(fromPop = false) {
    if (box.hidden) return;
    token++;
    if (io) { io.disconnect(); io = null; }
    if (doc) { doc.destroy(); doc = null; }
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    box.hidden = true; body.innerHTML = "";
    document.documentElement.classList.remove("rv-open");
    if (!fromPop && location.hash.startsWith("#report=")) history.back();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener("click", e => {
    const a = e.target.closest("[data-report]");
    if (!a) return;
    e.preventDefault();
    open(a.dataset.report, a.dataset.title, true, +(a.dataset.page || 1));
  });
  $("#rvClose").onclick = () => close();
  box.addEventListener("click", e => { if (e.target === box) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) close(); });
  addEventListener("popstate", () => {
    if (location.hash.startsWith("#report=")) {
      const slug = decodeURIComponent(location.hash.slice(8));
      const a = $(`[data-report$="/${slug}.pdf"]`);
      if (a) open(a.dataset.report, a.dataset.title, false);
    } else close(true);
  });
  if (location.hash.startsWith("#report=")) {
    const slug = decodeURIComponent(location.hash.slice(8));
    const a = $(`[data-report$="/${slug}.pdf"]`);
    if (a) open(a.dataset.report, a.dataset.title, false);
  }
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
    const r = await fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=40`);
    if (!r.ok) return;
    // Only repos that are presentable: own, not archived, and with a description written on GitHub.
    const repos = (await r.json()).filter(x => !x.fork && !x.archived && x.description && x.description.trim() &&
      x.name !== `${user}.github.io`).slice(0, 4);
    if (!repos.length) return;
    const lang = l => (l === "Hack" ? "PHP" : l);   // GitHub labels some PHP files as "Hack"
    $("#ghList").innerHTML = repos.map(x => `
      <a class="gh-item" href="${x.html_url}" target="_blank" rel="noopener">
        <b>${esc(x.name.replace(/[_-]+/g, " "))}</b>
        <span class="gh-desc">${esc(x.description.trim())}</span>
        <small>${x.language ? esc(lang(x.language)) + " · " : ""}updated ${ago(x.pushed_at)}</small>
      </a>`).join("");
    box.hidden = false;
  } catch (e) { /* stay hidden if GitHub is unreachable */ }
})();

$("#year").textContent = new Date().getFullYear();

// Owner-only shortcuts: visible only on a device that has opened /write/ before.
(function () {
  let owner = false;
  try { owner = localStorage.getItem("mji_owner") === "1"; } catch (e) {}
  if (owner) document.querySelectorAll(".owner-only").forEach(function (b) { b.hidden = false; });
})();
