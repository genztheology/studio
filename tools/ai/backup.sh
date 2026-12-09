#!/usr/bin/env bash
cd "$(git rev-parse --show-toplevel)"; . tools/ai/_py.sh; "$PY" tools/ai/backup.py
