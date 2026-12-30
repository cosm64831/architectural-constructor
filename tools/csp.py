"""Run python3 tools/csp.py after editing scripts, or add --check in CI."""
import base64
import hashlib
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
for name in ('index.html', 'lab/index.html', 'v2/index.html', 'tests/mobile-layout.html'):
    path = root / name
    page = path.read_text(encoding='utf-8')
    hashes = []
    for script in re.findall(r'<script>(.*?)</script>', page, re.S):
        digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
        hashes.append("'sha256-" + digest + "'")
    if not hashes:
        raise ValueError(name)
    new, count = re.subn(r"script-src 'self'[^;]*;", "script-src 'self' " + ' '.join(hashes) + ';', page)
    if count != 1:
        raise ValueError(name)
    if new != page:
        if '--check' in sys.argv:
            sys.exit(f'Update CSP for {name} with python3 tools/csp.py')
        path.write_bytes(new.encode())
