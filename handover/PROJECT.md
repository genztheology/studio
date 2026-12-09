# Gen Z Studio — পুরো প্রজেক্টের মানচিত্র

## কী এটা
Gen Z Theology (চবি B2 · ইবি D ভর্তি-প্রস্তুতির কোচিং) আর Gen Z Madrasah-র প্রচার ভিডিও/পোস্ট বানানোর **নিজস্ব স্টুডিও**। মালিক নিজে ব্যবহার করেন, মূলত **মোবাইলে**।
- ভয়েস রেকর্ড/ফাইল → ক্যাপশন (বলে-লেখা, সময় মেলানো), অডিওগ্রাম
- ৪২টা তৈরি টেমপ্লেট (নোটিশ, কুইজ, লাইভ ক্লাস, প্যাকেজ, আয়াত, উদ্‌যাপন, নিউজ…) + নিজের টেমপ্লেট/থিম
- টাইমলাইন এডিটর: ভিজ্যুয়াল ও অডিও ট্র্যাক, কাটা, কপি, অ্যানিমেশন, ট্রানজিশন, গ্রিন স্ক্রিন, ব্র্যান্ড কিট (লোগো, প্রোফাইল), লাইব্রেরি
- এক্সপোর্ট: MP4/WebM ভিডিও (MediaRecorder), WAV অডিও, স্ক্রিপ্ট TXT, প্রজেক্ট ফাইল `.gzstudio` (zip)
- অনুপাত: 9:16 রিল, 1:1, 4:5, 16:9। ক্যানভাস 1080×1920 ইত্যাদি।
- **সার্ভার নেই।** সব ডেটা ব্যবহারকারীর ডিভাইসে: IndexedDB `genz-studio` (স্টোর `kv`: project, prefs, সংস্করণ-ইতিহাস; `assets`: মিডিয়া)। অফলাইনে চলে (service worker)। Google Fonts ছাড়া কিছু নেটে যায় না।

## লাইভ ও কপি
| কোথায় | কী |
| --- | --- |
| https://genztheology.github.io/studio/ | লাইভ অ্যাপ (GitHub Pages, রিপো `genztheology/studio`, শাখা `main`, রুট) |
| মালিকের কম্পিউটার «Gen Z Studio» ফোল্ডার | `Gen Z Studio.html` (একক ফাইল, ইন্টারনেট ছাড়াও খোলে), `অ্যাপ (ওয়েবে তোলার ফাইল)/`, সোর্স zip, তারিখওয়ালা ব্যাকআপ zip |
| Google Drive «৬. 🎬 প্রচার উপকরণ ও Gen Z Studio» → «Gen Z Studio (ভিডিও এডিটর)» | একক HTML, সোর্স zip, ব্যাকআপ zip |

## রিপোর ফাইল
```
index.html  sw.js  manifest.webmanifest   ← build-এর ফল = লাইভ ফাইল (হাতে বদলানো নয়)
icon-*.png  apple-touch-icon.png  .nojekyll ← আসল, বদলানো নয়
source/build.py                            ← src/ → dist/ (একক HTML + pwa ফোল্ডার)
source/src/head.html  body.html            ← পাতার কাঠামো ({{ICON}} {{FONTS}} {{CSS}} {{LOGO:x}} build-এ ভরে)
source/src/style.css  ui6.css  mobile7.css ← স্টাইল (এই ক্রমে জোড়া লাগে)
source/src/js/NN-*.js                      ← সব JS, নামের ক্রমে একটা <script>-এ জোড়া লাগে
source/src/sw.js                           ← service worker ({{VER}} = index.html-এর hash)
source/src/assets/fonts.css logos.js       ← ভেতরে বসানো ফন্ট ও লোগো (base64, বিশাল — খুলে পড়বে না)
tests/check.py  tests/smoke.cjs            ← যাচাই (ship.sh চালায়)
tools/ai/*.sh                              ← কাজের চক্র (GEMINI.md দেখো)
AI_WORKLOG/  handover/  CHANGELOG.md        ← খাতা ও হস্তান্তর
```

### JS ফাইল (ক্রম গুরুত্বপূর্ণ — পরেরটা আগেরটার ফাংশন মুড়ে বদলাতে পারে)
| ফাইল | কাজ |
| --- | --- |
| `00-core.js` (৩২০KB) | মূল ইঞ্জিন: `P` (প্রজেক্ট), `A` (মিডিয়া), `UI` (অবস্থা), রেন্ডার (`draw`, `renderFrame`), অডিও, টাইমলাইন (`renderTL`), ইনস্পেক্টর (`renderInspector`, `form()`), ক্যাপশন, এক্সপোর্ট, পুরনো টেমপ্লেট, IndexedDB (`idbGet/idbPut`), undo (`commit`, `HIST`) |
| `10-fonts6.js` | ফন্টের রোল (`@head/@body/@ar/@en`), `resolveFont`, ফন্ট-পিকার |
| `20-ui6.js` | `STUDIO_VER`, ফাইল মেনু, স্টুডিও-থিম, স্বাগতম, মোবাইলের শিট (`openSheet/closeSheets`), নিচের বার (`renderDock`, `dockAction`, `dockTool`), দুই আঙুলের জেসচার |
| `30-fx6.js` | চলমান ব্যাকগ্রাউন্ড, লেখার ইফেক্ট, ব্লেন্ড/ছায়া |
| `40-brand6.js` | ব্র্যান্ড কিট |
| `45-lib6.js` | নিজের লাইব্রেরি |
| `50-tpl6.js` | টেমপ্লেট গ্যালারি (`openGallery`, `selectTpl`, `renderTplForm`) আর নতুন টেমপ্লেট (`TPLS.push({...})`) |
| `60-voice6.js` | ভয়েস স্টুডিও, বলে-লেখা |
| `70-video6.js` | ট্রানজিশন, গ্রিন স্ক্রিন, গোল ফ্রেম |
| `80-pwa6.js` | ইনস্টল, service worker, নতুন সংস্করণের বার (`updateBar`), শেয়ার-টার্গেট |
| `85-mobile7.js` | মোবাইল কিবোর্ড (`body.kb`, `--vvh`, `--kb`), কিবোর্ডের ওপরের লেখার বার, এরর-লগ (`🐞`) |
| `90-guide6.js`, `99-boot.js` | গাইড; `boot()` — সব চালু, `window.GZ` (টেস্টের জন্য হাতল) |

### নতুন টেমপ্লেট যোগ
`50-tpl6.js`-এ `TPLS.push({id, cat, ic, name, desc, theme, fields:[[key,label,type,default]], build(b){…}})`। লেখা বসাতে `tText(b,{…})` — ফন্ট না দিলে প্রজেক্টের শিরোনাম/লেখার ফন্ট ধরে, আরবি নিজে আরবি ফন্ট। `tests/smoke.cjs` সব টেমপ্লেট বানিয়ে দেখে।

### মোবাইল নিয়ম (মালিক মূলত ফোনে কাজ করেন)
- ≤900px = মোবাইল লেআউট (`isMobile()`): ওপরে বার, মাঝে ক্যানভাস, নিচে টাইমলাইন + টুল-বার; প্যানেলগুলো নিচ থেকে ওঠা শিট।
- কিবোর্ড উঠলে `body.kb` — নিচের বার/টাইমলাইন লুকায়, শিট কিবোর্ডের ওপরে, ঘর মাঝখানে আসে। নতুন ইনপুট বানালে আলাদা কিছু লাগে না, কিন্তু স্টিকি/fixed কিছু যোগ করলে `body.kb`-তে লুকানোর কথা ভাবো।
- ইনপুটের লেখা ≥16px (iPhone জুম করে না), বোতাম ≥40–44px, `env(safe-area-inset-*)`।
- `prompt()/confirm()` চলে, তবে নতুন কাজে মোডাল ভালো।

### জানা কৌশল
- `index.html` প্রায় ২MB (ফন্ট ভেতরে)। grep দিয়ে খোঁজো।
- `window.GZ` থেকে কনসোলে/টেস্টে সব হাতল পাওয়া যায় (`GZ.P()`, `GZ.openGallery()`, `GZ.dockAction('type')` …)।
