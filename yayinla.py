"""Sürüm damgasını yeniler, commit eder ve yayınlar (GitHub Pages main dalından yayınlar).

Kullanım:  python yayinla.py "commit mesajı"
           python yayinla.py --damga      (yalnızca sw.js'teki sürümü yenile)

Uygulama önbellekten açıldığı için telefonlar yeni sürümü ancak sw.js değişince alır.
Sürüm, yayınlanan dosyaların içeriğinden hesaplanır.
"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SW = ROOT / "sw.js"
PATTERN = re.compile(r'^const VERSION = "[^"]*";', re.M)

if len(sys.argv) != 2:
    sys.exit(__doc__)

sw = SW.read_bytes().decode("utf-8").replace("\r\n", "\n")
if len(PATTERN.findall(sw)) != 1:
    sys.exit("sw.js: VERSION satiri bulunamadi")
h = hashlib.sha256(PATTERN.sub("", sw).encode("utf-8"))
for f in [ROOT / "index.html", ROOT / "manifest.webmanifest", *sorted((ROOT / "icons").glob("*.png"))]:
    data = f.read_bytes()
    h.update(f.name.encode() + (data if f.suffix == ".png" else data.replace(b"\r\n", b"\n")))
version = h.hexdigest()[:12]
SW.write_bytes(PATTERN.sub(f'const VERSION = "{version}";', sw).encode("utf-8"))
print("Surum:", version)

if sys.argv[1] != "--damga":
    for cmd in (["add", "-A"], ["commit", "-q", "-m", sys.argv[1]], ["push", "-q"]):
        subprocess.run(["git", *cmd], cwd=ROOT, check=True)
    print("Gonderildi; GitHub Pages 1-2 dk icinde gunceller.")
