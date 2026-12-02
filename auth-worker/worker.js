// "Sign in with GitHub" for the private /write/ page.
// Runs on Cloudflare Workers (free). It holds the GitHub App's client secret, which must never be in the website.
//
// Settings -> Variables and secrets on the Worker:
//   GITHUB_CLIENT_ID      (text)    Client ID of your GitHub App
//   GITHUB_CLIENT_SECRET  (secret)  Client secret of your GitHub App
//   ALLOWED_USER          (text)    jobarulislam      <- only this GitHub account may sign in
//   SITE_ORIGIN           (text)    https://jobarulislam.github.io
//
// Flow: /write/ -> /login -> GitHub -> /callback -> back to /write/#gh_token=...
// Anyone else who signs in is refused and their new token is revoked at once.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const site = (env.SITE_ORIGIN || "").replace(/\/+$/, "");
    const allowed = (env.ALLOWED_USER || "").toLowerCase();
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !allowed || !site) {
      return page("Not set up", "The login service is missing its settings.", 500);
    }

    if (url.pathname === "/login") {
      const state = randomHex(16);
      const gh = new URL("https://github.com/login/oauth/authorize");
      gh.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      gh.searchParams.set("redirect_uri", url.origin + "/callback");
      gh.searchParams.set("state", state);
      gh.searchParams.set("login", env.ALLOWED_USER);
      return new Response(null, {
        status: 302,
        headers: {
          Location: gh.toString(),
          "Set-Cookie": `gh_state=${state}; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
          "Cache-Control": "no-store"
        }
      });
    }

    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const cookieState = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)gh_state=([a-f0-9]+)/);
      if (!code || !state || !cookieState || cookieState[1] !== state) {
        return page("Sign-in expired", "Please go back to the writing page and sign in again.", 400);
      }

      const tokRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "portfolio-login" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: url.origin + "/callback"
        })
      });
      const tok = await tokRes.json().catch(() => ({}));
      if (!tok.access_token) return page("Sign-in failed", "GitHub did not return a login. Please try again.", 400);

      const userRes = await fetch("https://api.github.com/user", {
        headers: { Authorization: "Bearer " + tok.access_token, Accept: "application/vnd.github+json", "User-Agent": "portfolio-login" }
      });
      const user = await userRes.json().catch(() => ({}));
      if (!user.login || user.login.toLowerCase() !== allowed) {
        await revoke(env, tok.access_token);
        return page("Not allowed", "This writing page is private. Only the site owner can sign in.", 403);
      }

      const exp = Date.now() + (Number(tok.expires_in) || 8 * 3600) * 1000;
      const back = site + "/write/#gh_token=" + encodeURIComponent(tok.access_token) +
        "&gh_exp=" + exp + "&gh_user=" + encodeURIComponent(user.login);
      return new Response(null, {
        status: 302,
        headers: {
          Location: back,
          "Set-Cookie": "gh_state=; Path=/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer"
        }
      });
    }

    return Response.redirect(site + "/write/", 302);
  }
};

async function revoke(env, token) {
  try {
    await fetch(`https://api.github.com/applications/${env.GITHUB_CLIENT_ID}/token`, {
      method: "DELETE",
      headers: {
        Authorization: "Basic " + btoa(env.GITHUB_CLIENT_ID + ":" + env.GITHUB_CLIENT_SECRET),
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "portfolio-login"
      },
      body: JSON.stringify({ access_token: token })
    });
  } catch (e) { /* the token is useless to them anyway: the app is installed only on this repo */ }
}

function randomHex(n) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return [...a].map(b => b.toString(16).padStart(2, "0")).join("");
}

function page(title, text, status) {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>` +
    `<body style="font:16px system-ui,sans-serif;max-width:480px;margin:15vh auto;padding:0 16px;color:#222"><h1 style="font-size:22px">${esc(title)}</h1><p>${esc(text)}</p></body>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } }
  );
}
