#!/usr/bin/env bash
# কে কী বদলেছে: Gemini না Claude না মালিক। ব্যবহার: bash tools/ai/who-did.sh [কত দিন আগে থেকে, ডিফল্ট 60]
cd "$(git rev-parse --show-toplevel)"
DAYS="${1:-60}"
git log --since="$DAYS days ago" --date=format:'%Y-%m-%d %H:%M' --pretty=format:'%h|%ad|%an|%s|%b' --all --no-merges | while IFS='|' read -r h d a s b; do
  who="মালিক"; case "$s$b$a" in *"[Gemini]"*|*"AI-Agent: Gemini"*|*"Gemini (AI)"*) who="Gemini";; *"[Claude]"*|*"Co-Authored-By: Claude"*|*"Claude-Session"*) who="Claude";; esac
  echo "$d · $who · $h · $s"
  git show --stat --format= "$h" | sed -n '1,8p' | sed 's/^/      /'
done
