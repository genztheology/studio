#!/usr/bin/env bash
# Gemini-র প্রতিটা কাজের শুরুতে একবার: সর্বশেষ কোড + ফেরার বিন্দু + Gemini-র নাম/চিহ্ন + কাজের শাখা।
# ব্যবহার: bash tools/ai/gemini-start.sh "<কাজের ছোট নাম>"
set -e
cd "$(git rev-parse --show-toplevel)"
TASK="${1:-কাজ}"
if [ -n "$(git status --porcelain)" ]; then
  echo "⚠️ আগের অসমাপ্ত বদল আছে (git status দেখো)। আগে সেগুলো commit করো বা মালিককে জানাও।"; exit 1
fi
git switch -q main 2>/dev/null || git checkout -q main
git fetch -q origin 2>/dev/null || echo "ℹ️ অনলাইনে যাওয়া গেল না — লোকালে চলছে"
git pull -q --ff-only origin main 2>/dev/null || echo "ℹ️ GitHub-এর সর্বশেষ কোড আনা গেল না — লোকালের কোডে চলছে"
STAMP="$(date +%Y%m%d-%H%M)"
CP="checkpoint/gemini-$STAMP"
git branch "$CP" 2>/dev/null || { CP="$CP-$(date +%S)"; git branch "$CP"; }
git push -q origin "$CP" 2>/dev/null && echo "☁️ ফেরার বিন্দু GitHub-এও রাখা হলো" || echo "ℹ️ ফেরার বিন্দু শুধু এই কম্পিউটারে"
# কাজের শাখা: main-এ সরাসরি নয় (main = লাইভ সাইট)
SLUG="$(echo "$TASK" | tr -cs 'A-Za-z0-9' '-' | sed 's/^-//;s/-$//' | cut -c1-30)"
WB="gemini/$STAMP${SLUG:+-$SLUG}"
git switch -q -c "$WB"
git config user.name "Gemini (AI)"
git config user.email "gemini-ai@genztheology.local"
HOOK="$(git rev-parse --git-path hooks)/commit-msg"
mkdir -p "$(dirname "$HOOK")"
cat > "$HOOK" <<'H'
#!/usr/bin/env bash
f="$1"
grep -q '^\[Gemini\]' "$f" || sed -i.bak '1s/^/[Gemini] /' "$f"
grep -q '^AI-Agent: Gemini' "$f" || printf '\nAI-Agent: Gemini\n' >> "$f"
rm -f "$f.bak"
H
chmod +x "$HOOK"
printf -- "- %s · Gemini · শুরু: %s · ফেরার বিন্দু: \`%s\` · কাজের শাখা: \`%s\` · শুরুর commit: %s\n" "$(date '+%Y-%m-%d %H:%M')" "$TASK" "$CP" "$WB" "$(git rev-parse --short HEAD)" >> AI_WORKLOG/CHECKPOINTS.md
echo "✅ শুরু: $TASK"
echo "   ফেরার বিন্দু: $CP · কাজের শাখা: $WB"
echo "   শেষে: bash tools/ai/ship.sh → AI_WORKLOG/GEMINI_LOG.md → commit → git push -u origin $WB → bash tools/ai/backup.sh"
