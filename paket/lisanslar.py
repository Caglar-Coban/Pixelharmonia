"""Collects the license texts of everything that ends up in the package into build/lisanslar."""
from importlib import metadata
from pathlib import Path
import json
import re
import shutil
import sys
import sysconfig

KOK = Path(__file__).resolve().parent.parent
HEDEF = KOK / "build" / "lisanslar"
ARANAN = re.compile(r"(licen[cs]e|copying|notice)", re.I)

shutil.rmtree(HEDEF, ignore_errors=True)
HEDEF.mkdir(parents=True)
ozet = ["Third-party software in this package. License texts are in the folders next to this file.", ""]


def ekle(ad, surum, lisans, adres, dosyalar):
    ozet.append(f"{ad} {surum} | {lisans} | {adres}")
    for dosya in dosyalar:
        if dosya.is_file():
            (HEDEF / ad).mkdir(exist_ok=True)
            shutil.copyfile(dosya, HEDEF / ad / dosya.name)


for paket in sorted(metadata.distributions(), key=lambda p: p.metadata["Name"].lower()):
    m = paket.metadata
    lisans = (m.get("License-Expression") or next((s.split(" :: ")[-1] for s in m.get_all("Classifier") or [] if s.startswith("License")), "") or (m.get("License") or "see text").splitlines()[0])
    adres = m.get("Home-page") or next((u.split(", ")[-1] for u in m.get_all("Project-URL") or []), "") or f"https://pypi.org/project/{m['Name']}/"
    ekle(m["Name"], paket.version, lisans, adres, [Path(paket.locate_file(d)) for d in paket.files or [] if ARANAN.search(d.name) and ".dist-info" in str(d)])

for dosya in sorted((KOK / "web" / "node_modules").glob("**/package.json")):
    if dosya.parent.parent.name != "node_modules" and not dosya.parent.parent.name.startswith("@"):
        continue
    p = json.loads(dosya.read_text(encoding="utf-8"))
    if p.get("name") and not re.search(r"esbuild|@types", p["name"]):
        ekle(p["name"].replace("/", "-"), p.get("version", ""), p.get("license", "see text"), f"https://www.npmjs.com/package/{p['name']}", [d for d in dosya.parent.iterdir() if ARANAN.search(d.name)])

ekle("Python", sys.version.split()[0], "PSF-2.0", "https://www.python.org", [Path(sys.base_prefix) / "LICENSE.txt", Path(sysconfig.get_path("stdlib")) / "LICENSE.txt"])
for metin in (KOK / "paket" / "lisans").glob("*.txt"):
    shutil.copyfile(metin, HEDEF / metin.name)
ozet += ["", "mpg123 (inside mpg123-decoder): LGPL-2.1, source at https://www.mpg123.de and https://github.com/eshaz/wasm-audio-decoders",
         "Linux only: Qt and PySide6, LGPL-3.0, unmodified, as separate library files you can replace. Source at https://download.qt.io and https://code.qt.io"]
(HEDEF / "THIRD-PARTY.txt").write_text("\n".join(ozet) + "\n", encoding="utf-8")
