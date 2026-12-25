"""Yazma izni açıkken ajanların çalıştığı proje kopyası.

Ajanlar projenin kendisine dokunmaz. Değişen dosyalar içerikten ölçülür, kullanıcı "Uygula" deyince projeye geçer.
Kopyanın içindeki .git ayarlarına güvenilmez: dosya listesi hep projenin kendi git kaydıyla alınır.
"""
import difflib
import hashlib
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import tempfile
import time

from .dil import t
from .engine import providers

EN_COK_DOSYA, EN_COK_BAYT, FARK_SINIRI = 40_000, 1_500_000_000, 400_000
DOSYA_BLOGU = re.compile(r'^[ \t]*<file\s+path="([^"\n]+)"\s*>[ \t]*\n(.*?)^[ \t]*</file>[ \t]*$', re.M | re.S)
DUZENLE_BLOGU = re.compile(r'^[ \t]*<edit\s+path="([^"\n]+)"\s*>\s*<old>[ \t]*\n(.*?)\n?[ \t]*</old>\s*<new>[ \t]*\n(.*?)\n?[ \t]*</new>\s*</edit>[ \t]*$', re.M | re.S)
GORSEL = re.compile(r"[A-Za-z]:[\\/][^\n`\"<>|*?()\[\]]+?\.(?:png|jpe?g|webp)|/[^\s`\"<>|*?()\[\]]+?\.(?:png|jpe?g|webp)", re.I)


def _git(*args, cwd):
    sonuc = providers._invoke([shutil.which("git") or "git", *args], cwd=cwd, timeout=120)
    if sonuc.returncode:
        raise ValueError(t("s.gitHata", detay=(sonuc.stderr or sonuc.stdout).strip()[:300]))
    return sonuc.stdout


def sil(klasor):
    def zorla(islev, yol, _):  # Git nesneleri salt okunurdur; Windows onları böyle silmez.
        try:
            os.chmod(yol, stat.S_IWRITE)
            islev(yol)
        except OSError:
            pass
    if os.path.isdir(klasor):
        shutil.rmtree(klasor, onerror=zorla)


def guvenli_yol(kok, yol):
    """Kök klasörün içinde, .git dışında kalan yol; değilse ValueError."""
    parca = PurePosixPath(str(yol).replace("\\", "/"))
    if not parca.parts or parca.is_absolute() or any(p == ".." or ":" in p or p != p.rstrip(". ") for p in parca.parts):
        raise ValueError(t("s.yolYasak", yol=yol))
    if any(p.lower() == ".git" or p.lower().startswith("git~") for p in parca.parts):
        raise ValueError(t("s.gitKlasoru", yol=yol))
    hedef = Path(kok).joinpath(*parca.parts)
    if hedef.is_symlink() or not hedef.parent.resolve().is_relative_to(Path(kok).resolve()):
        raise ValueError(t("s.yolDisari", yol=yol))
    return hedef


def _varsayilan_kip():
    maske = os.umask(0)
    os.umask(maske)
    return 0o666 & ~maske


YENI_KIP = _varsayilan_kip()  # Geçici dosya yalnız sahibine açık (0600) doğar; Linux ve Mac'te yeni dosya öyle kalmasın.


def _yaz(hedef, veri, kip=None):
    hedef.parent.mkdir(parents=True, exist_ok=True)
    kip = kip or (hedef.stat().st_mode if hedef.exists() else YENI_KIP)
    with tempfile.NamedTemporaryFile(dir=hedef.parent, prefix=".ph-", delete=False) as gecici:
        gecici.write(veri)
    os.chmod(gecici.name, stat.S_IMODE(kip))
    os.replace(gecici.name, hedef)


class Kopya:
    def __init__(self, proje, kok):
        self.kok = Path(kok)
        proje = Path(proje).resolve()
        try:
            self.ana = Path(_git("rev-parse", "--show-toplevel", cwd=proje).strip()).resolve()
            self.git = _git("rev-parse", "--absolute-git-dir", cwd=proje).strip()
        except (ValueError, OSError) as hata:
            raise ValueError(t("s.gitDegil")) from hata
        self.agac = self.kok / "proje"
        self.klasor = self.agac / proje.relative_to(self.ana)
        self.taban, self._ozet, self.yedek = {}, {}, None
        dosyalar = self._liste(self.ana)
        if len(dosyalar) > EN_COK_DOSYA or sum((self.ana / d).stat().st_size for d in dosyalar) > EN_COK_BAYT:
            raise ValueError(t("s.buyukProje"))
        self.kok.mkdir(parents=True, exist_ok=True)
        _git("clone", "-q", "--shared", "--no-checkout", str(self.ana), str(self.agac), cwd=self.kok)
        for yol in dosyalar:
            self._al(yol)
        self.klasor.mkdir(parents=True, exist_ok=True)
        try:
            _git("reset", "-q", cwd=self.agac)  # Kopyada `git status` yalnız gerçek farkları göstersin.
        except ValueError:
            pass  # Henüz commit yok.

    def _liste(self, agac):
        cikti = _git("-c", "core.fsmonitor=false", "-c", "core.quotepath=false", f"--git-dir={self.git}", f"--work-tree={agac}",
                     "ls-files", "-coz", "--exclude-standard", cwd=agac)
        return sorted({y for y in cikti.split("\0") if y and "__pycache__" not in y and not (agac / y).is_symlink() and (agac / y).is_file()})

    def _iz(self, dosya):
        """Dosyanın içerik özeti; yoksa None. Değişmeyen dosya yeniden okunmaz."""
        try:
            d = dosya.stat()
            anahtar = (d.st_mtime_ns, d.st_size)
            if self._ozet.get(dosya, (None,))[0] != anahtar or time.time_ns() - d.st_mtime_ns < 2_000_000_000:
                self._ozet[dosya] = anahtar, hashlib.sha256(dosya.read_bytes()).hexdigest()
            return self._ozet[dosya][1]
        except (FileNotFoundError, NotADirectoryError):
            return None

    def _al(self, yol):
        """Projedeki hâli kopyaya geçirir."""
        kaynak, hedef = self.ana / yol, guvenli_yol(self.agac, yol)
        if (iz := self._iz(kaynak)) is None:
            hedef.unlink(missing_ok=True)
            self.taban.pop(yol, None)
        else:
            hedef.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(kaynak, hedef)
            self.taban[yol] = iz

    def esitle(self):
        """Kullanıcının projede bu arada yaptığı değişiklikleri, ajanların dokunmadığı dosyalarda kopyaya alır."""
        for yol in {*self._liste(self.ana), *self.taban}:
            proje, kopya, taban = self._iz(self.ana / yol), self._iz(self.agac / yol), self.taban.get(yol)
            if proje != taban and kopya == taban:
                self._al(yol)
            elif proje != taban and kopya == proje:
                self.taban[yol] = proje

    def _degisen_yollar(self):
        return [y for y in sorted({*self._liste(self.agac), *self.taban}) if self._iz(self.agac / y) != self.taban.get(y)]

    def degisen(self):
        sonuc = []
        for yol in self._degisen_yollar():
            var = self._iz(self.agac / yol) is not None
            satirlar = self.fark(yol).splitlines()
            sonuc.append({"yol": yol, "tur": "deleted" if not var else "changed" if yol in self.taban else "new",
                          "ekle": sum(s.startswith("+") and not s.startswith("+++") for s in satirlar),
                          "sil": sum(s.startswith("-") and not s.startswith("---") for s in satirlar),
                          "cakisma": self._iz(self.ana / yol) != self.taban.get(yol)})
        return sonuc

    def fark(self, yol):
        guvenli_yol(self.agac, yol)
        metin = []
        for dosya in (self.ana / yol, self.agac / yol):
            veri = dosya.read_bytes() if dosya.is_file() else b""
            if b"\0" in veri[:8000] or len(veri) > FARK_SINIRI:
                return t("fark.metinDegil")
            metin.append(veri.decode("utf-8", "replace").splitlines())
        return "\n".join(difflib.unified_diff(*metin, "before", "after", lineterm=""))

    def _secilen(self, yollar):
        degisen = self._degisen_yollar()
        return degisen if yollar is None else [y for y in degisen if y in set(yollar)]

    def uygula(self, yollar=None):
        yollar = self._secilen(yollar)
        cakisan = [y for y in yollar if self._iz(self.ana / y) not in (self.taban.get(y), self._iz(self.agac / y))]
        if cakisan:
            raise ValueError(t("s.senDegistirdin", liste=", ".join(cakisan[:5])))
        hedefler = {y: guvenli_yol(self.ana, y) for y in yollar}
        eski = {y: h.read_bytes() if h.is_file() else None for y, h in hedefler.items()}
        yeni = {y: (self.agac / y).read_bytes() if (self.agac / y).is_file() else None for y in yollar}
        kip = {y: (self.agac / y).stat().st_mode for y in yollar if yeni[y] is not None}  # Çalıştırılabilir betik öyle kalsın.
        klasor = self.kok / "yedek" / time.strftime("%Y%m%d-%H%M%S")  # Yarıda kalırsa eski hâl diskte de dursun.
        for yol, veri in eski.items():
            if veri is not None:
                (klasor / yol).parent.mkdir(parents=True, exist_ok=True)
                (klasor / yol).write_bytes(veri)
        self._koy(hedefler, yeni, eski, kip)
        self.yedek = eski, yeni
        for yol in yollar:
            self.taban[yol] = self._iz(self.ana / yol)
            if self.taban[yol] is None:
                del self.taban[yol]
        return yollar

    @staticmethod
    def _koy(hedefler, yeni, eski, kip={}):
        biten = []
        try:
            for yol, hedef in hedefler.items():
                biten.append(yol)
                if yeni[yol] is None:
                    hedef.unlink(missing_ok=True)
                else:
                    _yaz(hedef, yeni[yol], kip.get(yol))
        except OSError as hata:
            for yol in biten:
                try:
                    hedefler[yol].unlink(missing_ok=True) if eski[yol] is None else _yaz(hedefler[yol], eski[yol])
                except OSError:
                    pass
            raise ValueError(t("s.dosyaYazilamadi", detay=hata)) from hata

    def geri_al(self):
        if not self.yedek:
            raise ValueError(t("s.geriYok"))
        eski, yeni = self.yedek
        hedefler = {y: guvenli_yol(self.ana, y) for y in eski}
        if degisen := [y for y, h in hedefler.items() if (h.read_bytes() if h.is_file() else None) != yeni[y]]:
            raise ValueError(t("s.sonraDegisti", liste=", ".join(degisen[:5])))
        self._koy(hedefler, eski, yeni)
        for yol in eski:  # Kopyadaki hâl durur; kullanıcı yeniden inceleyebilir.
            iz = self._iz(self.ana / yol)
            self.taban.pop(yol, None) if iz is None else self.taban.__setitem__(yol, iz)
        self.yedek = None

    def vazgec(self, yollar=None):
        for yol in self._secilen(yollar):
            self._al(yol)

    def sil(self):
        sil(self.agac)


def bloklari_yaz(yanit, klasor):
    """Dosya araçları kapalı bir modelin yazdığı blokları uygular. (temiz yanıt, yazılanlar, hatalar)"""
    yazilan, hatalar = [], []

    def dosya(m):
        yol = m[1]
        try:
            hedef = guvenli_yol(klasor, yol)
            eski = hedef.read_bytes() if hedef.is_file() else b""
            _yaz(hedef, (m[2].replace("\n", "\r\n") if b"\r\n" in eski else m[2]).encode("utf-8", "replace"))
            yazilan.append(yol)
            return f"[{yol} written]"
        except (ValueError, OSError) as hata:
            hatalar.append(f"{yol}: {hata}")
            return f"[{yol} not written]"

    def duzenle(m):
        yol = m[1]
        try:
            hedef = guvenli_yol(klasor, yol)
            ham = hedef.read_bytes().decode("utf-8")
            metin = ham.replace("\r\n", "\n")
            if (n := metin.count(m[2])) != 1:
                raise ValueError(f"the <old> text occurs {n} times in the file; it must occur exactly once")
            yeni = metin.replace(m[2], m[3])
            _yaz(hedef, (yeni.replace("\n", "\r\n") if "\r\n" in ham else yeni).encode("utf-8", "replace"))
            yazilan.append(yol)
            return f"[{yol} edited]"
        except (ValueError, OSError) as hata:
            hatalar.append(f"{yol}: {hata}")
            return f"[{yol} not edited]"
    # Dosya gövdesindeki örnek bir <edit> ayrıca uygulanmasın diye tek geçişte, metindeki sırayla.
    birlesik = re.compile(f"(?P<d>{DOSYA_BLOGU.pattern})|(?P<e>{DUZENLE_BLOGU.pattern})", re.M | re.S)
    temiz = birlesik.sub(lambda m: dosya(DOSYA_BLOGU.fullmatch(m[0])) if m["d"] else duzenle(DUZENLE_BLOGU.fullmatch(m[0])), yanit)
    return temiz, yazilan, hatalar


def gorselleri_al(yanit, klasor, izinli=None):
    """Antigravity'nin kendi klasörüne ürettiği görselleri kopyaya taşır; başka hiçbir yerden dosya almaz."""
    izinli = (izinli or Path.home() / ".gemini" / "antigravity-cli" / "brain").resolve()
    alinan = []
    for yol in dict.fromkeys(GORSEL.findall(yanit.replace("file:///", "" if os.name == "nt" else "/").replace("%20", " "))):
        kaynak = Path(yol)
        try:
            if kaynak.resolve().is_relative_to(izinli) and kaynak.is_file() and kaynak.stat().st_size < 30_000_000:
                hedef = guvenli_yol(klasor, f"images/{kaynak.name}")
                if not hedef.exists():
                    _yaz(hedef, kaynak.read_bytes())
                alinan.append(f"images/{kaynak.name}")
        except (OSError, ValueError):
            continue
    return list(dict.fromkeys(alinan))
