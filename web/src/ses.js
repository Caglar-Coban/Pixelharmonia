// Müzik. İki kaynak var: sahneyle birlikte çalan kendi parçamız ve kullanıcının dosyaları.
import { durum, vurus } from './durum.js'
import { notalar, bitis, BITIS_VURUS, BPM } from './muzik.js'
const ADIM = 60 / BPM / 4
let ctx, ana, seviye, adim = 0, sonraki = 0, aktif = new Set(), gurultu, ornek_ = null, final = null
export const ayar = Object.assign({ kaynak: 'konser', duzey: .7, sessiz: false, surekli: false }, JSON.parse(localStorage.getItem('muzik') || '{}'))

async function coz(k) { const c = {}; await Promise.all(Object.entries(await (await fetch('ornekler.json')).json()).flatMap(([e, l]) => Object.entries(l).map(async ([n, b]) => { const u = Uint8Array.from(atob(b), x => x.charCodeAt(0)); (c[e] ??= {})[n] = await k.decodeAudioData(u.buffer) }))); return c }
const YER = { string_ensemble_1: -.25, violin: -.45, cello: .4, contrabass: .55, flute: -.08, oboe: .05, clarinet: .1, french_horn: .15, trumpet: -.05, trombone: -.2, timpani: .4, taiko_drum: .3, acoustic_grand_piano: .5, orchestral_harp: -.6, xylophone: -.4, glockenspiel: -.35, choir_aahs: 0 }
function zincir(k, son) { // salon yankısı ve sınırlayıcı
  const giris = k.createGain(), kuru = k.createGain(), yas = k.createGain(), sik = k.createDynamicsCompressor(), kon = k.createConvolver(), n = k.sampleRate * 2.4 | 0, d = k.createBuffer(2, n, k.sampleRate)
  for (let c = 0; c < 2; c++) { const q = d.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const z = i / n; y += ((Math.random() * 2 - 1) - y) * (.55 - z * .4); q[i] = y * (1 - z) ** 3.2 * (i < k.sampleRate * .018 ? 0 : 1) } }
  kon.buffer = d; kuru.gain.value = 2.6; yas.gain.value = 1.5; sik.threshold.value = -12; sik.ratio.value = 4; sik.attack.value = .01; sik.release.value = .25
  giris.connect(kuru).connect(sik); giris.connect(kon).connect(yas).connect(sik); sik.connect(son)
  gurultu = k.createBuffer(1, k.sampleRate * 2, k.sampleRate); const g = gurultu.getChannelData(0); for (let i = 0; i < g.length; i++) g[i] = Math.random() * 2 - 1
  return giris }
function cal(k, cikis, t, [e, n, u, guc]) {
  t += Math.random() * .016; guc *= .9 + Math.random() * .2 // kimse tam aynı anda ve aynı güçte çalmaz
  const g = k.createGain(), p = k.createStereoPanner(), s = k.createBufferSource(), sure = u * ADIM; g.connect(p).connect(cikis)
  if (e === '#kabar') { const f = k.createBiquadFilter(); s.buffer = gurultu; f.type = 'highpass'; f.frequency.value = 4500; s.connect(f).connect(g); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(guc, t + sure * .95); g.gain.linearRampToValueAtTime(0, t + sure + .15); s.start(t); s.stop(t + sure + .2); return } // zil kabarması
  if (e[0] === '#') { const f = k.createBiquadFilter(), zil = e === '#zil'; s.buffer = gurultu; f.type = zil ? 'highpass' : 'bandpass'; f.frequency.value = zil ? 5200 : 2300; f.Q.value = .6; p.pan.value = .35; s.connect(f).connect(g); g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.0005, t + (zil ? 1.9 : .13)); s.start(t, zil ? 0 : Math.random()); s.stop(t + 2); return }
  const l = ornek_[e], v = Object.keys(l).reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), vurmali = /timpani|taiko|piano|harp|xylo|glock/.test(e), giris = vurmali ? .003 : /string|choir/.test(e) ? .09 : .035, bitis = vurmali ? .5 : /string|choir/.test(e) ? .28 : .14
  s.buffer = l[v]; s.playbackRate.value = 2 ** ((n - v) / 12); p.pan.value = YER[e] ?? 0; s.connect(g); const son = t + Math.min(sure, s.buffer.duration - bitis - .05)
  g.gain.setValueAtTime(0, t); if (!vurmali && u >= 6 && son > t + .6) { g.gain.linearRampToValueAtTime(guc * .72, t + giris); g.gain.linearRampToValueAtTime(guc * 1.12, t + (son - t) * .55); g.gain.linearRampToValueAtTime(guc * .8, son) } else { g.gain.linearRampToValueAtTime(guc, t + giris); g.gain.setValueAtTime(guc, Math.max(t + giris, son)) } g.gain.linearRampToValueAtTime(0, Math.max(t + giris, son) + bitis); s.start(t); s.stop(son + bitis + .05) }

let hazir = null
export function sesAc() { // tarayıcı ilk tıklamadan önce ses çalmaya izin vermez
  if (ctx) { ctx.resume(); return hazir }
  ctx = new AudioContext(); seviye = ctx.createGain(); seviye.connect(ctx.destination); ana = zincir(ctx, seviye); uygula()
  return hazir = coz(ctx).then(c => { ornek_ = c
    const esle = () => { adim = Math.ceil((vurus() + .15) * 4); sonraki = ctx.currentTime + (adim / 4 - vurus()) * 60 / BPM } // görüntü ve ses aynı saatten
    esle(); setInterval(() => { if (ctx.state !== 'running') return
      if (sonraki < ctx.currentTime - .1) esle()
      // Arka plandaki sekmede zamanlayıcı saniyede bire düşer; o zaman daha ilerisi hazırlanır.
      while (sonraki < ctx.currentTime + (document.hidden ? 1.3 : .15)) {
        if (adim % 16 === 0) { const sus = ayar.kaynak !== 'konser'; aktif = sus || final ? new Set() : durum.calan.size ? new Set(durum.calan) : new Set(suruyor ? ['sef'] : [])
          if (final && !sus) for (const [i, n] of bitis(final)) cal(ctx, ana, sonraki + i * ADIM, n)
          final = null }
        for (const n of notalar(adim, aktif)) cal(ctx, ana, sonraki, n); adim++; sonraki += ADIM } }, 30) })
}
/** Finali bir sonraki ölçü başına yazar; son akorun kaç saniye sonra gireceğini döndürür. */
export function finalCal(gruplar) { final = new Set(gruplar); let kalan = 16 - (vurus() * 4) % 16; if (kalan * ADIM < .3) kalan += 16; return (kalan + BITIS_VURUS) * ADIM }
export const finalIptal = () => { final = null }

// ---- Kullanıcının müziği: dosyalar bu tarayıcıda (IndexedDB) kalır, hiçbir yere gönderilmez
const calar = new Audio(); let liste = [], sira = 0, suruyor = false, solma, adres
const vt = new Promise((tamam, hata) => { const i = indexedDB.open('pixelharmonia', 1); i.onupgradeneeded = () => i.result.createObjectStore('muzik', { keyPath: 'id', autoIncrement: true }); i.onsuccess = () => tamam(i.result); i.onerror = () => hata(i.error) })
const depo = async (mod, f) => { const t = (await vt).transaction('muzik', mod), r = f(t.objectStore('muzik')); return new Promise((tamam, hata) => { t.oncomplete = () => tamam(r.result); t.onabort = t.onerror = () => hata(t.error) }) }
export const muzikler = () => ({ liste: liste.map(({ id, ad }) => ({ id, ad })), sira, caliyor: !calar.paused })
export async function muzikYukle() { liste = await depo('readonly', d => d.getAll()); if (sira >= liste.length) sira = 0 }
export async function muzikEkle(dosyalar) { for (const d of dosyalar) await depo('readwrite', s => s.add({ ad: d.name.replace(/\.[^.]+$/, ''), veri: d })); await muzikYukle() }
export async function muzikSil(id) { const simdiki = liste[sira]?.id; await depo('readwrite', s => s.delete(id)); await muzikYukle(); if (id === simdiki) { birak(); uygula() } else sira = Math.max(0, liste.findIndex(m => m.id === simdiki)) }
export function muzikSec(id) { sira = Math.max(0, liste.findIndex(m => m.id === id)); birak(); uygula(true) }
function birak() { calar.pause(); calar.removeAttribute('src'); URL.revokeObjectURL(adres); adres = null }
let bildir = () => {}
export const muzikDegisince = f => { bildir = f }
calar.onplay = calar.onpause = () => bildir()
calar.onended = () => { sira = (sira + 1) % (liste.length || 1); birak(); uygula() }
calar.onerror = () => { if (!adres) return; const ad = liste[sira]?.ad; birak(); bildir(`"${ad}" çalınamadı. Tarayıcı bu ses biçimini desteklemiyor olabilir.`) }

export function calismaDegisti(deger) { suruyor = deger; uygula() }
/** Ayarları sese geçirir. `dinle`: kullanıcı parçayı elle seçti, iş olmasa da çalsın. */
export function uygula(dinle = false) {
  localStorage.setItem('muzik', JSON.stringify(ayar))
  const duzey = ayar.sessiz ? 0 : ayar.duzey ** 1.6
  if (ctx) seviye.gain.setTargetAtTime(duzey * 1.4, ctx.currentTime, .08)
  const calsin = ayar.kaynak === 'dosya' && liste.length && !ayar.sessiz && (suruyor || ayar.surekli || dinle), bas = calar.volume
  clearInterval(solma)
  if (calsin) { if (!adres) { adres = URL.createObjectURL(liste[sira].veri); calar.src = adres } if (calar.paused) calar.play().catch(() => {}) }
  const hedef = calsin ? duzey : 0; let n = 0
  solma = setInterval(() => { n++; calar.volume = Math.max(0, Math.min(1, bas + (hedef - bas) * n / 20)); if (n === 20) { clearInterval(solma); if (!calsin) calar.pause() } }, calsin ? 25 : 70)
}
