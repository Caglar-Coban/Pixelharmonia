import argparse
import sys
import threading
import webbrowser

from . import dil, ortam
from .dil import t
from .engine import providers
from .konser import Konser
from .sunucu import PORT, WEB, sunucu_kur


def main():
    dil.sec(dil.sistem_dili())
    secenek = argparse.ArgumentParser(prog="pixelharmonia", description="Run a team of AI coding agents like an orchestra.")
    secenek.add_argument("--port", type=int, default=PORT, help=f"port (default: {PORT}, or a free one if it is taken)")
    secenek.add_argument("--no-browser", "--tarayici-acma", dest="tarayici_acma", action="store_true", help="only print the address")
    secim = secenek.parse_args()
    if not (WEB / "index.html").is_file():
        sys.exit(t("s.derlenmemis"))
    ortam.yolu_tamamla()
    konser = Konser()
    sunucu, adres = sunucu_kur(konser, secim.port)
    threading.Thread(target=konser.katalogu_yenile, daemon=True).start()
    print(f"{t('s.acik', adres=adres)}\n{t('s.kapatmak')}", flush=True)
    if not secim.tarayici_acma:
        webbrowser.open(adres)
    try:
        sunucu.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        providers.cancel()
        sunucu.server_close()


main()
