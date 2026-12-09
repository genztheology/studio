#!/usr/bin/env bash
# ফেরানো — কিছু মোছে না, ইতিহাস বদলায় না।
#   bash tools/ai/restore.sh list            → ফেরার বিন্দু (checkpoint/*, stable/v*) দেখাও
#   bash tools/ai/restore.sh <শাখা/commit>   → অ্যাপের কোড ওই অবস্থায় ফিরিয়ে নতুন commit (খাতা ও tools/ai থাকে)
set -e
cd "$(git rev-parse --show-toplevel)"
git fetch -q origin 2>/dev/null || true
if [ "${1:-list}" = "list" ]; then
  git for-each-ref --sort=-committerdate --format='%(committerdate:short) %(refname:short) %(subject)' refs/heads/checkpoint refs/heads/stable refs/remotes/origin/checkpoint refs/remotes/origin/stable | head -40
  exit 0
fi
REF="$1"; git rev-parse -q --verify "$REF^{commit}" >/dev/null || REF="origin/$1"
git rev-parse -q --verify "$REF^{commit}" >/dev/null || { echo "❌ $1 পাওয়া গেল না"; exit 1; }
[ -n "$(git status --porcelain)" ] && { echo "⚠️ commit না করা বদল আছে — আগে commit করো"; exit 1; }
git checkout "$REF" -- index.html sw.js manifest.webmanifest source CHANGELOG.md
git commit -q -m "ফেরানো: অ্যাপ $1-এর অবস্থায়" -m "খাতা (AI_WORKLOG) ও tools/ai আগের মতোই রাখা হলো।"
echo "✅ অ্যাপ $1-এর অবস্থায় ফিরল (নতুন commit)। push করলে কাজের শাখায় যাবে; লাইভে নিতে go-live।"
