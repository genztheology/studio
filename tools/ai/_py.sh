# python খুঁজে বের করে (Windows-এ python3 না থাকলে python)
if command -v python3 >/dev/null 2>&1 && python3 -c "import sys" >/dev/null 2>&1; then PY=python3
elif command -v python >/dev/null 2>&1; then PY=python
else echo "❌ Python নেই — python.org থেকে Python 3 ইনস্টল করো (Add to PATH টিক দিয়ে)"; exit 1; fi
