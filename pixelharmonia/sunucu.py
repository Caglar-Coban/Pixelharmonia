"""Yalnız bu bilgisayardan ulaşılan sunucu. Her açılışta yeni bir anahtar üretir; anahtarsız istek reddedilir."""
from contextlib import suppress
import hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import queue
import secrets
import socket
import subprocess
import sys

WEB = Path(__file__).resolve().parents[1] / "web" / "dist"
TURLER = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
          ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml"}
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; "
       "connect-src 'self'; media-src blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
PORT = 47613  # Sabit: tarayıcı şarkıları ve ayarları adrese göre saklar.
EN_COK_BAYT = 1_000_000
KLASOR_PENCERESI = ("import tkinter as t;from tkinter import filedialog as f;r=t.Tk();r.withdraw();r.attributes('-topmost',1);"
                    "import sys;sys.stdout.reconfigure(encoding='utf-8');print(f.askdirectory(title='Pixelharmonia: proje klasörü'))")


def klasor_sor():
    sonuc = subprocess.run([sys.executable, "-I", "-c", KLASOR_PENCERESI], capture_output=True, encoding="utf-8", timeout=600,
                           creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if sonuc.returncode:
        raise ValueError("Klasör penceresi açılamadı. Klasörün yolunu elle yaz.")
    return sonuc.stdout.strip()


class _Sunucu(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = os.name != "nt"  # Windows'ta bu ayar iki programın aynı portu paylaşmasına yol açar.

    def server_bind(self):
        if os.name == "nt":
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def _baglan(port, istek):
    for aday in dict.fromkeys((port, 0)):
        try:
            return _Sunucu(("127.0.0.1", aday), istek)
        except OSError:
            if not aday:
                raise


def sunucu_kur(konser, port=0, anahtar=None, klasor_sor=klasor_sor):
    anahtar = anahtar or secrets.token_urlsafe(24)

    class Istek(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def _basla(self, kod, tur, uzunluk=None):
            self.send_response(kod)
            for ad, deger in (("Content-Type", tur), ("Cache-Control", "no-store"), ("X-Content-Type-Options", "nosniff"),
                              ("Referrer-Policy", "no-referrer"), ("Content-Security-Policy", CSP)):
                self.send_header(ad, deger)
            if uzunluk is not None:
                self.send_header("Content-Length", str(uzunluk))
            self.end_headers()

        def _json(self, veri, kod=200):
            govde = json.dumps(veri, ensure_ascii=False).encode("utf-8", "replace")
            self._basla(kod, "application/json", len(govde))
            self.wfile.write(govde)

        def _yerel(self):
            """Başka bir sitenin bu sunucuya istek atmasını (DNS yönlendirme dahil) engeller."""
            adresler = {f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"}
            kaynak = self.headers.get("Origin")
            return self.headers.get("Host") in adresler and (kaynak is None or kaynak.removeprefix("http://") in adresler)

        def _izinli(self):
            if self._yerel() and hmac.compare_digest(self.headers.get("X-Anahtar", "").encode(), anahtar.encode()):
                return True
            # Okunmamış gövdeyle kapanan bağlantıyı Windows sıfırlar ve yanıt karşıya ulaşmayabilir; gövde okunup atılır.
            with suppress(OSError, ValueError):
                self.connection.settimeout(2)
                self.rfile.read(max(0, min(int(self.headers.get("Content-Length") or 0), EN_COK_BAYT)))
            self._json({"hata": "İzin yok. Pixelharmonia'yı yeniden aç."}, 403)
            return False

        def do_GET(self):
            yol = self.path.partition("?")[0]
            if yol.startswith("/api/"):
                if self._izinli():
                    self._olaylar() if yol == "/api/olay" else self._json({"hata": "Yok"}, 404)
                return
            dosya = (WEB / (yol.lstrip("/") or "index.html")).resolve()
            if not self._yerel() or not dosya.is_relative_to(WEB) or not dosya.is_file() or dosya.suffix not in TURLER:
                return self._json({"hata": "Yok"}, 404)
            govde = dosya.read_bytes()
            self._basla(200, TURLER[dosya.suffix], len(govde))
            self.wfile.write(govde)

        def _olaylar(self):
            kuyruk = konser.yayin.abone()
            try:
                self._basla(200, "application/x-ndjson")
                olay = {"tip": "durum", **konser.durum()}
                while True:
                    self.wfile.write(json.dumps(olay, ensure_ascii=False).encode("utf-8", "replace") + b"\n")
                    self.wfile.flush()
                    try:
                        olay = kuyruk.get(timeout=10)
                    except queue.Empty:
                        olay = {"tip": "nabiz"}
            except OSError:
                pass  # Pencere kapandı.
            finally:
                konser.yayin.ayril(kuyruk)

        def do_POST(self):
            if not self._izinli():
                return
            try:
                uzunluk = int(self.headers.get("Content-Length") or 0)
                if not 0 <= uzunluk <= EN_COK_BAYT:
                    raise ValueError("İstek çok büyük.")
                veri = json.loads(self.rfile.read(uzunluk) or b"{}")
                if not isinstance(veri, dict):
                    raise ValueError("İstek bir JSON nesnesi olmalı.")
                yol, ek = self.path, {}
                if yol == "/api/rol":
                    konser.rol_ver(veri.get("rol"), veri.get("provider"), veri.get("model"), veri.get("effort"))
                elif yol == "/api/mesaj":
                    konser.mesaj(str(veri.get("metin", "")))
                elif yol == "/api/durdur":
                    konser.durdur()
                elif yol == "/api/yeni":
                    konser.yeni_konser()
                elif yol == "/api/katalog":
                    konser.katalogu_yenile()
                elif yol == "/api/koro":
                    ek["not"] = konser.koro(veri.get("is"), veri.get("ad", ""))
                elif yol == "/api/ayar":
                    konser.ayarla(veri.get("yazma"), veri.get("sef_doldur"))
                elif yol == "/api/degisiklik":
                    if veri.get("is") not in ("fark", "uygula", "vazgec", "geri-al"):
                        raise ValueError("Bilinmeyen istek.")
                    ek["fark"] = konser.degisiklik(veri["is"], veri.get("yol"), None if veri.get("yollar") is None else [str(y) for y in veri["yollar"]])
                elif yol == "/api/onay":
                    konser.onayla(veri.get("id"), veri.get("karar"))
                elif yol == "/api/kullanim":
                    ek = konser.kullanim(30 if veri.get("gun") == 30 else 7, bool(veri.get("yenile")))
                elif yol == "/api/proje":
                    konser.proje_sec(str(veri.get("yol", "")))
                elif yol == "/api/proje-sor":
                    if secilen := klasor_sor():
                        konser.proje_sec(secilen)
                    ek["secildi"] = bool(secilen)
                else:
                    return self._json({"hata": "Yok"}, 404)
                self._json({"tamam": True, **ek})
            except (ValueError, OSError, RuntimeError, subprocess.SubprocessError) as hata:
                self._json({"hata": str(hata)}, 400)

    sunucu = _baglan(port, Istek)
    return sunucu, f"http://127.0.0.1:{sunucu.server_port}/#{anahtar}"
