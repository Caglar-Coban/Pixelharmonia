"""Masaüstü penceresi. Aynı sunucuyu açar, arayüzü sistemin web görünümünde gösterir (Windows WebView2, macOS WebKit, Linux Qt)."""
import http.client
import json
import os
from pathlib import Path
import sys
import threading
import time

from . import dil, ortam
from .dil import t
from .engine import providers
from .konser import Konser
from .sunucu import PORT, sunucu_kur


def acik_mi():
    """Şarkılar ve ayarlar adrese bağlı saklanır; bu yüzden aynı anda tek pencere açılır."""
    try:
        baglanti = http.client.HTTPConnection("127.0.0.1", PORT, timeout=1)
        baglanti.request("GET", "/")
        return b"<title>Pixelharmonia</title>" in baglanti.getresponse().read(4000)
    except (OSError, http.client.HTTPException):
        return False


def _sina(pencere, konser, dosya):
    """`--self-test dosya`: gerçek pencerede arayüzü ve sesi dener, sonucu yazar, kapanır. Paketleri denetlemek için."""
    sonuc = {"hata": "arayüz açılmadı"}
    try:
        for _ in range(120):
            time.sleep(.5)
            # evaluate_js metni eval ile çalıştırır, sayfanın güvenlik kuralı da bunu Linux ve macOS'ta engeller.
            durum = pencere.run_js("document.documentElement.dataset.sina || (globalThis.sina && (globalThis.sina(), '')) || ''")
            if durum and durum != "...":
                sonuc = {**json.loads(durum), "sistem": sys.platform, "araclar": [a["saglayici"] for a in konser.katalog if a["kurulu"]]}
                break
    except Exception as hata:
        sonuc = {"hata": repr(hata)}
    Path(dosya).write_text(json.dumps(sonuc, ensure_ascii=False), encoding="utf-8")
    pencere.destroy()


def main():
    dil.sec(dil.sistem_dili())
    if acik_mi():
        return ortam.uyar(t("s.zatenAcik"))
    ortam.yolu_tamamla()
    sinama = sys.argv[2] if len(sys.argv) == 3 and sys.argv[1] == "--self-test" else None
    if sys.platform.startswith("linux"):
        os.environ.setdefault("QTWEBENGINE_CHROMIUM_FLAGS", "--autoplay-policy=no-user-gesture-required")
    import webview
    konser = Konser()
    pencere = None

    def klasor_sor():
        secilen = pencere.create_file_dialog(webview.FileDialog.FOLDER)
        return (secilen if isinstance(secilen, str) else secilen[0]) if secilen else ""

    sunucu, adres = sunucu_kur(konser, PORT, klasor_sor=klasor_sor)
    threading.Thread(target=sunucu.serve_forever, daemon=True).start()
    threading.Thread(target=konser.katalogu_yenile, daemon=True).start()
    pencere = webview.create_window("Pixelharmonia", adres, width=1440, height=900, min_size=(1000, 640), background_color="#0f0913", maximized=not sinama)
    try:
        webview.start(_sina if sinama else None, (pencere, konser, sinama) if sinama else None, private_mode=False,
                      storage_path=str(konser.kayit.parent / "pencere"), gui="qt" if sys.platform.startswith("linux") else None)
    finally:
        providers.cancel()
        sunucu.shutdown()
        sunucu.server_close()


if __name__ == "__main__":
    sys.exit(main())
