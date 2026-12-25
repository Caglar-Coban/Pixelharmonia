"""Sisteme göre değişen işler: arama yolu, klasör penceresi, uyarı kutusu. Windows, macOS ve Linux."""
import os
from pathlib import Path
import shutil
import subprocess
import sys

from .dil import t

MAC = sys.platform == "darwin"
_GIZLI = getattr(subprocess, "CREATE_NO_WINDOW", 0)
TK_PENCERE = ("import sys;import tkinter as t;from tkinter import filedialog as f;r=t.Tk();r.withdraw();r.attributes('-topmost',1);"
              "sys.stdout.reconfigure(encoding='utf-8');print(f.askdirectory(title='Pixelharmonia') or '')")


def _calistir(args, sure=600):
    ortam = {**os.environ}
    for ad in ("LD_LIBRARY_PATH", "DYLD_LIBRARY_PATH"):  # Paketlenmiş uygulamanın kitaplıkları sistem programlarını bozmasın.
        if getattr(sys, "frozen", False) and os.name != "nt":
            ortam.pop(ad, None)
    return subprocess.run(args, capture_output=True, encoding="utf-8", errors="replace", timeout=sure, creationflags=_GIZLI,
                          stdin=subprocess.DEVNULL, env=ortam)


def yolu_tamamla():
    """Finder'dan ya da uygulama menüsünden açılan program kabuğun PATH'ini almaz; claude, agy ve git oradan bulunur."""
    if os.name == "nt":
        return
    ev, bulunan = Path.home(), []
    kabuk = os.environ.get("SHELL") or ("/bin/zsh" if MAC else "/bin/sh")
    try:
        cikti = subprocess.run([kabuk, "-ilc", 'printf "@@%s@@" "$PATH"'], capture_output=True, encoding="utf-8", errors="replace",
                               timeout=8, stdin=subprocess.DEVNULL, start_new_session=True).stdout
        bulunan = cikti.split("@@")[1].split(":") if cikti.count("@@") >= 2 else []
    except (OSError, subprocess.SubprocessError):
        pass
    bilinen = [ev / ".local/bin", ev / ".opencode/bin", ev / ".bun/bin", ev / ".npm-global/bin", ev / ".volta/bin", "/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin"]
    simdiki = os.environ.get("PATH", "").split(":")
    os.environ["PATH"] = ":".join(dict.fromkeys(filter(None, [*simdiki, *bulunan, *(str(b) for b in bilinen if Path(b).is_dir())])))


def klasor_sor():
    """Tarayıcı sürümünün klasör penceresi. Vazgeçilirse boş döner."""
    if MAC:
        sonuc = _calistir(["osascript", "-e", 'tell application "System Events" to activate', "-e", 'POSIX path of (choose folder with prompt "Pixelharmonia")'])
        if sonuc.returncode and "-128" not in sonuc.stderr:  # -128: kullanıcı vazgeçti.
            raise ValueError(t("s.klasorPencere"))
        return sonuc.stdout.strip()
    adaylar = [[sys.executable, "-I", "-c", TK_PENCERE]] if not getattr(sys, "frozen", False) else []
    if os.name != "nt":
        adaylar = [[y, *ek] for ad, ek in (("zenity", ["--file-selection", "--directory", "--title=Pixelharmonia"]),
                                          ("kdialog", ["--getexistingdirectory", str(Path.home())])) if (y := shutil.which(ad))] + adaylar
    for args in adaylar:
        sonuc = _calistir(args)
        if not sonuc.returncode or (args[0].endswith(("zenity", "kdialog")) and sonuc.returncode == 1 and not sonuc.stdout.strip() and "display" not in sonuc.stderr.lower()):
            return sonuc.stdout.strip()
    raise ValueError(t("s.klasorPencere"))


def uyar(metin):
    if os.name == "nt":
        import ctypes
        ctypes.windll.user32.MessageBoxW(None, metin, "Pixelharmonia", 0x40)
        return
    print(metin, file=sys.stderr)
    kutu = ["osascript", "-e", "on run a", "-e", 'display dialog (item 1 of a) with title "Pixelharmonia" buttons {"OK"} default button 1', "-e", "end run", metin] if MAC else \
        next(([y, *ek, metin] for ad, ek in (("zenity", ["--info", "--title=Pixelharmonia", "--text"]), ("kdialog", ["--msgbox"])) if (y := shutil.which(ad))), None)
    if kutu:
        try:
            _calistir(kutu, 60)
        except (OSError, subprocess.SubprocessError):
            pass
