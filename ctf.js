// Mini CTF for the hero terminal.
// Path: ls -a → cat .note → base64 -d → caesar -3 on vault.enc → submit FLAG{...}
window.CTF = (() => {
  const FLAG = ["FLAG{", "h1r3", "_m3_", "pl34s3}"].join("");
  const caesar = (s, n) => s.replace(/[a-z]/gi, ch => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + n) % 26 + 26) % 26 + base);
  });
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const unb64 = s => decodeURIComponent(escape(atob(s)));
  const NOTE_KEY = b64("caesar shift 3");
  const VAULT = caesar(FLAG, 3);

  const hints = [
    "Hackers never trust what they see. List <b>all</b> files, hidden ones too: <b>ls -a</b>",
    "There's a hidden file. Read it: <b>cat .note</b>",
    "That string ends with '=' — smells like base64. Try: <b>base64 -d &lt;text&gt;</b>",
    "Use the key you found on the vault: <b>cat vault.enc</b>, then <b>caesar -3 &lt;text&gt;</b>",
    "Got something that looks like FLAG{...}? Run: <b>submit FLAG{...}</b>",
  ];

  function init({ out, echoCmd, esc, term, termIn, termBody }) {
    let hintLevel = 0, cmdCount = 0, solved = false;
    const hist = []; let hIdx = 0;
    const rps = { you: 0, me: 0 };
    try { solved = localStorage.getItem("ctf_solved") === "1"; } catch (e) {}
    const badge = document.getElementById("ctfBadge");
    if (solved && badge) badge.hidden = false;

    const textOf = sel => [...document.querySelectorAll(sel)].map(e => e.textContent.trim()).filter(Boolean);
    const link = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;

    const files = {
      "about.txt": () => "Final-year CSE student @ AIUB · Major: Cybersecurity & Networking\nCEH-trained · competitive programmer · researcher",
      "projects.txt": () => textOf(".proj h3").map(t => "• " + esc(t)).join("\n") || "No projects found.",
      "papers.txt": () => textOf("#research .card h3").map(t => "• " + esc(t)).join("\n"),
      "contact.txt": () => {
        const m = document.querySelector('a[href^="mailto:"]');
        return m ? "✉️  " + link(m.href, m.href.replace("mailto:", "")) + "\nor run: <b>contact</b>" : "See the contact section.";
      },
      "vault.enc": () => "🔒 " + VAULT + "\n(encrypted… if only there was a key somewhere)",
      ".note": () => "note-to-self: never leave the vault key lying around!!\nkey: " + NOTE_KEY,
    };

    const cmds = {
      help() {
        return [
          "<b>🏴 Mini CTF:</b> find the hidden flag and submit it!",
          "",
          "  ls [-a]            list files",
          "  cat &lt;file&gt;         read a file",
          "  base64 -d &lt;text&gt;   decode base64",
          "  caesar &lt;n&gt; &lt;text&gt;  shift letters by n (e.g. caesar -3 abc)",
          "  submit &lt;flag&gt;      submit your answer",
          "  hint               stuck? get a nudge",
          "",
          "  whoami · projects · papers · contact · cv",
          "  rps &lt;rock|paper|scissors&gt; · nmap · date · history · clear",
        ].join("\n");
      },
      whoami: () => "md-jobarul-islam  // you are a guest, but a curious one 👀",
      ls(args) {
        const all = args.includes("-a") || args.includes("-la") || args.includes("-al");
        return Object.keys(files).filter(f => all || !f.startsWith(".")).map(f =>
          f.endsWith(".enc") ? `<span class="h">${f}</span>` : f.startsWith(".") ? `<span class="hid">${f}</span>` : f).join("   ");
      },
      cat(args) {
        const f = args[0];
        if (!f) return "usage: cat &lt;file&gt;";
        if (!files[f]) return `cat: ${esc(f)}: No such file or directory`;
        if (f === ".note") hintLevel = Math.max(hintLevel, 2);
        return files[f]();
      },
      base64(args) {
        const t = args.filter(a => a !== "-d" && a !== "--decode").join(" ");
        if (!args.includes("-d") && !args.includes("--decode")) return t ? esc(b64(t)) : "usage: base64 -d &lt;text&gt;";
        try { const r = unb64(t); if (r.includes("caesar")) hintLevel = Math.max(hintLevel, 3); return esc(r); }
        catch (e) { return "base64: invalid input"; }
      },
      decode(args) { return cmds.base64(["-d", ...args]); },
      caesar(args) {
        const n = parseInt(args[0], 10), t = args.slice(1).join(" ");
        if (isNaN(n) || !t) return "usage: caesar &lt;shift&gt; &lt;text&gt;   e.g. caesar -3 Khoor";
        const r = caesar(t, n);
        if (r === FLAG) { hintLevel = 4; return `<span class="h">${esc(r)}</span>\n👀 that looks like a flag… try <b>submit</b>`; }
        return esc(r);
      },
      submit(args) {
        const f = args.join(" ").trim();
        if (!f) return "usage: submit FLAG{...}";
        if (f !== FLAG) return "❌ Wrong flag. Keep digging! (type <b>hint</b>)";
        solved = true;
        try { localStorage.setItem("ctf_solved", "1"); } catch (e) {}
        if (badge) badge.hidden = false;
        celebrate();
        return `<span class="h">🎉 FLAG CAPTURED in ${cmdCount} commands!</span>\nYou clearly have a hacker's mindset.\nLet's talk: run <b>contact</b> or ${link("cv.pdf", "grab my CV")} 🚀`;
      },
      hint() {
        if (solved) return "You already captured the flag 🏆";
        const h = hints[Math.min(hintLevel, hints.length - 1)];
        hintLevel = Math.min(hintLevel + 1, hints.length - 1);
        return "💡 " + h;
      },
      projects: () => files["projects.txt"]() + "\n→ " + '<a href="#projects">jump to projects</a>',
      papers: () => files["papers.txt"]() + "\n→ " + '<a href="#publications">see all papers</a>',
      contact() { setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 600); return files["contact.txt"]() + "\nScrolling to contact… 📬"; },
      cv() { const a = [...document.querySelectorAll("a.btn")].find(x => /cv/i.test(x.textContent)); if (a) window.open(a.href, "_blank"); return "📄 Opening CV…"; },
      rps(args) {
        const opts = ["rock", "paper", "scissors"], icon = { rock: "🪨", paper: "📄", scissors: "✂️" };
        const you = (args[0] || "").toLowerCase();
        if (!opts.includes(you)) return "usage: rps &lt;rock|paper|scissors&gt;";
        const me = opts[Math.floor(Math.random() * 3)];
        let res = "Draw 🤝";
        if ((you === "rock" && me === "scissors") || (you === "paper" && me === "rock") || (you === "scissors" && me === "paper")) { rps.you++; res = "You win! 🎉"; }
        else if (you !== me) { rps.me++; res = "I win! 😎"; }
        return `${icon[you]} vs ${icon[me]}  →  ${res}   (score: you ${rps.you} · me ${rps.me})`;
      },
      nmap: () => "PORT      STATE  SERVICE\n22/tcp    open   pentesting\n80/tcp    open   networking\n443/tcp   open   research\n1337/tcp  open   competitive-programming\n31337/tcp <span class=\"h\">filtered  ???</span>  (maybe try ls -a 😉)",
      date: () => new Date().toString(),
      echo: args => esc(args.join(" ")),
      history: () => hist.map((h, i) => `${i + 1}  ${esc(h)}`).join("\n") || "(empty)",
      clear() { term.innerHTML = ""; return null; },
      sudo: () => "jobarul is not in the sudoers file. This incident will be reported. 🚨😄",
      rm: () => "Nice try 😏 Nothing to delete here.",
      exit: () => "There is no escape… 😄 (try <b>contact</b> instead)",
      ping: () => "pong 🏓",
      pwd: () => "/home/guest",
      cd: () => "You're already in the right place 😉",
    };
    cmds["ls-a"] = () => cmds.ls(["-a"]);

    function run(raw) {
      const line = raw.trim();
      echoCmd(line);
      if (!line) return;
      hist.push(line); hIdx = hist.length; cmdCount++;
      const [c, ...args] = line.split(/\s+/);
      const fn = cmds[c.toLowerCase()];
      const res = fn ? fn(args) : `command not found: ${esc(c)}. Type <b>help</b>`;
      if (res !== null && res !== undefined) out(res);
    }

    termIn.addEventListener("keydown", e => {
      if (e.key === "Enter") { run(termIn.value); termIn.value = ""; }
      else if (e.key === "ArrowUp") { if (hIdx > 0) termIn.value = hist[--hIdx]; e.preventDefault(); }
      else if (e.key === "ArrowDown") { if (hIdx < hist.length - 1) termIn.value = hist[++hIdx]; else { hIdx = hist.length; termIn.value = ""; } e.preventDefault(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        const parts = termIn.value.split(" ");
        const pool = parts.length > 1 ? Object.keys(files) : Object.keys(cmds);
        const m = pool.filter(x => x.startsWith(parts[parts.length - 1]));
        if (m.length === 1) { parts[parts.length - 1] = m[0]; termIn.value = parts.join(" ") + (parts.length === 1 ? " " : ""); }
      } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); term.innerHTML = ""; }
    });

    function celebrate() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const bits = ["🎉", "🏴", "✨", "🔓", "🚀", "💚"];
      for (let i = 0; i < 40; i++) {
        const s = document.createElement("span");
        s.className = "confetti";
        s.textContent = bits[i % bits.length];
        s.style.left = Math.random() * 100 + "vw";
        s.style.animationDelay = Math.random() * 0.8 + "s";
        s.style.fontSize = 16 + Math.random() * 18 + "px";
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 3500);
      }
    }
  }
  return { init };
})();
