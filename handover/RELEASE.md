# বানানো · টেস্ট · লাইভ · ব্যাকআপ

## এক নজরে
```
bash tools/ai/gemini-start.sh "কাজের নাম"   # (Gemini) ফেরার বিন্দু + কাজের শাখা
… কোড বদল (source/src/) …  STUDIO_VER বাড়াও + CHANGELOG.md-এর ওপরে লেখা
bash tools/ai/ship.sh                        # build → রুটে বসানো → যাচাই (পাস না হলে থামো)
AI_WORKLOG/<নিজের>_LOG.md-এ লেখা
git add -A && git commit -m "…" && git push -u origin <শাখা>
bash tools/ai/backup.sh                      # কম্পিউটারের ফোল্ডারে ব্যাকআপ
# মালিক «লাইভ করো» বললে:
bash tools/ai/go-live.sh                     # main-এ মার্জ + push + stable/v<ver>
```

## build
`source/build.py` (Python 3; Pillow ঐচ্ছিক) → `source/dist/Gen Z Studio.html` আর `source/dist/pwa/`। `ship.sh` শুধু `index.html`, `sw.js`, `manifest.webmanifest` রুটে কপি করে।
`sw.js`-এর `VER` = index.html-এর hash — তাই প্রতিটা বদলে ফোনের ইনস্টল করা অ্যাপ «🔄 নতুন সংস্করণ এসেছে» দেখায়।

## যাচাই
- `tests/check.py`: রুটের ফাইল = সর্বশেষ build, sw VER মেলে, JS সিনট্যাক্স (node), manifest ও আইকন, STUDIO_VER = CHANGELOG-এর ওপরেরটা, গোপন চাবি নেই, হস্তান্তরের ফাইল আছে।
- `tests/smoke.cjs` (Playwright থাকলে): মোবাইল ও কম্পিউটার মাপে অ্যাপ খোলে, ৪২টা টেমপ্লেট বানায়, কিবোর্ড নকল করে লেখার ঘর দেখা যায় কিনা দেখে, পাতার এরর ধরে।
  Playwright বসাতে (একবার): `npm i -g playwright` তারপর `npx playwright install chromium`। না থাকলে এটা বাদ যায় (check.py তবুও চলে)।
- বড় চেহারা-বদলে: Chrome → F12 → মোবাইল মাপ (Pixel 7) দিয়ে নিজে দেখো, বা মালিককে ফোনে দেখতে বলো।

## লাইভ
- `main`-এ push = ১–২ মিনিটে লাইভ (GitHub Pages)। তাই কাজ **শাখায়**, লাইভ শুধু মালিক বললে (`go-live.sh`) বা মালিক নিজে GitHub-এ Pull request → Merge করলে।
- লাইভ ভুল হলে: `bash tools/ai/restore.sh list` → আগের `stable/v…` → `bash tools/ai/restore.sh stable/v6.1` → ship → push → go-live।

## ব্যাকআপ
- `backup.py` ধরে নেয় রিপো আছে `<Gen Z Studio ফোল্ডার>/studio`-তে। সে ওপরের ফোল্ডারে লেখে: `Gen Z Studio.html`, `Gen Z Studio v6.html`, `অ্যাপ (ওয়েবে তোলার ফাইল)/`, `GenZ_Studio_v6_source.zip`, আর নতুন `GenZ_Studio_v<ver>_Backup_<তারিখ>.zip` (পুরনোগুলো ছোঁয় না)।
- ড্রাইভ: «Gen Z Studio (ভিডিও এডিটর)» ফোল্ডারে নতুন ব্যাকআপ zip আর একক HTML তোলা (Drive for desktop থাকলে কপি, নইলে মালিক/Claude)।
