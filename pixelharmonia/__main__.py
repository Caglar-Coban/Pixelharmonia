import argparse
import sys
import threading
import webbrowser

from .engine import providers
from .konser import Konser
from .sunucu import PORT, WEB, sunucu_kur


def main():
    secenek = argparse.ArgumentParser(prog="pixelharmonia", description="Yapay zekâ ajanlarını bir orkestra gibi yönet.")
    secenek.add_argument("--port", type=int, default=PORT, help=f"Port (varsayılan: {PORT}; doluysa boş bir port)")
    secenek.add_argument("--tarayici-acma", action="store_true", help="Yalnız adresi yaz")
    secim = secenek.parse_args()
    if not (WEB / "index.html").is_file():
        sys.exit("Arayüz derlenmemiş. Önce web klasöründe: npm install && npm run build")
    konser = Konser()
    sunucu, adres = sunucu_kur(konser, secim.port)
    threading.Thread(target=konser.katalogu_yenile, daemon=True).start()
    print(f"Pixelharmonia açık: {adres}\nKapatmak için Ctrl+C", flush=True)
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
