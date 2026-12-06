"""Cache-busting: gives every CSS/JS link in the site's pages a ?v=<content hash> stamp.
Browsers cache CSS and JS, so when a file changes its stamp changes and visitors get the new copy.

Run from anywhere after editing any CSS or JS file:
    python tools/stamp-assets.py
"""
import hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

assets = [os.path.join(folder, f).replace("\\", "/")
          for folder in ("css", "js") for f in sorted(os.listdir(folder)) if f.endswith((".css", ".js"))]
stamps = {a: hashlib.md5(open(a, "rb").read()).hexdigest()[:8] for a in assets}

changed = []
for page in sorted(f for f in os.listdir(".") if f.endswith(".html")):
    doc = open(page, encoding="utf-8").read()
    new = doc
    for asset, v in stamps.items():
        new = re.sub(r'((?:href|src)="' + re.escape(asset) + r')(\?v=[0-9a-f]+)?"', lambda m: m.group(1) + "?v=" + v + '"', new)
    if new != doc:
        open(page, "w", encoding="utf-8", newline="\n").write(new)
        changed.append(page)

print("stamped:", ", ".join(changed) or "nothing changed")
