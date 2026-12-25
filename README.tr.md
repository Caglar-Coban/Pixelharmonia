<p align="center"><img src="docs/img/banner.png" alt="Pixelharmonia: balkondan görünen pixel art orkestra" width="100%"></p>

<h1 align="center">Pixelharmonia</h1>

<h3 align="center">Bir yapay zekâ modelini kürsüye çıkar, orkestrasının kodunda çalışmasını izle.</h3>

<p align="center"><a href="README.md"><b>English</b></a></p>

Pixelharmonia, yapay zekâ ajanlarından bir ekip yönettiğin masaüstü uygulamasıdır. Bir modeli kürsüye sürüklersin, **şefin** olur. Şefle konuşursun, o da işi çalgı gruplarına dağıtır. Her grup, senin **Claude Code** ya da **Antigravity** girişinle çalışan bir ajandır. **Codex** ve **OpenCode** da bağlı ama henüz denenmedi.

**Durum:** ilk sürüm, arayüz Türkçe, yalnız **Windows 11**'de denendi.

> **[Poyraz Pala](https://github.com/poyrazpala)'nın [Orchestra](https://github.com/poyrazpala/orchestra) projesi üzerine kuruldu.** Sağlayıcı motoru, şef döngüsü ve kota okuma oradan geliyor (MIT). Pixelharmonia sahneyi, müziği, inceleme akışını ve masaüstü uygulamasını ekliyor. [Ne alındı, ne değişti](pixelharmonia/engine/README.md)

<p align="center"><img src="docs/img/concert.gif" alt="Ajanları çalışırken üç grup aydınlanıp çalıyor" width="100%"></p>
<p align="center"><i>Gerçek bir çalışma: üç ajan aynı dosyayı birlikte inceliyor. Grup yalnız ajanı çalışırken aydınlanır ve müziğe katılır.</i></p>

<p align="center"><img src="docs/img/app.png" alt="Solda modeller, ortada sahne, sağda şefle sohbet" width="100%"></p>

## Neler yapar

- **Sürükle bırak:** Kimin nerede oturacağını sen seçersin ya da boş koltukları şef doldurur.
- **Korolarım:** Düzeni adıyla kaydeder, tek tıkla geri çağırırsın.
- **Kullanım:** Kalan kota; her grubun mesajı, token'ı ve süresi.
- **Müzik:** Çalışan her grup özgün parçaya bir katman ekler. İstersen kendi ses dosyalarını çalarsın.
- **Yedi grup:** Kod, Akıl yürütme, Araştırma, Hata ayıklama, Test, Görsel (Antigravity ya da Codex), Bilgisayar (yalnız Codex). Aynı anda en çok üç grup okur, yazan grup tek başına çalışır.

## Önce prova, sonra uygula

<p align="center"><img src="docs/img/review.png" alt="Değişen dosyaları uygulamadan önce inceleme" width="100%"></p>

1. Yazma izni sen açana kadar **kapalıdır**.
2. Açınca ajanlar projenin **kopyasında** çalışır. Proje bir git deposu olmalıdır.
3. Farkı okur, yalnız işaretlediğin dosyaları uygularsın. Geri alabilirsin, commit atılmaz.
4. Şef komut çalıştırmak isterse önce sana sorar.

> [!WARNING]
> Kopya bir sandbox değildir. İzin verdiğin komut senin kullanıcı hesabınla çalışır ve kopyanın dışına erişebilir. Yazdıkların ve ajanların okuduğu dosyalar, seçtiğin modelin sağlayıcısına gider.

25 Aralık 2026 denememizde `agy --sandbox` Windows'ta klasörün dışına yazabildi. Bu yüzden Windows'ta dosyaları doğrudan yalnız Claude düzenler; diğer modellerin değişikliğini, yolu denetleyip Pixelharmonia yazar.

## Kurulum

Gerekenler: Python 3.10+, arayüzü derlemek için Node.js ve giriş yapılmış Claude Code ya da Antigravity.

```sh
git clone https://github.com/Caglar-Coban/Pixelharmonia.git
cd Pixelharmonia/web
npm install
npm run build
cd ..
python -m pixelharmonia
```

Uygulama tarayıcıda açılır. **Windows masaüstü uygulaması** için `paket\derle.cmd` dosyasını çalıştır; `dist\Pixelharmonia\Pixelharmonia.exe` oluşur, klasörü bütün olarak taşı.

Windows 11'de Claude Code ve Antigravity ile denendi. Codex, OpenCode, macOS ve Linux **denenmedi**. Görsel üretimi, servis dolu olduğu için baştan sona doğrulanamadı.

## Teşekkür ve lisans

- **[Orchestra](https://github.com/poyrazpala/orchestra)**, **Poyraz Pala**, MIT: sağlayıcı motoru, şef döngüsü ve kota okuma. [Lisans](pixelharmonia/engine/LICENSE)
- Çalgı kayıtları: FluidR3 GM, CC BY 3.0 ([ayrıntı](web/ses/KAYNAK.md)). Yazı tipi: Pixelify Sans, OFL 1.1. Logolar: LobeHub Icons, MIT ([ayrıntı](web/logo/KAYNAK.md)); adlar ve logolar sahiplerinindir.

[MIT](LICENSE) © 2026 Caglar Coban. Orchestra'dan alınan bölümler MIT © 2026 Poyraz Pala.
