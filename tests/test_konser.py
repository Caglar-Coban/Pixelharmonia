import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock
import urllib.error
import urllib.request

from pixelharmonia import dil, konser as konser_modulu, ortam, sunucu
from pixelharmonia.engine import providers
from pixelharmonia.konser import Konser

ARAC = {"saglayici": "claude", "ad": "Claude Code", "kurulu": True, "neden": "", "modeller": [
    {"aile": "opus", "ad": "Opus", "secenekler": [{"efor": "", "model": "opus"}, {"efor": "high", "model": "opus", "effort": "high"}]}]}
KOD = {"saglayici": "opencode", "ad": "OpenCode", "kurulu": True, "neden": "", "modeller": [
    {"aile": "a/b", "ad": "B", "secenekler": [{"efor": "", "model": "a/b"}]}]}


class Temel(unittest.TestCase):
    def setUp(self):
        self.klasor = tempfile.TemporaryDirectory()
        self.addCleanup(self.klasor.cleanup)
        self.addCleanup(providers.resume)
        self.yol, self.gelen, self.yanitlar = Path(self.klasor.name).resolve(), [], {}
        yama = mock.patch.object(dil, "sistem_dili", lambda: "tr")
        yama.start()
        self.addCleanup(yama.stop)

    def konser(self, calistir=None):
        def sahte(gorev, proje, metin, oturum):
            self.gelen.append((gorev, metin))
            oturum.id = oturum.id or "o-" + gorev["role"]
            yanit = self.yanitlar[gorev["role"]].pop(0)
            if isinstance(yanit, Exception):
                raise yanit
            return yanit
        k = Konser(self.yol / "k.json", katalog=lambda s: {"claude": ARAC, "opencode": KOD}.get(s, {"saglayici": s, "ad": s, "kurulu": False, "neden": "yok", "modeller": []}),
                   calistir=calistir or sahte)
        k.katalogu_yenile()
        return k

    def hazir(self, *roller, **ek):
        k = self.konser(**ek)
        k.proje_sec(self.klasor.name)
        for rol in ("chief", *roller):
            k.rol_ver(rol, "claude", "opus")
        return k

    def bekle(self, k, sure=5):
        son = time.time() + sure
        while k.calisiyor and time.time() < son:
            time.sleep(.01)
        self.assertFalse(k.calisiyor, "konser bitmedi")


class Katalog(Temel):
    def test_yavas_arac_digerlerini_bekletmez_ve_liste_saklanir(self):
        birak = threading.Event()

        def oku(s):
            if s == "antigravity":
                birak.wait(5)
            return ARAC if s == "claude" else {"saglayici": s, "ad": s, "kurulu": False, "neden": "yok", "modeller": []}
        k = Konser(self.yol / "k.json", katalog=oku)
        is_ = threading.Thread(target=k.katalogu_yenile)
        is_.start()
        son = time.time() + 4
        while not k._secenek_bul("claude", "opus") and time.time() < son:
            time.sleep(.01)
        self.assertTrue(k._secenek_bul("claude", "opus"))
        self.assertTrue(next(a for a in k.katalog if a["saglayici"] == "antigravity")["araniyor"])
        birak.set()
        is_.join()
        self.assertTrue(Konser(self.yol / "k.json", katalog=oku)._secenek_bul("claude", "opus"), "sonraki açılışta hazır")


class ModelAdlari(unittest.TestCase):
    def test_surum_araclarin_kendi_yanitindan_gelir(self):
        def yanit(komut, **_):
            model = komut[komut.index("--model") + 1]
            if model == "sonnet":
                raise RuntimeError("zaman aşımı")
            return subprocess.CompletedProcess(komut, 0, {"opus": "Current model: `Opus 5.6 (default)`\n"}.get(model, "Current model: `Opus 5.6`\n"), "")
        with mock.patch.multiple(konser_modulu.providers, _executable=lambda s: s, _invoke=yanit), mock.patch.dict(konser_modulu._claude_adlari, clear=True):
            self.assertEqual([m["ad"] for m in konser_modulu.katalog_oku("claude")["modeller"]], ["Fable", "Opus 5.6", "Sonnet", "Haiku"])

    def test_gemini_surumu_model_kimliginden_eklenir(self):
        liste = "gemini-4-neon-low\tGemini Neon (Low)\ngemini-helium-low\tGemini Helium (Low)\nclaude-opus-5-5-low\tClaude Opus 5.5 (Low)\n"
        with mock.patch.multiple(konser_modulu.providers, _executable=lambda s: s, _antigravity_models=lambda *_: liste):
            self.assertEqual([m["ad"] for m in konser_modulu.katalog_oku("antigravity")["modeller"]], ["Gemini 4 Neon", "Gemini Helium", "Claude Opus 5.5"])


class SefDongusu(Temel):
    def test_isi_dagitir_ve_son_yaniti_gosterir(self):
        k = self.hazir("research", "reasoning")
        self.yanitlar = {"chief": ['Başlıyorum.\n<delegate role="research">\nkaynak bul\n</delegate>\n<delegate role="reasoning">\ntart\n</delegate>', "Bitti."],
                         "research": ["kaynak A"], "reasoning": ["B daha iyi"]}
        k.mesaj("araştır")
        self.bekle(k)
        self.assertEqual([(m["kim"], m["metin"]) for m in k.mesajlar], [("kullanici", "araştır"), ("sef-ara", "Başlıyorum."), ("sef", "Bitti.")])
        son = [m for g, m in self.gelen if g["role"] == "chief"][-1]
        self.assertIn('<result role="research">\nkaynak A', son)
        self.assertIn("B daha iyi", son)
        self.assertTrue(all(i["durum"] == "bitti" and i["bit"] >= i["bas"] for i in k.isler))
        self.assertTrue(all(g["write"] is False for g, _ in self.gelen))

    def test_acilis_yalniz_ilk_mesajda_gider(self):
        k = self.hazir()
        self.yanitlar = {"chief": ["bir", "iki"]}
        for metin in ("m1", "m2"):
            k.mesaj(metin)
            self.bekle(k)
        self.assertIn("You are the Chief of Pixelharmonia", self.gelen[0][1])
        self.assertEqual(self.gelen[1][1], "m2")

    def test_sef_bos_koltuga_grup_cagirir(self):
        k = self.hazir()
        self.yanitlar = {"chief": ['<invite role="testing" model="opus"/>\n<delegate role="testing">\nbak\n</delegate>', "tamam"], "testing": ["eksik yok"]}
        k.mesaj("test et")
        self.bekle(k)
        self.assertEqual(k.roller["testing"]["kim"], "şef")
        self.assertIn("eksik yok", self.gelen[-1][1])

    def test_sef_kullanicinin_secimini_degistiremez_ve_uydurma_model_cagiramaz(self):
        k = self.hazir("testing")
        self.yanitlar = {"chief": ['<invite role="testing" model="opus"/>\n<invite role="research" model="yok-boyle"/>', "peki"]}
        k.mesaj("x")
        self.bekle(k)
        self.assertEqual(k.roller["testing"]["kim"], "kullanıcı")
        self.assertNotIn("research", k.roller)
        self.assertEqual(self.gelen[-1][1].count('status="error"'), 2)

    def test_grup_hatasi_sefe_doner_konser_surer(self):
        k = self.hazir("research")
        self.yanitlar = {"chief": ['<delegate role="research">\na\n</delegate>', "sonuç alınamadı"], "research": [RuntimeError("kota doldu")]}
        k.mesaj("x")
        self.bekle(k)
        self.assertIn("kota doldu", self.gelen[-1][1])
        self.assertEqual(k.mesajlar[-1]["kim"], "sef")
        self.assertEqual([i["durum"] for i in k.isler if i["rol"] == "research"], ["hata"])

    def test_ters_tirnakli_blok_taninir(self):
        for blok in ('`<delegate role="research">\na\n</delegate>`', '```xml\n<delegate role="research">\na\n</delegate>\n```'):
            k = self.hazir("research")
            self.yanitlar = {"chief": [blok, "bitti"], "research": ["r"]}
            k.mesaj("x")
            self.bekle(k)
            self.assertEqual([(m["kim"], m["metin"]) for m in k.mesajlar], [("kullanici", "x"), ("sef", "bitti")], blok)

    def test_tur_siniri_var(self):
        k = self.hazir("research")
        self.yanitlar = {"chief": ['<delegate role="research">\na\n</delegate>'] * 50, "research": ["r"] * 50}
        k.mesaj("x")
        self.bekle(k)
        self.assertEqual(sum(g["role"] == "chief" for g, _ in self.gelen), 13)
        self.assertEqual(k.mesajlar[-1]["kim"], "sef")

    def test_en_cok_uc_grup_ayni_anda(self):
        kilit, simdi, en_cok = threading.Lock(), [0], [0]

        def calistir(gorev, proje, metin, oturum):
            if gorev["role"] == "chief":
                if oturum.id:
                    return "bitti"
                oturum.id = "s"
                return "\n".join(f'<delegate role="{r}">\nx\n</delegate>' for r in ("execution", "reasoning", "research", "debugging", "testing"))
            with kilit:
                simdi[0] += 1
                en_cok[0] = max(en_cok[0], simdi[0])
            time.sleep(.05)
            with kilit:
                simdi[0] -= 1
            return "r"
        k = self.hazir("execution", "reasoning", "research", "debugging", "testing", calistir=calistir)
        k.mesaj("x")
        self.bekle(k)
        self.assertEqual(en_cok[0], 3)


class Koltuklar(Temel):
    def test_gecersiz_koltuklar(self):
        k = self.konser()
        for rol, arac, model in (("image_generation", "claude", "opus"), ("computer_use", "claude", "opus"), ("research", "opencode", "a/b"),
                                 ("yok", "claude", "opus"), ("chief", "claude", "--model"), ("chief", "codex", "opus")):
            with self.assertRaises(ValueError, msg=(rol, arac, model)):
                k.rol_ver(rol, arac, model)
        k.rol_ver("execution", "opencode", "a/b")

    def test_secimler_saklanir(self):
        k = self.hazir("research")
        k.rol_ver("research", "claude", "opus", "high")
        yeni = self.konser()
        self.assertEqual(yeni.roller["research"]["effort"], "high")
        self.assertEqual(yeni.proje, Path(self.klasor.name).resolve())

    def test_sefsiz_ve_projesiz_mesaj_reddedilir(self):
        k = self.konser()
        with self.assertRaisesRegex(ValueError, "şef"):
            k.mesaj("x")
        k.rol_ver("chief", "claude", "opus")
        with self.assertRaisesRegex(ValueError, "proje"):
            k.mesaj("x")

    def test_calisirken_ikinci_mesaj_ve_sef_degisimi_reddedilir(self):
        birak = threading.Event()
        k = self.hazir(calistir=lambda *_: (birak.wait(5), "bitti")[1])
        k.mesaj("x")
        for hareket in (lambda: k.mesaj("y"), lambda: k.rol_ver("chief"), k.yeni_konser, lambda: k.proje_sec(self.klasor.name)):
            with self.assertRaises(ValueError):
                hareket()
        birak.set()
        self.bekle(k)


class Motor(Temel):
    def test_durdur_alt_surecleri_de_kapatir_ve_yeniden_baslar(self):
        iz = self.yol / "iz.txt"
        cocuk = f"import time\nwhile True:\n open({str(iz)!r},'a').write('x'); time.sleep(.05)"
        ata = f"import subprocess,sys; subprocess.run([sys.executable,'-c',{cocuk!r}])"
        k = self.hazir(calistir=lambda *_: providers._invoke([sys.executable, "-c", ata], timeout=20).stdout)
        k.mesaj("x")
        son = time.time() + 8
        while not iz.exists() and time.time() < son:
            time.sleep(.05)
        self.assertTrue(iz.exists())
        k.durdur()
        self.bekle(k, 10)
        self.assertEqual(k.mesajlar[-1]["kim"], "bilgi")
        time.sleep(.3)
        boy = iz.stat().st_size
        time.sleep(.4)
        self.assertEqual(iz.stat().st_size, boy, "alt süreç hâlâ yazıyor")
        providers.resume()
        self.assertEqual(providers._invoke([sys.executable, "-c", "print(1)"], timeout=20).stdout.strip(), "1")

    def test_kullanimdaki_gecici_klasor_hata_vermez(self):
        with providers._scratch(prefix="ph-") as klasor:
            surec = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(3)"], cwd=klasor)
        surec.wait()

    @unittest.skipUnless(sys.platform == "win32", "Windows")
    def test_cmd_sarmalayicisinin_arkasindaki_program(self):
        (self.yol / "bin").mkdir()
        (self.yol / "bin" / "arac.exe").write_bytes(b"")
        sarmal = self.yol / "arac.cmd"
        sarmal.write_text('@ECHO off\n"%dp0%\\bin\\arac.exe"   %*\n')
        self.assertEqual(providers._real_program(sarmal), self.yol / "bin" / "arac.exe")
        with self.assertRaisesRegex(RuntimeError, "çok uzun"):
            providers._invoke(["agy", "x" * 40000])


class Sunucu(Temel):
    def setUp(self):
        super().setUp()
        self.k = self.konser()
        self.s, adres = sunucu.sunucu_kur(self.k)
        self.adres, self.anahtar = adres.split("/#")
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        self.addCleanup(self.s.server_close)
        self.addCleanup(self.s.shutdown)

    def iste(self, yol, veri=None, **baslik):
        baslik = {ad.replace("_", "-"): deger for ad, deger in baslik.items()}
        istek = urllib.request.Request(self.adres + yol, None if veri is None else json.dumps(veri).encode(), baslik)
        try:
            with urllib.request.urlopen(istek, timeout=5) as y:
                return y.status, y.readline() if yol == "/api/olay" else y.read()
        except urllib.error.HTTPError as hata:
            return hata.code, hata.read()

    def test_anahtarsiz_ve_yabanci_istek_reddedilir(self):
        a = self.anahtar
        for baslik in ({}, {"X_Anahtar": "yanlis"}, {"X_Anahtar": "ş"}, {"X_Anahtar": a, "Origin": "http://kotu.example"}, {"X_Anahtar": a, "Host": "kotu.example"}):
            if baslik.get("X_Anahtar") == "ş":
                continue  # urllib latin-1 dışını gönderemez
            self.assertEqual(self.iste("/api/mesaj", {"metin": "x"}, **baslik)[0], 403, baslik)
            self.assertEqual(self.iste("/api/olay", **baslik)[0], 403, baslik)

    def test_rol_ve_hata(self):
        self.assertEqual(self.iste("/api/rol", {"rol": "chief", "provider": "claude", "model": "opus"}, X_Anahtar=self.anahtar)[0], 200)
        self.assertIn("chief", self.k.roller)
        kod, govde = self.iste("/api/mesaj", {"metin": "x"}, X_Anahtar=self.anahtar)
        self.assertEqual(kod, 400)
        self.assertIn("proje", json.loads(govde)["hata"])
        ilk = json.loads(self.iste("/api/olay", X_Anahtar=self.anahtar)[1])
        self.assertEqual((ilk["tip"], ilk["roller"]["chief"]["model"]), ("durum", "opus"))

    def test_dolu_port_paylasilmaz(self):
        ikinci, _ = sunucu.sunucu_kur(self.k, self.s.server_port)
        self.addCleanup(ikinci.server_close)
        self.assertNotEqual(ikinci.server_port, self.s.server_port)

    def test_web_klasorunun_disi_verilmez(self):
        for yol in ("/../package.json", "/%2e%2e/package.json", "/..\\package.json", "/C:/Windows/win.ini"):
            self.assertEqual(self.iste(yol)[0], 404, yol)


class Diller(Temel):
    def test_her_dil_tam_ve_yer_tutucular_ayni(self):
        ingilizce = dil.METINLER["en"]
        self.assertGreaterEqual(set(dil.METINLER), {"en", "tr", "de", "es", "fr", "pt", "ru", "ja", "ko", "zh"})
        for kod, metinler in dil.METINLER.items():
            self.assertEqual(set(metinler), set(ingilizce), kod)
            for anahtar, metin in metinler.items():
                self.assertTrue(metin.strip(), (kod, anahtar))
                self.assertEqual(sorted(re.findall(r"\{\w+\}", metin)), sorted(re.findall(r"\{\w+\}", ingilizce[anahtar])), (kod, anahtar))

    def test_koddaki_her_metin_tabloda_var(self):
        kok = Path(dil.__file__).parents[1]
        dosyalar = [*(kok / "pixelharmonia").rglob("*.py"), *(kok / "web" / "src").glob("*.js"), kok / "web" / "index.html"]
        metin = "\n".join(d.read_text(encoding="utf-8") for d in dosyalar)
        bulunan = set(re.findall(r"""\bt\(["']([a-z]+\.\w+)["']""", metin)) | set(re.findall(r'data-t\w?="([a-z]+\.\w+)"', metin))
        self.assertGreater(len(bulunan), 150)
        self.assertEqual(bulunan - set(dil.METINLER["en"]), set())
        birlesen = {f"kota.{a}" for a in ("grup", "mesaj", "girdi", "onbellek", "cikti", "sure")} | {"sohbet.hataSure", "sohbet.durduSure", "fark.new", "fark.changed", "fark.deleted"}
        kullanilmayan = {a for a in dil.METINLER["en"] if a not in metin and a not in birlesen and not a.startswith(("grup.", "calgi.", "efor."))}
        self.assertEqual(kullanilmayan, set())

    def test_secim_saklanir_ve_otomatik_dil_onu_ezmez(self):
        k = self.konser()
        self.assertIsNone(k.dil)
        k.dil_sec("de", otomatik=True)
        self.assertEqual((k.dil, dil.secili()), (None, "de"))
        k.dil_sec("en")
        k.dil_sec("fr", otomatik=True)
        self.assertEqual(dil.secili(), "en")
        with self.assertRaisesRegex(ValueError, "Chief"):
            k.proje_sec(self.klasor.name)
            k.mesaj("x")
        self.assertEqual(self.konser().dil, "en")
        with self.assertRaises(ValueError):
            k.dil_sec("../x")


@unittest.skipIf(sys.platform == "win32", "Linux ve macOS")
class Posix(Temel):
    def test_menuden_acilinca_kabugun_yolu_bulunur(self):
        kabuk = self.yol / "kabuk"
        kabuk.write_text('#!/bin/sh\nPATH=/ozel/yol:/usr/bin exec /bin/sh -c "$2"\n')
        kabuk.chmod(0o755)
        with mock.patch.dict("os.environ", {"PATH": "/usr/bin", "SHELL": str(kabuk)}):
            ortam.yolu_tamamla()
            yollar = os.environ["PATH"].split(":")
        self.assertEqual(yollar[0], "/usr/bin")
        self.assertIn("/ozel/yol", yollar)
        self.assertEqual(len(yollar), len(set(yollar)))


if __name__ == "__main__":
    unittest.main()
