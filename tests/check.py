#!/usr/bin/env python3
"""Gen Z Studio — সব যাচাই এক জায়গায়। চালাও: python tests/check.py  (ship.sh নিজেই চালায়)
পাস না হলে commit/push নয়।"""
import os, re, sys, json, hashlib, subprocess, shutil, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'source', 'src')
DIST = os.path.join(ROOT, 'source', 'dist')
fails, warns = [], []
def ok(c, m):
    if not c: fails.append(m)
def rd(p, mode='r'):
    with open(p, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f: return f.read()

# 1) build output exists and the live files at the repo root are the same build
pidx = os.path.join(DIST, 'pwa', 'index.html')
ok(os.path.exists(pidx), 'source/dist/pwa/index.html নেই — আগে build (ship.sh) চালাও')
if os.path.exists(pidx):
    for n in ['index.html', 'sw.js', 'manifest.webmanifest']:
        ok(os.path.exists(os.path.join(ROOT, n)) and rd(os.path.join(ROOT, n), 'rb') == rd(os.path.join(DIST, 'pwa', n), 'rb'), f'রুটের {n} সর্বশেষ build-এর সাথে মেলে না')
    html = rd(pidx)
    # 2) service worker version = hash of index.html (so phones get the update)
    ver = hashlib.sha1(html.encode('utf-8')).hexdigest()[:10]
    ok(f"'gzs-{ver}'" in rd(os.path.join(ROOT, 'sw.js')), 'sw.js-এর VER index.html-এর সাথে মেলে না')
    # 3) JavaScript syntax (node --check) of the app script
    scripts = re.findall(r'<script>\n(.*?)\n</script>', html, re.S)
    ok(len(scripts) >= 2, 'index.html-এ স্ক্রিপ্ট পাওয়া গেল না')
    node = shutil.which('node')
    if node and scripts:
        for i, sc in enumerate(scripts):
            fd, tmp = tempfile.mkstemp(suffix='.js'); os.close(fd)
            with open(tmp, 'w', encoding='utf-8') as f: f.write(sc)
            r = subprocess.run([node, '--check', tmp], capture_output=True, text=True)
            os.unlink(tmp)
            ok(r.returncode == 0, f'JS সিনট্যাক্স ভুল (স্ক্রিপ্ট {i}): ' + (r.stderr or '')[:400])
    elif not node:
        warns.append('node নেই — JS সিনট্যাক্স যাচাই বাদ গেল (Node.js LTS ইনস্টল করো)')
    ok(not re.search(r'\{\{(ICON|FONTS|CSS|VER|LOGO:\w+)\}\}', html), 'index.html-এ পূরণ না হওয়া {{…}} রয়ে গেছে')

# 4) manifest + icons
try:
    man = json.loads(rd(os.path.join(ROOT, 'manifest.webmanifest')))
    for ic in man.get('icons', []):
        ok(os.path.exists(os.path.join(ROOT, ic['src'])), 'আইকন নেই: ' + ic['src'])
    ok(man.get('start_url') and man.get('display'), 'manifest-এ start_url/display নেই')
except Exception as e:
    fails.append('manifest.webmanifest পড়া গেল না: %s' % e)
ok(os.path.exists(os.path.join(ROOT, 'apple-touch-icon.png')), 'apple-touch-icon.png নেই')
ok(os.path.exists(os.path.join(ROOT, '.nojekyll')), '.nojekyll নেই (GitHub Pages-এর জন্য লাগে)')

# 5) version: STUDIO_VER must have an entry on top of CHANGELOG.md
m = re.search(r"const STUDIO_VER='([^']+)'", rd(os.path.join(SRC, 'js', '20-ui6.js')))
ok(m, 'STUDIO_VER পাওয়া গেল না (source/src/js/20-ui6.js)')
if m:
    sv = m.group(1)
    ch = rd(os.path.join(ROOT, 'CHANGELOG.md')) if os.path.exists(os.path.join(ROOT, 'CHANGELOG.md')) else ''
    first = re.search(r'^## v?([0-9][^ \n]*)', ch, re.M)
    ok(first and first.group(1) == sv, f'CHANGELOG.md-এর সবার ওপরের সংস্করণ STUDIO_VER ({sv})-এর সাথে মেলে না')

# 6) no secrets in code/docs (assets = base64 fonts/logos, skipped)
pat = re.compile(r'(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_\-]{30,}|sk-[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)')
for base, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in ('.git', 'assets', 'dist', 'node_modules')]
    for fn in files:
        if fn.endswith(('.js', '.css', '.html', '.md', '.py', '.sh', '.json', '.webmanifest', '.txt', '.cjs')) and fn != 'index.html':
            try:
                if pat.search(rd(os.path.join(base, fn))): fails.append('গোপন চাবির মতো লেখা পাওয়া গেছে: ' + os.path.relpath(os.path.join(base, fn), ROOT))
            except Exception: pass

# 7) handoff files must exist
for f in ['GEMINI.md', 'AGENTS.md', 'CLAUDE.md', 'AI_WORKLOG/README.md', 'AI_WORKLOG/CLAUDE_LOG.md', 'AI_WORKLOG/GEMINI_LOG.md', 'handover/PROJECT.md', 'handover/RELEASE.md', 'handover/TASK_BACKLOG.md', 'handover/KNOWN_ISSUES.md', 'handover/FOLDER_GEMINI.md', 'handover/মালিকের-গাইড.md', 'CHANGELOG.md']:
    ok(os.path.exists(os.path.join(ROOT, f)), 'দরকারি ফাইল নেই: ' + f)

for w in warns: print('⚠', w)
if fails:
    print('❌ ফেল (%d):' % len(fails)); [print('  -', f) for f in fails]; sys.exit(1)
print('✅ সব যাচাই পাস')
