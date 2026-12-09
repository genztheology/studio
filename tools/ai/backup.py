#!/usr/bin/env python3
"""কম্পিউটারের ফোল্ডারে ব্যাকআপ ও হালনাগাদ কপি।
রিপো থাকার কথা: <Gen Z Studio ফোল্ডার>/studio  →  ফলাফল ওপরের «Gen Z Studio» ফোল্ডারে:
  Gen Z Studio.html, Gen Z Studio v6.html (একক ফাইল), «অ্যাপ (ওয়েবে তোলার ফাইল)/», GenZ_Studio_v6_source.zip,
  GenZ_Studio_v<ver>_Backup_<তারিখ>.zip (নতুন; পুরনো কোনো ব্যাকআপ মোছে না বা বদলায় না)
ব্যবহার: python tools/ai/backup.py   (আগে ship.sh পাস করতে হবে)"""
import os, re, sys, shutil, zipfile, datetime
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.environ.get('GZ_OUT') or os.path.dirname(REPO)
SRC = os.path.join(REPO, 'source')
single = os.path.join(SRC, 'dist', 'Gen Z Studio.html')
if not os.path.exists(single): sys.exit('❌ আগে bash tools/ai/ship.sh চালাও')
ver = re.search(r"STUDIO_VER='([^']+)'", open(os.path.join(SRC, 'src', 'js', '20-ui6.js'), encoding='utf-8').read()).group(1)
today = datetime.date.today().isoformat()
APP = os.path.join(OUT, 'অ্যাপ (ওয়েবে তোলার ফাইল)')
os.makedirs(APP, exist_ok=True)
for n in ['index.html', 'sw.js', 'manifest.webmanifest', '.nojekyll', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']:
    if os.path.exists(os.path.join(REPO, n)): shutil.copy2(os.path.join(REPO, n), os.path.join(APP, n))
shutil.copy2(os.path.join(SRC, 'src', 'pwa-README.md'), os.path.join(APP, 'README.md'))
for n in ['Gen Z Studio.html', 'Gen Z Studio v6.html']:
    shutil.copy2(single, os.path.join(OUT, n))
# Gemini-র শুরুর ফাইল ও মালিকের গাইড ফোল্ডারেও থাকে
shutil.copy2(os.path.join(REPO, 'handover', 'FOLDER_GEMINI.md'), os.path.join(OUT, 'GEMINI.md'))
shutil.copy2(os.path.join(REPO, 'handover', 'মালিকের-গাইড.md'), os.path.join(OUT, 'জেমিনি দিয়ে কাজ — গাইড.md'))
# source zip (build.py + src + README)
sz = os.path.join(OUT, 'GenZ_Studio_v6_source.zip')
with zipfile.ZipFile(sz, 'w', zipfile.ZIP_DEFLATED) as z:
    for base, dirs, files in os.walk(SRC):
        dirs[:] = [d for d in dirs if d not in ('dist', '__pycache__')]
        for fn in files:
            p = os.path.join(base, fn); z.write(p, os.path.relpath(p, SRC))
# dated backup: never overwrite an existing one
bk = os.path.join(OUT, f'GenZ_Studio_v{ver}_Backup_{today}.zip'); i = 2
while os.path.exists(bk): bk = os.path.join(OUT, f'GenZ_Studio_v{ver}_Backup_{today}_{i}.zip'); i += 1
with zipfile.ZipFile(bk, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(single, 'Gen Z Studio.html'); z.write(sz, os.path.basename(sz))
    for fn in os.listdir(APP): z.write(os.path.join(APP, fn), 'অ্যাপ (ওয়েবে তোলার ফাইল)/' + fn)
    for d in ['AI_WORKLOG', 'handover']:
        for fn in os.listdir(os.path.join(REPO, d)): z.write(os.path.join(REPO, d, fn), d + '/' + fn)
    for fn in ['GEMINI.md', 'CHANGELOG.md']: z.write(os.path.join(REPO, fn), fn)
print('✅ কম্পিউটারে হালনাগাদ:', OUT)
print('   নতুন ব্যাকআপ:', os.path.basename(bk))
print('   ড্রাইভ: এই ব্যাকআপ zip আর «Gen Z Studio.html» ড্রাইভের «Gen Z Studio (ভিডিও এডিটর)» ফোল্ডারে তুলতে হবে (Drive for desktop থাকলে সেখানে কপি; না থাকলে মালিককে বলো / Claude-কে দাও)')
