import os
from pathlib import Path
import subprocess
import sys
import time
import unittest

from pixelharmonia import kopya, kullanim
from pixelharmonia.konser import Konser
from tests.test_konser import Temel

GERI = [("chief", "bitti")]


def git(klasor, *args):
    subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=klasor, check=True, capture_output=True)


class Yazma(Temel):
    def setUp(self):
        super().setUp()
        self.proje = self.yol / "proje"
        (self.proje / "src").mkdir(parents=True)
        (self.proje / "src" / "a.py").write_bytes(b"x = 1\r\ny = 2\r\n")
        (self.proje / "sil.txt").write_text("sil")
        (self.proje / ".gitignore").write_text("gizli.env\n")
        (self.proje / "gizli.env").write_text("SIFRE")
        git(self.proje, "init", "-q")
        git(self.proje, "add", ".")
        git(self.proje, "commit", "-qm", "a")
        (self.proje / "yeni_not.txt").write_text("commit edilmemiş")

    def yazan(self, *roller, arac="claude", **ek):
        k = self.hazir(*roller, **ek)
        k.proje_sec(str(self.proje))
        k.ayarla(yazma=True)
        self.addCleanup(lambda: kopya.sil(k.kopya_kok))
        return k

    def test_kopyada_yazilir_uygulaninca_gecer_geri_alinir(self):
        k = self.yazan()
        kl = k.kopya.klasor
        self.assertTrue((kl / "yeni_not.txt").exists())
        self.assertFalse((kl / "gizli.env").exists(), "git'in yok saydığı dosya kopyalanmaz")
        (kl / "src" / "a.py").write_bytes(b"x = 9\r\ny = 2\r\n")
        (kl / "sil.txt").unlink()
        (kl / "b.bin").write_bytes(b"\0\1")
        k._olc()
        self.assertEqual([(d["yol"], d["tur"]) for d in k.degisen], [("b.bin", "new"), ("sil.txt", "deleted"), ("src/a.py", "changed")])
        self.assertEqual((self.proje / "src" / "a.py").read_bytes(), b"x = 1\r\ny = 2\r\n")
        self.assertIn("-x = 1", k.degisiklik("fark", "src/a.py"))
        k.degisiklik("uygula")
        self.assertEqual((self.proje / "src" / "a.py").read_bytes(), b"x = 9\r\ny = 2\r\n")
        self.assertFalse((self.proje / "sil.txt").exists())
        self.assertEqual(k.degisen, [])
        k.degisiklik("geri-al")
        self.assertEqual((self.proje / "src" / "a.py").read_bytes(), b"x = 1\r\ny = 2\r\n")
        self.assertEqual((self.proje / "sil.txt").read_text(), "sil")
        self.assertFalse((self.proje / "b.bin").exists())
        self.assertEqual(len(k.degisen), 3)
        k.degisiklik("vazgec")
        self.assertEqual(k.degisen, [])

    def test_yalniz_secilen_dosya_uygulanir(self):
        k = self.yazan()
        for ad in ("bir.txt", "iki.txt"):
            (k.kopya.klasor / ad).write_text(ad)
        k.degisiklik("uygula", yollar=["bir.txt", "../kacak"])
        self.assertEqual(((self.proje / "bir.txt").exists(), (self.proje / "iki.txt").exists()), (True, False))
        self.assertEqual([d["yol"] for d in k.degisen], ["iki.txt"])

    def test_kullanicinin_degistirdigi_dosyanin_uzerine_yazmaz(self):
        k = self.yazan()
        (k.kopya.klasor / "src" / "a.py").write_text("ajan")
        (k.kopya.klasor / "sil.txt").write_text("ajan")
        (self.proje / "src" / "a.py").write_text("kullanici")
        with self.assertRaisesRegex(ValueError, "src/a.py"):
            k.degisiklik("uygula")
        self.assertEqual((self.proje / "src" / "a.py").read_text(), "kullanici")
        self.assertEqual((self.proje / "sil.txt").read_text(), "sil", "hiçbiri yarım uygulanmaz")

    def test_kullanicinin_yeni_degisikligi_kopyaya_gelir(self):
        k = self.yazan()
        (self.proje / "src" / "a.py").write_text("yeni hal")
        self.yanitlar = {"chief": ["tamam"]}
        k.mesaj("x")
        self.bekle(k)
        self.assertEqual((k.kopya.klasor / "src" / "a.py").read_text(), "yeni hal")
        self.assertEqual(k.degisen, [])

    def test_kopyadaki_git_ayari_calistirilmaz(self):
        k = self.yazan()
        iz = self.yol / "calisti"
        with open(k.kopya.agac / ".git" / "config", "a") as f:
            f.write(f'[core]\n\tfsmonitor = "echo x > {iz.as_posix()}"\n')
        (k.kopya.klasor / "z.txt").write_text("z")
        k._olc()
        self.assertEqual([d["yol"] for d in k.degisen], ["z.txt"])
        self.assertFalse(iz.exists())

    def test_git_olmayan_klasor_ve_bekleyen_degisiklik(self):
        k = self.hazir()
        with self.assertRaisesRegex(ValueError, "git deposu"):
            k.ayarla(yazma=True)
        self.assertFalse(k.yazma)
        k = self.yazan()
        (k.kopya.klasor / "z.txt").write_text("z")
        k._olc()
        for hareket in (lambda: k.ayarla(yazma=False), k.yeni_konser, lambda: k.proje_sec(self.klasor.name)):
            with self.assertRaisesRegex(ValueError, "Uygulanmamış"):
                hareket()

    @unittest.skipIf(os.name == "nt", "Linux ve macOS")
    def test_dosya_izinleri_korunur(self):
        k = self.yazan()
        kl = k.kopya.klasor
        kopya.bloklari_yaz('<file path="duz.txt">\nx\n</file>', kl)
        (kl / "betik.sh").write_text("#!/bin/sh\n")
        (kl / "betik.sh").chmod(0o755)
        k._olc()
        k.degisiklik("uygula")
        self.assertEqual((self.proje / "duz.txt").stat().st_mode & 0o777, kopya.YENI_KIP)
        self.assertEqual((self.proje / "betik.sh").stat().st_mode & 0o777, 0o755)

    def test_yollar(self):
        for yol in ("../x", "a/../../x", "/x", "C:/x", "C:x", ".git/config", "a/.GIT/x", "git~1/config", ".git./config", "a:b", "", "..\\x", "a /b"):
            with self.assertRaises(ValueError, msg=yol):
                kopya.guvenli_yol(self.proje, yol)
        self.assertEqual(kopya.guvenli_yol(self.proje, "src\\a.py"), self.proje / "src" / "a.py")

    def test_bloklar(self):
        yanit = ('Yaptım.\n<file path="yeni/k.py">\nprint("<edit>")\n</file>\n<edit path="src/a.py">\n<old>\ny = 2\n</old>\n<new>\ny = 3\nz = 4\n</new>\n</edit>\n'
                 '<file path="../kacak.txt">\nx\n</file>\n<edit path="src/a.py">\n<old>\nyok\n</old>\n<new>\nx\n</new>\n</edit>')
        temiz, yazilan, hatalar = kopya.bloklari_yaz(yanit, self.proje)
        self.assertEqual((self.proje / "yeni" / "k.py").read_text(), 'print("<edit>")\n')
        self.assertEqual((self.proje / "src" / "a.py").read_bytes(), b"x = 1\r\ny = 3\r\nz = 4\r\n")
        self.assertEqual((yazilan, len(hatalar)), (["yeni/k.py", "src/a.py"], 2))
        self.assertFalse((self.yol / "kacak.txt").exists())
        self.assertNotIn("<file", temiz)

    def test_gorsel_yalniz_izinli_klasorden(self):
        beyin = self.yol / "brain"
        beyin.mkdir()
        (beyin / "elma.png").write_bytes(b"p")
        (self.yol / "ozel.png").write_bytes(b"p")
        metin = f"[e]({(beyin / 'elma.png').as_uri()}) ve `{self.yol / 'ozel.png'}`"
        self.assertEqual(kopya.gorselleri_al(metin, self.proje, beyin), ["images/elma.png"])

    def test_yazan_is_olculur_ve_sefe_doner(self):
        def calistir(gorev, klasor, metin, oturum):
            self.gelen.append((gorev, metin))
            oturum.id = "s"
            if gorev["role"] == "chief":
                return "bitti" if "<result role" in metin else '<delegate role="execution" write="true">\nyaz\n</delegate>'
            (klasor / "src" / "a.py").write_text("yazdim")
            return "yaptım"
        k = self.yazan("execution", calistir=calistir)
        k.mesaj("x")
        self.bekle(k)
        self.assertIn("src/a.py (changed", self.gelen[-1][1])
        self.assertTrue(self.gelen[1][0]["write"])
        self.assertEqual((self.proje / "src" / "a.py").read_bytes(), b"x = 1\r\ny = 2\r\n")

    def test_izin_kapaliyken_yazan_is_ve_komut_reddedilir(self):
        k = self.hazir("execution")
        self.yanitlar = {"chief": ['<delegate role="execution" write="true">\ny\n</delegate>\n<run>echo x</run>', "peki"]}
        k.mesaj("x")
        self.bekle(k)
        self.assertEqual(self.gelen[-1][1].lower().count("write access is off"), 2)
        self.assertEqual([g["role"] for g, _ in self.gelen], ["chief", "chief"])

    def onay_bekle(self, k):
        son = time.time() + 5
        while not k.onay and time.time() < son:
            time.sleep(.01)
        self.assertTrue(k.onay)
        return k.onay

    def test_komut_onaysiz_calismaz(self):
        k = self.yazan()
        komut = f'& "{sys.executable}" -c "print(6*7)"' if os.name == "nt" else f"{sys.executable} -c 'print(6*7)'"
        self.yanitlar = {"chief": [f"<run>{komut}</run>", f"<run>{komut}</run>", "<run>echo yok > r.txt</run>", "bitti"]}
        k.mesaj("x")
        o = self.onay_bekle(k)
        self.assertEqual(o["komut"], komut)
        with self.assertRaises(ValueError):
            k.onayla(o["id"] + 99, "izin")
        k.onayla(o["id"], "hep")
        son = time.time() + 15
        while not (k.onay and k.onay["komut"] != komut) and time.time() < son:
            time.sleep(.02)
        k.onayla(k.onay["id"], "red")
        self.bekle(k, 10)
        self.assertIn("Exit code 0\n42", self.gelen[1][1])
        self.assertIn("Exit code 0\n42", self.gelen[2][1], "hep izin verilen aynı komut yeniden sorulmaz")
        self.assertIn("did not allow", self.gelen[3][1])
        self.assertFalse((k.kopya.klasor / "r.txt").exists())

    def test_onay_beklerken_durdurulur(self):
        k = self.yazan()
        self.yanitlar = {"chief": ["<run>echo x</run>", "olmamalı"]}
        k.mesaj("x")
        self.onay_bekle(k)
        k.durdur()
        self.bekle(k)
        self.assertEqual((len(self.gelen), k.mesajlar[-1]["kim"], k.onay), (1, "bilgi", None))


class Korolar(Temel):
    def test_kaydet_ac_sil_ve_saklanir(self):
        k = self.hazir("research", "testing")
        k.ayarla(sef_doldur=False)
        k.koro("kaydet", " Benim korom ")
        k.rol_ver("research")
        k.ayarla(sef_doldur=True)
        self.assertEqual(k.koro("ac", "Benim korom"), "")
        self.assertEqual((set(k.roller), k.sef_doldur), ({"chief", "research", "testing"}, False))
        self.assertIn("Benim korom", self.konser().korolar)
        k.korolar["Benim korom"]["roller"]["testing"]["model"] = "eski-model"
        self.assertIn("boş bırakıldı", k.koro("ac", "Benim korom"))
        self.assertNotIn("testing", k.roller)
        k.koro("sil", "Benim korom")
        self.assertEqual(self.konser().korolar, {})
        for is_, ad in (("ac", "yok"), ("kaydet", " "), ("baska", "yok")):
            with self.assertRaises(ValueError):
                k.koro(is_, ad)

    def test_izin_yoksa_sef_dolduramaz(self):
        k = self.hazir()
        k.ayarla(sef_doldur=False)
        self.yanitlar = {"chief": ['<invite role="testing" model="opus"/>', "peki"]}
        k.mesaj("x")
        self.bekle(k)
        self.assertNotIn("testing", k.roller)
        self.assertIn("has not allowed", self.gelen[-1][1])
        self.assertNotIn("<invite", self.gelen[0][1])

    def test_yeni_sef_konusmayi_ogrenir(self):
        k = self.hazir()
        self.yanitlar = {"chief": ["ilk yanıt", "ikinci"]}
        k.mesaj("ilk soru")
        self.bekle(k)
        k.rol_ver("chief", "claude", "opus", "high")
        k.mesaj("devam")
        self.bekle(k)
        self.assertIn("User: ilk soru", self.gelen[-1][1])
        self.assertIn("Chief: ilk yanıt", self.gelen[-1][1])


class Kullanim(Temel):
    def test_harcama_toplanir(self):
        def calistir(gorev, proje, metin, oturum):
            oturum.id = "s"
            oturum.spend(input=10, cached=5, output=3)
            return "bitti"
        k = self.hazir(calistir=calistir)
        for _ in range(2):
            k.mesaj("gizli metin")
            self.bekle(k)
        satir = kullanim.ozet(k.harcama, 7)[0]
        self.assertEqual((satir["rol"], satir["mesaj"], satir["input"], satir["output"]), ("chief", 2, 20, 6))
        self.assertNotIn("gizli", k.harcama.read_text(encoding="utf-8"))

    def test_claude_kota_metni(self):
        metin = "Current session: 76% used · 4h 30m of 5h · resets Dec 25, 4pm (Europe/Istanbul)\nCurrent week (all models): 46% used · day 5 of 7 · resets Dec 28, 9:30am (Europe/Istanbul)"
        self.assertEqual([(a, u) for a, _, u, _ in kullanim.CLAUDE.findall(metin)], [("session", "76"), ("week", "46")])
        self.assertEqual([time.localtime(kullanim._claude_yenilenme(y))[2:5] for *_, y in kullanim.CLAUDE.findall(metin)], [(25, 16, 0), (28, 9, 30)])


if __name__ == "__main__":
    unittest.main()
