<p align="center"><img src="docs/img/banner.png" alt="Pixelharmonia: balkondan görünen pixel art orkestra" width="100%"></p>

<h1 align="center">Pixelharmonia</h1>

<h3 align="center">Bir yapay zekâ modelini kürsüye çıkar, orkestrasının kodunda çalışmasını izle.</h3>

<p align="center"><a href="README.md"><b>English</b></a></p>

Pixelharmonia, yapay zekâ ajanlarından bir ekip yönettiğin masaüstü uygulamasıdır. Bir modeli kürsüye sürüklersin, **şefin** olur. Şefle konuşursun, o da işi çalgı gruplarına dağıtır. Her grup, senin **Claude Code** ya da **Antigravity** girişinle çalışan bir ajandır. **Codex** ve **OpenCode** da bağlı ama henüz denenmedi.

**Durum:** ilk sürüm. **Windows, macOS ve Linux** için. Arayüz **10 dilde**; bilgisayarının diliyle açılır, üst çubuktan değiştirebilirsin.

> **[Poyraz Pala](https://github.com/poyrazpala)'nın [Orchestra](https://github.com/poyrazpala/orchestra) projesi üzerine kuruldu.** Sağlayıcı motoru, şef döngüsü ve kota okuma oradan geliyor (MIT). Pixelharmonia sahneyi, müziği, inceleme akışını ve masaüstü uygulamasını ekliyor. [Ne alındı, ne değişti](pixelharmonia/engine/README.md)

<p align="center"><img src="docs/img/concert.gif" alt="Ajanları çalışırken üç grup aydınlanıp çalıyor" width="100%"></p>
<p align="center"><i>Gerçek bir çalışma: üç ajan aynı dosyayı birlikte inceliyor. Grup yalnız ajanı çalışırken aydınlanır ve müziğe katılır.</i></p>

<p align="center"><img src="docs/img/app.png" alt="Solda modeller, ortada sahne, sağda şefle sohbet" width="100%"></p>

## Neler yapar

- **Sürükle bırak:** Kimin nerede oturacağını sen seçersin ya da boş koltukları şef doldurur.
- **Korolarım:** Düzeni adıyla kaydeder, tek tıkla geri çağırırsın.
- **Kullanım:** Kalan kota; her grubun mesajı, token'ı ve süresi.
- **Müzik:** Her grubun tek başına da dinlenen kendi döngüsü var, birleşince şarkı olurlar. Grup, ajanı çalışırken çalar. İstersen *Orchestra* şarkısını ya da kendi ses dosyalarını çalarsın; şef şarkının temposuna uyar.
- **Prova:** Grupları elle açıp kapatır, tek tek ya da birlikte dinlersin. Ajan çalışmaz, kota harcanmaz.
- **Yedi grup:** Kod, Akıl yürütme, Araştırma, Hata ayıklama, Test, Görsel (Antigravity ya da Codex), Bilgisayar (yalnız Codex). Aynı anda en çok üç grup okur, yazan grup tek başına çalışır.

## Önce prova, sonra uygula

<p align="center"><img src="docs/img/review.png" alt="Değişen dosyaları uygulamadan önce inceleme" width="100%"></p>

1. Yazma izni sen açana kadar **kapalıdır**.
2. Açınca ajanlar projenin **kopyasında** çalışır. Proje bir git deposu olmalıdır.
3. Farkı okur, yalnız işaretlediğin dosyaları uygularsın. Geri alabilirsin, commit atılmaz.
4. Şef komut çalıştırmak isterse önce sana sorar.

> [!WARNING]
> Kopya bir sandbox değildir. İzin verdiğin komut senin kullanıcı hesabınla çalışır ve kopyanın dışına erişebilir. Yazdıkların ve ajanların okuduğu dosyalar, seçtiğin modelin sağlayıcısına gider.

25 Aralık 2026 denememizde `agy --sandbox` Windows'ta klasörün dışına yazabildi. Bu yüzden her sistemde dosyaları doğrudan yalnız Claude düzenler; diğer modellerin değişikliğini, yolu denetleyip Pixelharmonia yazar.

## İndir

| Sistem | Dosya | Nasıl açılır |
|---|---|---|
| Windows 10/11 | [Pixelharmonia-Windows.zip](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-Windows.zip) | Zip'i çıkar, `Pixelharmonia.exe` dosyasını aç. SmartScreen çıkarsa: **Ek bilgi**, **Yine de çalıştır** |
| Apple işlemcili Mac | [Pixelharmonia-macOS-AppleSilicon.zip](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-macOS-AppleSilicon.zip) | Bir kez aç, sonra Sistem Ayarları, **Gizlilik ve Güvenlik** bölümünden izin ver |
| Intel işlemcili Mac | [Pixelharmonia-macOS-Intel.zip](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-macOS-Intel.zip) | Üsttekiyle aynı |
| Linux (x64) | [Pixelharmonia-Linux.tar.gz](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-Linux.tar.gz) | `tar xzf Pixelharmonia-Linux.tar.gz && Pixelharmonia/Pixelharmonia` |

Uyarılar, uygulama ücretli bir sertifikayla imzalanmadığı için çıkar. Paketleri bu depodan GitHub Actions derler. Giriş yapılmış en az bir araç da gerekir: Claude Code ya da Antigravity. Linux'ta pencere açılmazsa `libxcb-cursor0` ve `libwayland-server0` paketlerini kur.

[Bütün sürümler](https://github.com/Caglar-Coban/Pixelharmonia/releases)

## Kaynaktan kurulum

Gerekenler: Python 3.10+, arayüzü derlemek için Node.js ve giriş yapılmış Claude Code ya da Antigravity.

```sh
git clone https://github.com/Caglar-Coban/Pixelharmonia.git
cd Pixelharmonia/web
npm install
npm run build
cd ..
python -m pixelharmonia
```

Uygulama tarayıcıda açılır. **Masaüstü uygulaması** için Windows'ta `paket\derle.cmd`, macOS ve Linux'ta `sh paket/derle.sh` çalıştır. Sonuç `dist` klasöründe oluşur; Windows ve Linux'ta klasörü bütün olarak taşı. macOS uygulaması imzalı değildir, ilk açılışta Gizlilik ve Güvenlik ayarından izin vermen gerekebilir.

Gerçek konserler Windows 11'de Claude Code ve Antigravity ile yapıldı. macOS ve Linux'ta gerçek ajanlarla konser henüz yapılmadı. Codex ve OpenCode **denenmedi**. Türkçe ve İngilizce dışındaki çevirileri Gemini yaptı, ana dili o olan biri okumadı. Görsel üretimi, servis dolu olduğu için baştan sona doğrulanamadı.

## Teşekkür ve lisans

- **[Orchestra](https://github.com/poyrazpala/orchestra)**, **Poyraz Pala**, MIT: sağlayıcı motoru, şef döngüsü ve kota okuma. [Lisans](pixelharmonia/engine/LICENSE)
- *Orchestra* şarkısı: **Poyraz Pala**; MIT lisansına dahil değildir. Çalgı kayıtları: FluidR3 GM, CC BY 3.0 ([ayrıntı](web/ses/KAYNAK.md)). Yazı tipi: Pixelify Sans, OFL 1.1. Logolar: LobeHub Icons, MIT ([ayrıntı](web/logo/KAYNAK.md)); adlar ve logolar sahiplerinindir.

[MIT](LICENSE) © 2026 Caglar Coban. Orchestra'dan alınan bölümler MIT © 2026 Poyraz Pala.
