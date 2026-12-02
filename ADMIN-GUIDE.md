# 🛠️ ওয়েবসাইট আপডেট করার গাইড (কোড ছাড়া)

আপনার site-এর সব লেখা `_data/` folder-এর ছোট ছোট file-এ আর blog post-গুলো `_posts/` folder-এ রাখা আছে।
**Pages CMS** (free) দিয়ে form পূরণ করেই এগুলো বদলানো যায়। Save চাপলে GitHub-এ জমা হয়, আর ১-২ মিনিটের মধ্যে site আপডেট হয়ে যায়।

## ✍️ Site থেকেই blog লেখা: `jobarulislam.github.io/write/`
এই পাতাটা menu-তে নেই, Google-এও আসবে না। Bookmark করে রাখুন।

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
