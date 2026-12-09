#!/usr/bin/env bash
# মালিক «লাইভ করো» বললে তবেই: বর্তমান কাজের শাখা main-এ মেলানো → push (GitHub Pages ১–২ মিনিটে লাইভ)।
# ব্যবহার: bash tools/ai/go-live.sh
set -e
cd "$(git rev-parse --show-toplevel)"
WB="$(git rev-parse --abbrev-ref HEAD)"
[ "$WB" = "main" ] && { echo "ℹ️ এখন main-এই আছ — আলাদা কাজের শাখা নেই"; exit 1; }
[ -n "$(git status --porcelain)" ] && { echo "⚠️ commit না করা বদল আছে — আগে commit করো"; exit 1; }
bash tools/ai/ship.sh --no-browser
git switch -q main && git pull -q --ff-only origin main
git merge --no-ff -q "$WB" -m "লাইভ: $WB"
git push -q origin main
VER=$(grep -o "STUDIO_VER='[^']*'" source/src/js/20-ui6.js | cut -d"'" -f2)
git push -q origin "HEAD:refs/heads/stable/v$VER" 2>/dev/null && echo "📌 stable/v$VER শাখা রাখা হলো" || true
echo "🚀 main-এ গেছে — ১–২ মিনিটে https://genztheology.github.io/studio/ লাইভ (v$VER)"
