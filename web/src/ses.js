// Müzik. İki kaynak var: sahneyle birlikte çalan kendi parçamız ve kullanıcının dosyaları.
import { durum, konserVurus as vurus, sarki } from './durum.js'
import { t } from './dil.js'
import { calinir, wav } from './mp3.js'
import { notalar, bitis, BITIS_VURUS } from './muzik.js'
import { ADIM, cal, coz, zincir } from './calgi.js'
let ctx, ana, seviye, adim = 0, sonraki = 0, aktif = new Set(), ornek = null, final = null, bas0 = 0
/** Prova: iş yokken kullanıcının elle açtığı gruplar. Kaynak ayarına bakmaz, sahneyi aydınlatmaz. */
export const prova = new Set()
export const ayar = Object.assign({ kaynak: 'konser', duzey: .7, sessiz: false, surekli: false }, JSON.parse(localStorage.getItem('muzik') || '{}'))

let hazir = null
export function sesAc() { // tarayıcı ilk tıklamadan önce ses çalmaya izin vermez
  if (!calar.src) { calar.src = URL.createObjectURL(wav([new Float32Array(400)], 400, 8000)); calar.play().catch(() => {}) } // Safari: şarkı da tıklamayla açılmalı
  if (ctx) { ctx.resume(); return hazir }
  ctx = new AudioContext(); seviye = ctx.createGain(); seviye.connect(ctx.destination); ana = zincir(ctx, seviye); uygula()
  return hazir = coz(ctx).then(c => { ornek = c
    const esle = () => { adim = Math.ceil((vurus() + .15) * 4); sonraki = ctx.currentTime + (adim - vurus() * 4) * ADIM } // görüntü ve ses aynı saatten
    esle(); setInterval(() => { if (ctx.state !== 'running') return
      if (sonraki < ctx.currentTime - .1) esle()
      // Arka plandaki sekmede zamanlayıcı saniyede bire düşer; o zaman daha ilerisi hazırlanır.
      while (sonraki < ctx.currentTime + (document.hidden ? 1.3 : .15)) {
        if (adim % 16 === 0) { const sus = ayar.kaynak !== 'konser', bostu = !aktif.size; aktif = !suruyor && !final && prova.size ? new Set(prova) : sus || final ? new Set() : durum.calan.size ? new Set(durum.calan) : new Set(suruyor ? ['sef'] : [])
          if (final && !sus) for (const [i, n] of bitis(final)) cal(ctx, ana, ornek, sonraki + i * ADIM, n)
          final = null; if (bostu && aktif.size) bas0 = adim } // parça hep baştan başlar
        for (const n of notalar(adim - bas0, aktif)) cal(ctx, ana, ornek, sonraki, n); adim++; sonraki += ADIM } }, 30) })
}
/** Finali bir sonraki ölçü başına yazar; son akorun kaç saniye sonra gireceğini döndürür. */
export function finalCal(gruplar) { final = new Set(gruplar); let kalan = 16 - (vurus() * 4) % 16; if (kalan * ADIM < .3) kalan += 16; return (kalan + BITIS_VURUS) * ADIM }
export const finalIptal = () => { final = null }

// ---- Kullanıcının müziği: dosyalar bu tarayıcıda (IndexedDB) kalır, hiçbir yere gönderilmez
const calar = new Audio(); // Uygulamayla gelen şarkılar; `bpm` bilinirse şef ona göre yönetir.
const HAZIR = [{ id: 'orchestra', ad: 'Orchestra', bpm: 75, yol: 'orchestra.mp3' }]
let liste = HAZIR, sira = 0, suruyor = false, solma, adres, calsin = false, elle = false, yukleme = 0, yukleniyor = false
const vt = new Promise((tamam, hata) => { const i = indexedDB.open('pixelharmonia', 1); i.onupgradeneeded = () => i.result.createObjectStore('muzik', { keyPath: 'id', autoIncrement: true }); i.onsuccess = () => tamam(i.result); i.onerror = () => hata(i.error) })
const depo = async (mod, f) => { const t = (await vt).transaction('muzik', mod), r = f(t.objectStore('muzik')); return new Promise((tamam, hata) => { t.oncomplete = () => tamam(r.result); t.onabort = t.onerror = () => hata(t.error) }) }
export const muzikler = () => ({ liste: liste.map(({ id, ad, yol }) => ({ id, ad, hazir: !!yol })), sira, caliyor: !calar.paused })
export async function muzikYukle() { const simdiki = adres ? liste[sira]?.id : ayar.sarki; liste = [...HAZIR, ...await depo('readonly', d => d.getAll())]; sira = Math.max(0, liste.findIndex(m => m.id === simdiki)) }
export async function muzikEkle(dosyalar) { for (const d of dosyalar) await depo('readwrite', s => s.add({ ad: d.name.replace(/\.[^.]+$/, ''), veri: d })); await muzikYukle() }
export async function muzikSil(id) { const simdiki = liste[sira]?.id; if (id === simdiki) ayar.sarki = HAZIR[0].id; await depo('readwrite', s => s.delete(id)); await muzikYukle(); if (id === simdiki) { birak(); uygula(false) } else sira = Math.max(0, liste.findIndex(m => m.id === simdiki)) }
export function muzikSec(id) { sira = Math.max(0, liste.findIndex(m => m.id === id)); ayar.sarki = id; birak(); uygula(true) }
function birak() { yukleme++; yukleniyor = false; calar.pause(); calar.removeAttribute('src'); URL.revokeObjectURL(adres); adres = null; sarki.konum = null }
async function yukle() {
  const s = liste[sira], no = ++yukleme; yukleniyor = true
  try { s.veri ??= new File([await (await fetch(s.yol)).blob()], s.yol, { type: 'audio/mpeg' }); const v = await calinir(s.veri); if (no !== yukleme) return; adres = URL.createObjectURL(v); calar.src = adres; if (calsin) calar.play().catch(() => {}) }
  catch { if (no === yukleme) bildir(t('muzik.calinamadi', { ad: s.ad })) } finally { if (no === yukleme) yukleniyor = false }
}
let bildir = () => {}
export const muzikDegisince = f => { bildir = f }
calar.onplay = calar.onpause = () => { const { bpm } = liste[sira] ?? {}; if (!adres || calar.paused || !bpm) sarki.konum = null; else Object.assign(sarki, { bpm, konum: () => calar.currentTime }); bildir() }
calar.onended = () => { if (!adres) return; sira = (sira + 1) % (liste.length || 1); birak(); uygula(false) }
calar.onerror = () => { if (!adres) return; const ad = liste[sira]?.ad; birak(); bildir(t('muzik.calinamadi', { ad })) }

export function calismaDegisti(deger) { if (deger === suruyor) return; suruyor = deger; uygula(false) }
/** Ayarları sese geçirir. `dinle`: true kullanıcı parçayı elle seçti, iş olmasa da çalsın; false bıraktı; verilmezse olduğu gibi kalır. */
export function uygula(dinle = elle) {
  elle = dinle && ayar.kaynak === 'dosya' && !prova.size
  localStorage.setItem('muzik', JSON.stringify(ayar))
  const duzey = ayar.sessiz ? 0 : ayar.duzey ** 1.6
  if (ctx) seviye.gain.setTargetAtTime(duzey * 1.4, ctx.currentTime, .08)
  const bas = calar.volume; calsin = !(prova.size && !suruyor) && ayar.kaynak === 'dosya' && !ayar.sessiz && (suruyor || ayar.surekli || elle)
  clearInterval(solma)
  if (calsin) { if (!adres) { if (!yukleniyor) yukle() } else if (calar.paused) calar.play().catch(() => {}) }
  const hedef = calsin ? duzey : 0; let n = 0
  solma = setInterval(() => { n++; calar.volume = Math.max(0, Math.min(1, bas + (hedef - bas) * n / 20)); if (n === 20) { clearInterval(solma); if (!calsin) calar.pause() } }, calsin ? 25 : 70)
}
/** Paket denetimi: çalgılar çözülüyor, hazır şarkı ilerliyor mu. Ses kısıktır, ayarlar geri konur. */
export async function sina() {
  const eski = { ...ayar }; Object.assign(ayar, { kaynak: 'dosya', duzey: .02, sessiz: false }); sesAc(); await hazir; uygula(true)
  for (let i = 0; i < 80 && !(calar.currentTime > .5 && adres); i++) await new Promise(r => setTimeout(r, 100))
  const son = { calgi: Object.keys(ornek).length, sure: Math.round(calar.duration), konum: calar.currentTime, tempo: !!sarki.konum }; Object.assign(ayar, eski); uygula(false); return son
}
