// Private writing page: write a post in Markdown and publish it to GitHub (Jekyll _posts).
(function () {
  "use strict";
  const REPO = "jobarulislam/jobarulislam.github.io";
  const API = "https://api.github.com";
  const SITE = "https://jobarulislam.github.io";
  // Remember this device as the owner's, so the blog shows a "Write a new post" button here.
  try { localStorage.setItem("mji_owner", "1"); } catch (e) {}
  const OWNER = "jobarulislam";          // the only GitHub account allowed to publish
  const SESSION_KEY = "gh_session";      // sign-in token from the login Worker, with its expiry
  const DRAFT_KEY = "post_draft_v1";
  const $ = s => document.querySelector(s);
  const LOGIN = ((($(".editor-page") || {}).dataset || {}).login || "").trim().replace(/\/+$/, "");

  const el = {
    status: $("#edStatus"), connectBtn: $("#edConnectBtn"), connect: $("#edConnect"), token: $("#edToken"),
    remember: $("#edRemember"), save: $("#edSave"), cancel: $("#edCancel"), connErr: $("#edConnError"),
    useToken: $("#edUseToken"), posts: $("#edPosts"), newBtn: $("#edNew"), disconnect: $("#edDisconnect"), mode: $("#edMode"),
    title: $("#edTitle"), date: $("#edDate"), tags: $("#edTags"), desc: $("#edDesc"), body: $("#edBody"),
    preview: $("#edPreview"), image: $("#edImage"), msg: $("#edMsg"), draft: $("#edDraft"), publish: $("#edPublish")
  };
  if (!el.body) return;

  let token = null, user = null, editing = null, dirty = false;
  const localImages = {};   // uploaded image path -> local preview URL

  // ---------- helpers ----------
  const store = {
    get(k) { try { return sessionStorage.getItem(k) || localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v, persist) { try { (persist ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem(k); localStorage.removeItem(k); } catch (e) {} }
  };
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ""))));
  function say(text, kind) { el.msg.textContent = text; el.msg.className = "ed-msg" + (kind ? " " + kind : ""); }
  function slugify(t) {
    const s = t.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
    return s || "post-" + Date.now().toString(36);
  }
  async function gh(path, opts = {}) {
    const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    if (token) headers.Authorization = "Bearer " + token;
    if (opts.body) headers["Content-Type"] = "application/json";
    const r = await fetch(API + path, { ...opts, headers, cache: "no-store" });
    if (!r.ok) {
      let m = r.status + " " + r.statusText;
      try { const j = await r.json(); if (j.message) m = j.message; } catch (e) {}
      if (r.status === 401) m = "Your sign-in has ended or the token was not accepted. Please sign in again.";
      const err = new Error(m); err.status = r.status; throw err;
    }
    return r.status === 204 ? null : r.json();
  }

  // ---------- connection ----------
  function setConnected(on, login) {
    el.status.innerHTML = on ? '<i class="on"></i> Connected as ' : "<i></i> Not connected";
    if (on) el.status.append(document.createTextNode(login));
    el.connectBtn.hidden = on; el.disconnect.hidden = !on;
    if (el.useToken) el.useToken.hidden = on || !LOGIN;
    el.publish.disabled = false;
  }
  // persist: true = localStorage, false = sessionStorage, null = do not store (sign-in sessions are stored separately)
  async function connect(t, persist) {
    token = t;
    const repo = await gh("/repos/" + REPO);
    if (!repo.permissions || !repo.permissions.push) { token = null; throw new Error("This account cannot write to " + REPO + "."); }
    let login = "GitHub";
    try { login = (await gh("/user")).login; } catch (e) { /* fine-grained tokens may not read /user */ }
    if (login !== "GitHub" && login.toLowerCase() !== OWNER) { token = null; throw new Error("Only the site owner can publish here."); }
    user = login;
    if (persist !== null) store.set("gh_tok", t, persist);
    setConnected(true, login);
    return login;
  }
  function readSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (s && s.t && s.exp > Date.now() + 60000) return s;
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    return null;
  }
  // Coming back from "Sign in with GitHub": the Worker puts the token in the URL fragment (never sent to any server).
  function takeTokenFromUrl() {
    if (!location.hash.startsWith("#gh_token=")) return null;
    const p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, "", location.pathname + location.search);
    const s = { t: p.get("gh_token"), exp: Number(p.get("gh_exp")) || Date.now() + 8 * 3600e3, user: p.get("gh_user") || "" };
    if (!s.t) return null;
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function signIn() {
    saveDraft(true); dirty = false;    // keep the draft; it is restored after sign-in
    location.href = LOGIN + "/login";
  }
  if (LOGIN) el.connectBtn.textContent = "Sign in with GitHub";
  el.connectBtn.onclick = () => {
    if (LOGIN) return signIn();
    el.connect.hidden = false; el.connErr.hidden = true; el.token.focus();
  };
  if (el.useToken) el.useToken.onclick = () => { el.connect.hidden = false; el.connErr.hidden = true; el.token.focus(); };
  el.cancel.onclick = () => { el.connect.hidden = true; el.token.value = ""; };
  el.save.onclick = async () => {
    const t = el.token.value.trim();
    if (!t) return;
    el.save.disabled = true; el.connErr.hidden = true;
    try {
      await connect(t, el.remember.checked);
      el.connect.hidden = true; el.token.value = "";
      say("Connected. You can publish now.", "ok");
      loadPosts();
    } catch (e) {
      token = null;
      el.connErr.textContent = e.status === 401 ? "That token was not accepted. Check it and try again." : e.message;
      el.connErr.hidden = false;
    } finally { el.save.disabled = false; }
  };
  el.token.addEventListener("keydown", e => { if (e.key === "Enter") el.save.click(); });
  el.disconnect.onclick = () => {
    store.del("gh_tok"); try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    token = null; user = null; setConnected(false); say("Signed out on this browser.");
  };

  // ---------- posts list ----------
  async function loadPosts() {
    try {
      const files = (await gh("/repos/" + REPO + "/contents/_posts")).filter(f => f.name.endsWith(".md")).sort((a, b) => b.name.localeCompare(a.name));
      el.posts.innerHTML = "";
      if (!files.length) { el.posts.innerHTML = '<li class="ed-muted">No posts yet.</li>'; return; }
      files.forEach(f => {
        const li = document.createElement("li");
        const b = document.createElement("button"); b.type = "button";
        const m = f.name.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
        const t = document.createElement("b"); t.textContent = m ? m[2].replace(/-/g, " ") : f.name;
        const d = document.createElement("small"); d.textContent = m ? m[1] : "";
        b.append(t, d);
        b.onclick = () => openPost(f.path);
        li.appendChild(b); el.posts.appendChild(li);
      });
    } catch (e) { el.posts.innerHTML = '<li class="ed-muted">Could not load posts.</li>'; }
  }
  async function openPost(path) {
    if (dirty && !confirm("Discard your unsaved changes and open this post?")) return;
    say("Opening…");
    try {
      const f = await gh("/repos/" + REPO + "/contents/" + encodeURI(path));
      const text = unb64(f.content);
      const m = text.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
      const fm = m ? (jsyaml.load(m[1]) || {}) : {};
      const date = fm.date ? (fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date).slice(0, 10)) : path.split("/").pop().slice(0, 10);
      fill({ title: fm.title || "", date, tags: (fm.tags || []).join(", "), desc: fm.description || "", body: m ? m[2] : text });
      editing = { path, sha: f.sha, cover: fm.cover || "" };
      el.mode.textContent = "Editing: " + path.split("/").pop();
      dirty = false; saveDraft(true);
      say("Loaded. Make your changes and press Publish to update.");
    } catch (e) { say("Could not open the post: " + e.message, "err"); }
  }

  // ---------- form ----------
  function fill(v) {
    el.title.value = v.title || ""; el.date.value = v.date || today(); el.tags.value = v.tags || "";
    el.desc.value = v.desc || ""; el.body.value = v.body || ""; if (!el.preview.hidden) renderPreview();
  }
  function current() {
    return { title: el.title.value.trim(), date: el.date.value || today(), tags: el.tags.value, desc: el.desc.value.trim(), body: el.body.value };
  }
  function saveDraft(silent) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...current(), editing, saved: Date.now() })); } catch (e) {}
    if (!silent) say("Draft saved on this device.", "ok");
  }
  el.newBtn.onclick = () => {
    if (dirty && !confirm("Discard your unsaved changes and start a new post?")) return;
    editing = null; fill({}); el.mode.textContent = "New post"; dirty = false;
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
    el.title.focus(); say("");
  };
  ["title", "date", "tags", "desc", "body"].forEach(k => el[k].addEventListener("input", () => {
    dirty = true; clearTimeout(saveDraft.t); saveDraft.t = setTimeout(() => saveDraft(true), 800);
  }));
  el.draft.onclick = () => saveDraft(false);
  addEventListener("beforeunload", e => { if (dirty) { saveDraft(true); e.preventDefault(); e.returnValue = ""; } });
  document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveDraft(false); } });

  // ---------- preview ----------
  function renderPreview() {
    let md = el.body.value;
    Object.keys(localImages).forEach(p => { md = md.split("(" + p + ")").join("(" + localImages[p] + ")"); });
    el.preview.innerHTML = DOMPurify.sanitize(marked.parse(md || "_Nothing to preview yet._"));
  }
  document.querySelectorAll(".ed-tabs button").forEach(b => b.onclick = () => {
    document.querySelectorAll(".ed-tabs button").forEach(x => x.classList.toggle("on", x === b));
    const prev = b.dataset.tab === "preview";
    el.preview.hidden = !prev; el.body.hidden = prev;
    document.getElementById("edTools").classList.toggle("off", prev);
    if (prev) renderPreview();
  });

  // ---------- toolbar ----------
  function wrap(before, after, placeholder) {
    const t = el.body, s = t.selectionStart, e = t.selectionEnd, sel = t.value.slice(s, e) || placeholder;
    t.setRangeText(before + sel + after, s, e, "end");
    t.focus(); t.selectionStart = s + before.length; t.selectionEnd = s + before.length + sel.length;
    t.dispatchEvent(new Event("input"));
  }
  function linePrefix(prefix, placeholder) {
    const t = el.body, v = t.value;
    let s = t.selectionStart, e = t.selectionEnd;
    if (s === e && (s === v.length || v[s] === "\n") && (s === 0 || v[s - 1] === "\n")) {   // empty line: insert placeholder
      t.setRangeText(prefix + placeholder, s, e, "end"); t.focus(); t.dispatchEvent(new Event("input")); return;
    }
    s = v.lastIndexOf("\n", s - 1) + 1;                       // expand to whole lines
    const nl = v.indexOf("\n", e); e = nl === -1 ? v.length : nl;
    const out = v.slice(s, e).split("\n").map(l => l.startsWith(prefix) ? l : prefix + l).join("\n");
    t.setRangeText(out, s, e, "end"); t.focus(); t.dispatchEvent(new Event("input"));
  }
  document.querySelectorAll("#edTools [data-md]").forEach(b => b.onclick = () => {
    switch (b.dataset.md) {
      case "bold": return wrap("**", "**", "bold text");
      case "italic": return wrap("_", "_", "italic text");
      case "h2": return linePrefix("## ", "Heading");
      case "list": return linePrefix("- ", "List item");
      case "quote": return linePrefix("> ", "Quote");
      case "code": return wrap("\n```\n", "\n```\n", "code here");
      case "link": { const url = prompt("Link URL (https://…)"); if (url) wrap("[", "](" + url + ")", "link text"); return; }
      case "image": return el.image.click();
    }
  });

  // ---------- image upload ----------
  el.image.onchange = async () => {
    const file = el.image.files[0]; el.image.value = "";
    if (!file) return;
    if (!token) { say("Connect GitHub first to upload images.", "err"); return; }
    if (file.size > 3 * 1024 * 1024) { say("Image is larger than 3 MB. Please compress it first (e.g. squoosh.app).", "err"); return; }
    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
    const path = "assets/uploads/" + today() + "-" + base + "-" + Date.now().toString(36).slice(-4) + "." + ext;
    say("Uploading image…");
    try {
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(file); });
      await gh("/repos/" + REPO + "/contents/" + path, { method: "PUT", body: JSON.stringify({ message: "Upload image " + path.split("/").pop(), content: data }) });
      localImages["/" + path] = URL.createObjectURL(file);
      wrap("![", "](/" + path + ")", base.replace(/-/g, " "));
      say("Image uploaded.", "ok");
    } catch (e) { say("Image upload failed: " + e.message, "err"); }
  };

  // ---------- publish ----------
  el.publish.onclick = async () => {
    const v = current();
    if (!token) { el.connectBtn.click(); say("Connect GitHub to publish.", "err"); return; }
    if (!v.title) { say("Please add a title.", "err"); el.title.focus(); return; }
    if (!v.body.trim()) { say("The post is empty.", "err"); el.body.focus(); return; }
    const tags = v.tags.split(",").map(s => s.trim()).filter(Boolean);
    const fm = { title: v.title, date: v.date, description: v.desc || "", cover: editing ? editing.cover : "", tags };
    const content = "---\n" + jsyaml.dump(fm, { lineWidth: -1 }) + "---\n" + v.body.replace(/\s+$/, "") + "\n";
    const path = editing ? editing.path : "_posts/" + v.date + "-" + slugify(v.title) + ".md";
    if (!confirm((editing ? "Update" : "Publish") + " “" + v.title + "” on your public site?")) return;
    el.publish.disabled = true; say(editing ? "Updating…" : "Publishing…");
    try {
      const body = { message: (editing ? "Update post: " : "New post: ") + v.title, content: b64(content) };
      if (editing) body.sha = editing.sha;
      const res = await gh("/repos/" + REPO + "/contents/" + encodeURI(path), { method: "PUT", body: JSON.stringify(body) });
      editing = { path, sha: res.content.sha, cover: fm.cover };
      el.mode.textContent = "Editing: " + path.split("/").pop();
      dirty = false; try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      const m = path.match(/_posts\/(\d{4})-\d{2}-\d{2}-(.+)\.md$/);
      const url = m ? SITE + "/blog/" + m[1] + "/" + m[2] + "/" : SITE + "/blog/";
      el.msg.className = "ed-msg ok";
      el.msg.textContent = "Published! It will be live in about a minute: ";
      const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "view post ↗";
      el.msg.appendChild(a);
      loadPosts();
    } catch (e) {
      say(e.status === 409 || e.status === 422 ? "This post changed elsewhere. Reopen it from the list and try again." : "Publish failed: " + e.message, "err");
    } finally { el.publish.disabled = false; }
  };

  // ---------- start ----------
  (async function init() {
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) {}
    if (draft && (draft.title || draft.body)) {
      fill(draft); editing = draft.editing || null;
      el.mode.textContent = editing ? "Editing: " + editing.path.split("/").pop() : "New post";
      say("Restored your unsaved draft from " + new Date(draft.saved).toLocaleString() + ".");
    } else fill({});
    const fresh = takeTokenFromUrl();
    const session = fresh || readSession();
    const saved = store.get("gh_tok");
    if (session) {
      try { await connect(session.t, null); if (fresh) say("Signed in. You can publish now.", "ok"); }
      catch (e) {
        try { localStorage.removeItem(SESSION_KEY); } catch (x) {}
        token = null; setConnected(false);
        say(e.status === 401 ? "Your sign-in has ended. Please sign in again." : e.message, "err");
      }
    } else if (saved) {
      try { await connect(saved, !!(function () { try { return localStorage.getItem("gh_tok"); } catch (e) { return null; } })()); }
      catch (e) { store.del("gh_tok"); token = null; setConnected(false); say("Saved token no longer works. Please connect again.", "err"); }
    } else setConnected(false);
    loadPosts();
  })();
})();
