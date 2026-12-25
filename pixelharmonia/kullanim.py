"""Hangi grup ne harcadı, kotalardan ne kaldı. Hiçbiri model çağırmaz. Orchestra'nın core/usage.py dosyasından uyarlandı.

Her mesaj kullanim.jsonl dosyasına bir satır ekler: zaman, rol, model, süre, token. Mesajın metni yazılmaz.
"""
from concurrent.futures import ThreadPoolExecutor
from contextlib import suppress
from datetime import datetime, timedelta
import json
import os
from pathlib import Path
import re
import time

from .engine.providers import CATALOG_TIMEOUT, _executable, _invoke, _json_events

TOKENLER = ("input", "cached", "output")
CLAUDE = re.compile(r"Current (session|week)(?: \((.+?)\))?: (\d+)% used(?:.*? resets (.+?) \(.+?\))?")
AGY = {"weekly limit remaining": "haftalık", "five hour limit remaining": "5 saatlik"}
PENCERE = {300: "5 saatlik", 10080: "haftalık"}


def kaydet(dosya, rol, secim, saniye, tokenler, tamam):
    satir = {"time": round(time.time()), "role": rol, "provider": secim["provider"], "model": secim["model"], "ad": secim.get("ad"),
             "seconds": round(saniye), "done": tamam, **(tokenler or {})}
    with suppress(OSError):  # Bu dosya yazılamadı diye yanıt kaybolmasın.
        dosya.parent.mkdir(parents=True, exist_ok=True)
        with open(dosya, "a", encoding="utf-8") as f:
            f.write(json.dumps(satir, ensure_ascii=False) + "\n")


def ozet(dosya, gun):
    try:
        metin = dosya.read_text(encoding="utf-8")
    except OSError:
        return []
    satirlar = {}
    for k in _json_events(metin):
        with suppress(LookupError, TypeError):
            if k["time"] < time.time() - gun * 86400:
                continue
            anahtar = k["role"], k["provider"], k["model"]
            s = satirlar.setdefault(anahtar, {"rol": anahtar[0], "saglayici": anahtar[1], "model": anahtar[2], "ad": k.get("ad") or anahtar[2],
                                              "mesaj": 0, "hatali": 0, "sayilmayan": 0, "saniye": 0, **dict.fromkeys(TOKENLER, 0)})
            s["mesaj"] += 1
            s["hatali"] += not k["done"]
            s["sayilmayan"] += "input" not in k
            s["saniye"] += k["seconds"]
            for ad in TOKENLER:
                s[ad] += k.get(ad, 0)
    return sorted(satirlar.values(), key=lambda s: s["input"] + s["output"], reverse=True)


def _claude_yenilenme(metin):
    """`Dec 25, 4pm` ya da `Dec 25 at 4:30pm`; saat bu bilgisayarın saat dilimindedir."""
    with suppress(ValueError):
        gun, saat = re.split(r",\s*| at ", metin.strip(), maxsplit=1)
        simdi = datetime.now()
        an = datetime.strptime(f"{simdi.year} {gun} {saat}", f"%Y %b %d %I{':%M' if ':' in saat else ''}%p")
        return (an if an > simdi - timedelta(days=30) else an.replace(year=simdi.year + 1)).timestamp()
    return None


def claude_kota():
    sonuc = _invoke([_executable("claude"), "-p", "--restricted", "--strict-mcp-config", "--no-session-persistence", "/usage"],
                    timeout=CATALOG_TIMEOUT)
    satirlar = []
    for pencere, modeller, kullanilan, yenilenme in CLAUDE.findall(sonuc.stdout):
        ad = "5 saatlik" if pencere == "session" else "haftalık"
        satirlar.append({"ad": ad if modeller in ("", "all models") else f"{modeller}, {ad}", "kalan": 100 - int(kullanilan),
                         "yenilenme": _claude_yenilenme(yenilenme) if yenilenme else None})
    return satirlar


def agy_kota():
    sonuc, satirlar = _invoke([_executable("antigravity"), "usage"], timeout=CATALOG_TIMEOUT), []
    for satir in sonuc.stdout.splitlines():
        modeller, sinir, kalan, yenilenme = [*re.split(r"\t| {2,}", satir.strip()), "", "", "", ""][:4]
        if re.fullmatch(r"\d+%", kalan):
            an = datetime.fromisoformat(yenilenme.replace("Z", "+00:00")).timestamp() if yenilenme else None
            ad = {"Gemini Models": "Gemini", "Claude and GPT models": "Claude ve GPT"}.get(modeller, modeller)
            satirlar.append({"ad": f"{ad}, {AGY.get(sinir.lower(), sinir)}", "kalan": int(kalan[:-1]), "yenilenme": an})
    return satirlar


def codex_kota():
    """Codex'in bu bilgisayarda son yanıtından sonra yazdığı sınırlar."""
    klasor, bulunan = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex") / "sessions", []
    for yol in sorted(klasor.rglob("*.jsonl"), key=lambda y: y.stat().st_mtime)[-5:]:
        with yol.open("rb") as f:
            f.seek(max(0, yol.stat().st_size - 256 * 1024))
            for olay in _json_events(f.read().decode("utf-8", "replace")):
                veri = olay.get("payload")
                if isinstance(veri, dict) and veri.get("type") == "token_count" and veri.get("rate_limits"):
                    bulunan.append((olay["timestamp"], veri["rate_limits"]))
    if not bulunan:
        return []
    sinirlar, satirlar = max(bulunan, key=lambda b: b[0])[1], []
    for s in filter(None, (sinirlar.get("primary"), sinirlar.get("secondary"))):
        bitti = s["resets_at"] <= time.time()
        satirlar.append({"ad": PENCERE.get(s["window_minutes"], f"{s['window_minutes']} dakikalık"),
                         "kalan": 100 if bitti else round(100 - s["used_percent"]), "yenilenme": None if bitti else s["resets_at"]})
    return satirlar


def kotalar(kurulu):
    def oku(saglayici):
        try:
            satirlar = {"claude": claude_kota, "antigravity": agy_kota, "codex": codex_kota}[saglayici]()
            return {"saglayici": saglayici, "satirlar": satirlar, "neden": "" if satirlar else "Kota bilgisi vermedi."}
        except Exception as hata:  # Kota okunamadı diye ekran boş kalmasın.
            return {"saglayici": saglayici, "satirlar": [], "neden": f"Okunamadı: {str(hata)[:150]}"}
    kurulu = [s for s in kurulu if s != "opencode"]
    with ThreadPoolExecutor(3) as havuz:
        return list(havuz.map(oku, kurulu))
