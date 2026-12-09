# Gen Z Studio — Claude-এর জন্য নিয়ম

- মালিক বাংলায় লেখেন — সবসময় বাংলায়, ছোট করে। পুরো নিয়ম `GEMINI.md`-এ (Gemini আর Claude দুজনের জন্য একই চক্র); প্রজেক্টের মানচিত্র `handover/PROJECT.md`, রিলিজ `handover/RELEASE.md`।
- আসল কোড `source/src/`। বদলের পর `bash tools/ai/ship.sh` (build → রুটে বসানো → `tests/check.py` → `tests/smoke.cjs`)। পাস না হলে push নয়। বড় UI বদলে হেডলেস Chrome-এ মোবাইল মাপে খুলে স্ক্রিনশট দেখা।
- commit-এর প্রথমে `[Claude]`; কাজ শাখায় (`claude/…` বা `kaj/…`), main-এ মার্জ = লাইভ — মালিক বললে তবেই।
- **কাজের খাতা:** প্রতিটা কাজ শেষে `AI_WORKLOG/CLAUDE_LOG.md`-এর শেষে লেখা (তারিখ · সংস্করণ · কী করলাম · কী বাকি · ফাইল · টেস্ট)। Gemini-র খাতা ও `[Gemini]` commit বদলাবে না।
- **Gemini-র কাজ ঠিক করতে বললে:** আগে `AI_WORKLOG/GEMINI_LOG.md` ও `bash tools/ai/who-did.sh` দেখে কোন commit Gemini-র তা বের করো; তারপর ঠিক করো বা `restore.sh` দিয়ে ফেরাও (কিছু মোছা নয়), খাতায় লেখো।
- ক্লাউড থেকে কাজ করলে: কম্পিউটারের ব্যাকআপ = প্রজেক্ট ফাইল ফোল্ডার «Gen Z Studio/» (নতুন তারিখের zip, পুরনোটা নয়); ড্রাইভ = «৬. 🎬 প্রচার উপকরণ ও Gen Z Studio» → «Gen Z Studio (ভিডিও এডিটর)» (connector শুধু নিজের তোলা ফাইল বদলাতে পারে — নতুন ফাইল তোলো)।
