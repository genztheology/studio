#!/usr/bin/env bash
# build → লাইভ ফাইল রুটে বসানো → সব যাচাই। পাস না হলে commit/push নয়।
# ব্যবহার: bash tools/ai/ship.sh            (পুরো)
#          bash tools/ai/ship.sh --no-browser (ব্রাউজার-টেস্ট বাদ)
set -e
cd "$(git rev-parse --show-toplevel)"
. tools/ai/_py.sh
echo "🔨 build…"
( cd source && "$PY" build.py )
# লাইভ ফাইল: শুধু এই তিনটা রুটে যায়। আইকন রুটেরগুলোই আসল (build-এর আইকন বসানো হয় না)।
cp source/dist/pwa/index.html source/dist/pwa/sw.js source/dist/pwa/manifest.webmanifest .
[ -f .nojekyll ] || : > .nojekyll
echo "🔎 যাচাই…"
"$PY" tests/check.py
if [ "$1" != "--no-browser" ] && command -v node >/dev/null 2>&1; then node tests/smoke.cjs; fi
VER=$(grep -o "STUDIO_VER='[^']*'" source/src/js/20-ui6.js | cut -d"'" -f2)
echo "✅ ship পাস · সংস্করণ $VER · এখন: খাতায় লেখো → commit → push (শাখায়)"
