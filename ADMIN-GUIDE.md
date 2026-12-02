# 🛠️ ওয়েবসাইট আপডেট করার গাইড (কোড ছাড়া)

আপনার site-এর সব লেখা `_data/` folder-এর ছোট ছোট file-এ আর blog post-গুলো `_posts/` folder-এ রাখা আছে।
**Pages CMS** (free) দিয়ে form পূরণ করেই এগুলো বদলানো যায়। Save চাপলে GitHub-এ জমা হয়, আর ১-২ মিনিটের মধ্যে site আপডেট হয়ে যায়।

## ✍️ Site থেকেই blog লেখা: `jobarulislam.github.io/write/`
এই পাতাটা menu-তে নেই, Google-এও আসবে না। Bookmark করে রাখুন।

### 🔐 "Sign in with GitHub" চালু করা (একবারই, প্রায় ১৫ মিনিট)
এটা চালু হলে token লাগবে না। শুধু **jobarulislam** GitHub account দিয়েই ঢোকা যাবে। অন্য কেউ চেষ্টা করলে "Not allowed" দেখাবে, আর তার login সাথে সাথে বাতিল হয়ে যাবে।
নিরাপত্তার তিনটা স্তর আছে: (১) login service শুধু আপনার username গ্রহণ করে, (২) GitHub App শুধু এই একটা repo-তে install করা, (৩) লেখার পাতাও যাচাই করে যে account-টা আপনার আর তার লেখার অনুমতি আছে কি না।

**ধাপ A: Cloudflare Worker (free)**
1. **dash.cloudflare.com** → নিজের email দিয়ে Sign up
2. বাম পাশে **Workers & Pages → Create → Start with Hello World** → নাম দিন `portfolio-login` → **Deploy**
3. **Edit code** → সব লেখা মুছে দিন → এই repo-র `auth-worker/worker.js` file-এর পুরো লেখা paste করুন → **Deploy**
4. Worker-এর ঠিকানাটা লিখে রাখুন, যেমন `https://portfolio-login.আপনার-নাম.workers.dev`

**ধাপ B: GitHub App**
1. GitHub → Settings → Developer settings → **GitHub Apps → New GitHub App**
2. GitHub App name: `jobarul-portfolio-writer` · Homepage URL: `https://jobarulislam.github.io`
3. **Callback URL**: ধাপ A-র ঠিকানা + `/callback` (যেমন `https://portfolio-login.আপনার-নাম.workers.dev/callback`)
4. ✅ Expire user authorization tokens (টিক থাকুক) · ❌ Request user authorization during installation · ❌ Enable Device Flow
5. Webhook → **Active-এর টিক তুলে দিন**
6. Permissions → Repository permissions → **Contents: Read and write** (আর কিছু না)
7. Where can this GitHub App be installed? → **Only on this account** → **Create GitHub App**
8. **Client ID** copy করুন। তারপর **Generate a new client secret** → secret copy করুন (একবারই দেখায়)
9. বাম পাশে **Install App** → Install → **Only select repositories** → `jobarulislam.github.io` → Install

**ধাপ C: Worker-এ settings বসানো**
Cloudflare → আপনার Worker → **Settings → Variables and Secrets → Add**:
| Name | Type | Value |
|---|---|---|
| `GITHUB_CLIENT_ID` | Text | ধাপ B-র Client ID |
| `GITHUB_CLIENT_SECRET` | **Secret** | ধাপ B-র client secret |
| `ALLOWED_USER` | Text | `jobarulislam` |
| `SITE_ORIGIN` | Text | `https://jobarulislam.github.io` |
তারপর **Deploy**।

**ধাপ D: site-কে Worker-এর ঠিকানা জানানো**
`_config.yml`-এ `writer_login: ""`-এর ভেতরে Worker-এর ঠিকানা বসান (শেষে `/` ছাড়া)। Client secret কোথাও লিখবেন না, শুধু Cloudflare-এ থাকবে।
এরপর `/write/` পাতায় **Sign in with GitHub** বোতাম আসবে। একবার login করলে প্রায় ৮ ঘণ্টা চলে। তারপর আবার এক click-এ ঢুকে যাবেন।

### (বিকল্প) GitHub token দিয়ে connect করা
Sign-in চালু থাকলেও "Use a token instead" লেখায় click করে এই পুরোনো পদ্ধতি ব্যবহার করা যায়।

**একবারের কাজ: নিরাপদ GitHub token বানানো**
1. GitHub → উপরে ডানদিকে ছবি → **Settings** → একদম নিচে **Developer settings**
2. **Personal access tokens → Fine-grained tokens → Generate new token**
3. Token name: `portfolio-writer` · Expiration: **90 days**
4. Repository access: **Only select repositories** → `jobarulislam.github.io`
5. Permissions → Repository permissions → **Contents: Read and write** (আর কিছু না)
6. **Generate token** → token-টা copy করুন (একবারই দেখাবে)
7. `/write/` পাতায় **Connect GitHub** → token paste → **Connect**

⚠️ Token কাউকে দেবেন না, কোথাও লিখে রাখবেন না। নিজের কম্পিউটারে চাইলে "Remember on this device" দিতে পারেন। মেয়াদ শেষ হলে আবার নতুন বানাবেন।
হারিয়ে গেলে বা সন্দেহ হলে GitHub-এর একই জায়গা থেকে **Delete** করে দিন।

**লেখা:** শিরোনাম, তারিখ, tag, সারাংশ, তারপর লেখা (Markdown)। Toolbar-এ Bold, Heading, List, Code, ছবি। **Preview** দেখে **Publish** চাপুন। প্রায় ১ মিনিটে site-এ চলে আসবে।
লেখা নিজে থেকেই এই browser-এ draft হিসেবে save হয় (Ctrl+S)। পুরোনো post বাম পাশের তালিকা থেকে খুলে edit করা যায়।

## 💬 Feedback box (visitor-এর বার্তা আপনার email-এ)
1. **web3forms.com** → "Create your Access Key" → email: `jobarulislam1203@gmail.com`
2. Email-এ একটা access key আসবে (`xxxxxxxx-xxxx-...`)। এটা গোপন না, website-এ রাখার জন্যই।
3. Pages CMS → 👤 Profile & homepage → **"Web3Forms access key"**-এ বসিয়ে Save করুন।
Key না থাকা পর্যন্ত বক্সটা visitor-এর email app খুলে দেয়, তাই তখনও বার্তা আপনার কাছেই আসে।

## প্রথমবারের setup (একবারই করতে হবে)
1. https://app.pagescms.org এ যান, তারপর **Sign in with GitHub**
2. GitHub অনুমতি চাইলে **Pages CMS** app-কে শুধু `jobarulislam.github.io` repository-র access দিন
3. Repository list থেকে **jobarulislam.github.io** বেছে নিন, branch **main**
4. বাম পাশে সব section দেখতে পাবেন: Blog, Updates, Achievements, Projects, Shorts, Code, Moments...

> Bookmark করে রাখুন: app.pagescms.org। এটাই আপনার "admin panel"।

## কী কোথায় বদলাবেন
| কী করতে চান | বাম পাশের মেনু |
|---|---|
| নতুন blog লেখা | ✍️ Blog posts → **New blog post** |
| ছোট খবর ("paper accepted!") | 📣 Latest updates → **+ Add** |
| নতুন পুরস্কার/অর্জন | 🏆 Achievements |
| নতুন project (screenshot সহ) | 🛠️ Projects |
| Project-এর ভিডিও / Shorts | 🎬 Project shorts → YouTube link paste করুন |
| নিজের code দেখানো | ⌨️ Code corner |
| ছবির gallery | 📸 Moments |
| Paper / conference | 🔬 Research, 📚 Publications, 🎤 Conferences |
| Certificate | 🏅 Certifications |
| নাম, intro, CV, ছবি, stats | 👤 Profile & homepage |

## টিপস
- **তালিকায় নতুন জিনিস উপরে দেখাতে** চাইলে নতুন item-টা টেনে (drag করে) তালিকার উপরে নিন। Updates আর Achievements তারিখ অনুযায়ী নিজে থেকেই সাজানো হয়।
- **Emoji** দিতে: Windows-এ `Win + .` চাপুন।
- **ছবি** আপলোডের আগে ছোট করে নিন (১-২ MB-এর নিচে)। squoosh.app ব্যবহার করতে পারেন।
- **ভিডিও**: বড় ভিডিও GitHub-এ রাখবেন না। YouTube-এ (Unlisted হলেও চলবে) আপলোড করে link দিন।
- **Blog-এ code** লিখতে: editor-এ code block ব্যবহার করুন।
- Save করার পর site আপডেট হতে ১-২ মিনিট লাগে। পুরোনো পাতা দেখালে `Ctrl + F5` চাপুন।
- ভুল হলে ভয় নেই: GitHub-এ সব পরিবর্তনের ইতিহাস থাকে, আগের অবস্থায় ফেরানো যায়।

## Site কোথায় চলে
- Website: https://jobarulislam.github.io
- Code ও data: https://github.com/jobarulislam/jobarulislam.github.io
- Hosting: GitHub Pages (free), CMS: Pages CMS (free), database লাগে না, সব GitHub-এ থাকে।
