"""Metinler: diller/<kod>.json. Arayüz de aynı dosyaları kullanır (web/src/dil.js)."""
import json
import locale
import os
from pathlib import Path
import re

METINLER = {d.stem: json.loads(d.read_text(encoding="utf-8")) for d in Path(__file__).with_name("diller").glob("*.json")}
_secili = "en"


def sistem_dili():
    """Bilgisayarın dili; desteklenmiyorsa İngilizce. Arayüz bağlanınca kendi bildirdiği dil geçerli olur."""
    ad = next((os.environ[a] for a in ("LC_ALL", "LC_MESSAGES", "LANG") if os.environ.get(a)), "")
    if os.name == "nt":
        import ctypes
        ad = locale.windows_locale.get(ctypes.windll.kernel32.GetUserDefaultUILanguage(), "")
    return ad[:2].lower() if ad[:2].lower() in METINLER else "en"


def sec(kod):
    global _secili
    if kod not in METINLER:
        raise ValueError(t("s.bilinmeyen"))
    _secili = kod


def secili():
    return _secili


def t(anahtar, **deger):
    metin = METINLER[_secili].get(anahtar) or METINLER["en"][anahtar]
    return re.sub(r"\{(\w+)\}", lambda m: str(deger.get(m[1], m[0])), metin)
