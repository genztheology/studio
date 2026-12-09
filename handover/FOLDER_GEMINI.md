# Gen Z Studio — Gemini, এখান থেকে শুরু করো

তুমি **Gemini**। এই ফোল্ডার মালিকের «Gen Z Studio» ফোল্ডার (ব্যাকআপ, একক HTML, অ্যাপ-ফোল্ডার)। **আসল কাজ হয় `studio/` ফোল্ডারে** — সেটা GitHub রিপো `genztheology/studio`। মালিকের সাথে সবসময় **বাংলায়, ছোট করে** কথা বলবে।

## মালিক «শুরু করো» লিখলে
1. `studio/` ফোল্ডার না থাকলে (প্রথমবার), Git Bash-এ এই ফোল্ডারে চালাও:
   `git clone https://github.com/genztheology/studio studio`
   (git না থাকলে মালিককে বলো: «Git for Windows ইনস্টল করুন — git-scm.com»)
2. তারপর **`studio/GEMINI.md` পুরোটা পড়ো আর সেখানকার নিয়ম হুবহু মানো** — সব আদেশ (`bash tools/ai/…`) `studio/` ফোল্ডারের ভেতর থেকে চালাবে।
3. `studio/GEMINI.md`-এর §১ অনুযায়ী মালিককে ৩ লাইনে অবস্থা জানাও।

## মালিক «কাজ: …» লিখলে
`studio/GEMINI.md`-এর §২-এর পুরো চক্র: শুরু → কাজ → `ship.sh` টেস্ট → খাতা (`studio/AI_WORKLOG/GEMINI_LOG.md`) → commit → শাখায় push → `backup.sh` (এই ফোল্ডারে নতুন ব্যাকআপ)।

## মালিক «লাইভ করো» লিখলে
`studio/`-এ `bash tools/ai/go-live.sh`। মালিক না বললে কখনো নয়।

## এই ফোল্ডারে যা কখনো করবে না
- পুরনো `GenZ_Studio_*_Backup_*.zip` মোছা/বদলানো নয়।
- `studio/`-এর বাইরে কোনো ফাইল হাতে বদলানো নয় — এখানকার ফাইল `backup.sh` নিজে হালনাগাদ করে।

মালিকের গাইড: `জেমিনি দিয়ে কাজ — গাইড.md` (এই ফোল্ডারে)।
