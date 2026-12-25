"""Masaüstü penceresi. Aynı sunucuyu açar, arayüzü Windows'un kendi web görünümünde (WebView2) gösterir."""
import ctypes
import http.client
import os
import sys
import threading

import webview

from .engine import providers
from .konser import Konser
from .sunucu import PORT, sunucu_kur


def uyar(metin):
    if os.name == "nt":
        ctypes.windll.user32.MessageBoxW(None, metin, "Pixelharmonia", 0x40)
    else:
        print(metin)


def acik_mi():
    """Şarkılar ve ayarlar adrese bağlı saklanır; bu yüzden aynı anda tek pencere açılır."""
    try:
        baglanti = http.client.HTTPConnection("127.0.0.1", PORT, timeout=1)
        baglanti.request("GET", "/")
        return b"<title>Pixelharmonia</title>" in baglanti.getresponse().read(4000)
    except (OSError, http.client.HTTPException):
        return False


def main():
    if acik_mi():
        return uyar("Pixelharmonia zaten açık.")
    konser = Konser()
    pencere = None

    def klasor_sor():
        secilen = pencere.create_file_dialog(webview.FileDialog.FOLDER)
        return secilen[0] if secilen else ""

    sunucu, adres = sunucu_kur(konser, PORT, klasor_sor=klasor_sor)
    threading.Thread(target=sunucu.serve_forever, daemon=True).start()
    threading.Thread(target=konser.katalogu_yenile, daemon=True).start()
    pencere = webview.create_window("Pixelharmonia", adres, width=1440, height=900, min_size=(1000, 640), background_color="#0f0913", maximized=True)
    try:
        webview.start(private_mode=False, storage_path=str(konser.kayit.parent / "pencere"))
    finally:
        providers.cancel()
        sunucu.server_close()


if __name__ == "__main__":
    sys.exit(main())
