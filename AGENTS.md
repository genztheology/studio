# Instructions for AI coding assistants (Gemini, Claude, Codex, Cursor, Copilot…)

Read **`GEMINI.md`** (the working rules, in Bengali) and **`handover/PROJECT.md`** before doing anything.

Non-negotiable:
- Reply to the owner in **Bengali**, short and simple.
- Real code is `source/src/` (built by `source/build.py`). Root `index.html`, `sw.js`, `manifest.webmanifest` are build output — never edit by hand; `bash tools/ai/ship.sh` builds, copies and tests.
- `main` = live site (GitHub Pages). Work on a branch; merge to `main` only when the owner says «লাইভ করো» (`bash tools/ai/go-live.sh`).
- After every change: `bash tools/ai/ship.sh` must pass before commit/push. Bump `STUDIO_VER` (source/src/js/20-ui6.js) + top entry in `CHANGELOG.md` for code changes.
- Work log: Claude appends to `AI_WORKLOG/CLAUDE_LOG.md`, Gemini to `AI_WORKLOG/GEMINI_LOG.md`. Never edit the other agent's log. `bash tools/ai/who-did.sh` shows who changed what; `bash tools/ai/restore.sh list` lists restore points.
- No secrets in the repo (public). No new external libraries/CDNs. Never delete old backups.
