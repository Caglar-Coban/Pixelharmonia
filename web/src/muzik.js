// Özgün parça: 16 ölçü, La minör: 8 ölçü ana tema (A), 8 ölçü sakin orta bölüm (B). notalar(adım, çalan) o onaltılıkta başlayan sesleri verir: [ses, nota, süre (adım), güç]
export const BPM = 96, UZUNLUK = 256
const AKOR = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62], [57, 60, 64], [53, 57, 62], [52, 56, 59], [57, 60, 64],
  [53, 57, 60], [55, 60, 64], [53, 57, 62], [57, 60, 64], [53, 58, 62], [53, 57, 60], [52, 56, 59], [52, 56, 59]], KOK = [45, 41, 48, 43, 45, 38, 40, 45, 41, 48, 38, 45, 46, 41, 40, 40]
const EZGI = [[[0, 76, 6], [6, 77, 2], [8, 76, 4], [12, 72, 4]], [[0, 74, 6], [6, 72, 2], [8, 69, 8]], [[0, 72, 6], [6, 74, 2], [8, 76, 4], [12, 79, 4]], [[0, 74, 12], [12, 71, 4]],
  [[0, 76, 6], [6, 77, 2], [8, 76, 4], [12, 81, 4]], [[0, 81, 6], [6, 79, 2], [8, 77, 8]], [[0, 76, 4], [4, 74, 4], [8, 71, 4], [12, 68, 4]], [[0, 69, 16]],
  [[0, 77, 8], [8, 81, 8]], [[0, 79, 12], [12, 76, 4]], [[0, 77, 8], [8, 74, 8]], [[0, 76, 14]], [[0, 74, 6], [6, 77, 2], [8, 82, 8]], [[0, 81, 8], [8, 77, 8]], [[0, 76, 8], [8, 80, 8]], [[0, 83, 8], [8, 80, 7]]]
const FLUT = [[[4, 84, 2], [6, 83, 2], [8, 81, 6]], [[8, 77, 2], [10, 79, 2], [12, 81, 4]], [[8, 79, 2], [10, 81, 2], [12, 84, 4]], [[4, 83, 2], [6, 81, 2], [8, 79, 8]],
  [[4, 84, 2], [6, 83, 2], [8, 81, 6]], [[8, 81, 2], [10, 79, 2], [12, 77, 4]], [[0, 80, 8], [8, 83, 8]], [[0, 81, 4], [4, 84, 4], [8, 88, 7]],
  [[8, 84, 7]], [[4, 88, 4], [8, 84, 7]], [[8, 81, 7]], [[0, 84, 4], [4, 83, 4], [8, 81, 7]], [[8, 86, 7]], [[0, 84, 8], [8, 81, 7]], [[0, 83, 14]], [[0, 80, 8], [8, 83, 7]]]
export function notalar(s, cal) {
  const o = [], b = (s >> 4) % 16, i = s % 16, A = b < 8, a = AKOR[b], k = KOK[b], cumle = [.86, .95, 1.03, .98, .92, 1.08, 1.14, .9, .62, .62, .66, .66, .7, .76, .9, 1.14][b] + Math.sin(i / 16 * Math.PI) * .05, ek = (e, n, u, g) => o.push([e, n, u, g * cumle])
  if (!cal.size) return o
  if (cal.has('sef')) { if (i === 0) { ek('contrabass', k - 12, 14, .3); ek('cello', k, 15, .22) } if (i === 4 || i === 10) ek('orchestral_harp', a[(i + b) % 3] + 12, 9, .22); return o } // şef yalnız düşünürken: çok hafif
  if (cal.has('kod')) { for (const [t, n, u] of EZGI[b]) if (t === i) { ek('string_ensemble_1', n, u, A ? .46 : .26); ek('violin', n, u, .18); ek('string_ensemble_1', n - 12, u, A ? .2 : .12) }
    if (i === 0) ek('string_ensemble_1', a[0], 16, .13); if (i % 8 === 0) { ek('cello', k, 7.5, .42); ek('contrabass', k - 12, 7.5, .5) } }
  else if (i === 0) ek('contrabass', k - 12, 14, .3) // yaylılar yokken de hafif bir temel kalır
  if (cal.has('akil')) { for (const [t, n, u] of FLUT[b]) if (t === i) { ek('flute', n, u, .58); ek('oboe', n - 12, u, .2) } if (!A) for (const [t, n, u] of EZGI[b]) if (t === i) ek('oboe', n, u, .42); if (i === 0) ek('clarinet', a[1], 15, .27) }
  if (cal.has('ara')) { if (i === 0) a.forEach(n => ek('french_horn', n, 15, A ? .11 : .12)) // 4. ve 8. ölçüde kalıp fanfara döner
    const K = !A ? (b === 15 ? { 8: 4, 12: 4 } : {}) : b % 4 === 3 ? { 0: 3, 4: 1.6, 6: 1.6, 8: 3, 12: 1, 13: 1, 14: 2 } : b % 2 ? { 4: 3, 8: 7 } : { 0: 2.6, 3: 1, 4: 6 }
    if (K[i]) { const y = b % 4 === 3 ? [0, 0, 1, 1, 2, 2, 2][Object.keys(K).indexOf('' + i)] : 2; ek('trumpet', a[y], K[i], .27); ek('trumpet', a[(y + 1) % 3], K[i], .18); if (K[i] > 2) ek('trombone', a[0] - 12, K[i], .27) } }
  if (cal.has('test')) { if (i === 0 && (A || b % 2 === 0)) ek('timpani', k, 8, A ? (b % 4 ? .48 : .72) : .36); if (A && b % 2 && i === 8) ek('timpani', k, 4, .34); if (A && b % 4 === 1 && i === 11) ek('timpani', k, 4, .26)
    if (b % 8 === 7 && i >= 6) { ek('timpani', A ? 45 : 40, 1.5, .1 + (i - 6) * .055); ek('#trampet', 0, 1, .015 + (i - 6) * .009) } else if (A && (b % 2 ? [2, 6, 7, 10, 14] : [4, 12, 14, 15]).includes(i)) ek('#trampet', 0, 1, [6, 14].includes(i) ? .06 : .022)
    if (i === 0 && b === 0) ek('#zil', 0, 20, .16); if (b === 15 && i === 8) ek('#kabar', 0, 8, .1); if (A && i === 0 && b % 2 === 0) ek('taiko_drum', 40, 6, .42) }
  if (cal.has('hata')) { if (i === 0) { ek('acoustic_grand_piano', k, 14, .62); ek('acoustic_grand_piano', a[0], 12, .42) } // arpla çakışmasın: seyrek akor ve cevap
    if ([4, 10].includes(i)) a.forEach((n, q) => ek('acoustic_grand_piano', n, 5, .36 + q * .06)); if (b % 2 && i >= 12) ek('acoustic_grand_piano', a[i % 3] + 12, 3, .3 + (i - 12) * .04) }
  if (cal.has('gorsel')) { if (b % 2 === 0 && i < 9) ek('orchestral_harp', a[i % 3] + 12 * (i / 3 | 0), 9, .38 + i * .035); if (b % 2 && [0, 6, 8, 12].includes(i)) { ek('orchestral_harp', a[(i / 2) % 3] + 12, 9, .5); ek('orchestral_harp', a[(i / 2 + 1) % 3] + 24, 9, .4) } }
  if (cal.has('ekran')) { const D = !A ? (b % 2 ? [12, 14] : []) : b % 2 ? [0, 2, 3, 4, 8, 10, 11, 12] : [4, 6, 7, 12, 14, 15], q = D.indexOf(i); if (q >= 0) ek('xylophone', a[(q + b) % 3] + 24, .8, i % 4 ? .22 : .34) }
  if (cal.size >= 4 && i === 0) { a.forEach(n => ek('choir_aahs', n + (n < 57 ? 12 : 0), 16.5, A ? .32 : .42)); ek('choir_aahs', k + (k < 43 ? 12 : 0), 16.5, .34) }
  return o
}
// İş bitince: Mi majörden La majöre çözülen final. BITIS_VURUS. adımda son akor girer ve şef selam verir.
export const BITIS_VURUS = 6
export function bitis(cal) {
  const o = [], son = BITIS_VURUS, ek = (i, ...n) => o.push([i, n]), akor = (e, g, x = 0) => { for (const n of [52, 56, 59]) ek(0, e, n + x, 5.4, g); for (const n of [57, 61, 64]) ek(son, e, n + x, 24, g * 1.1) }
  ek(0, 'contrabass', 28, 5.4, .5); ek(son, 'contrabass', 33, 24, .55)
  if (cal.has('kod')) { akor('string_ensemble_1', .28); akor('string_ensemble_1', .28, 12); ek(0, 'cello', 40, 5.4, .4); ek(son, 'cello', 45, 24, .45) }
  if (cal.has('akil')) { ek(0, 'flute', 83, 5.4, .35); ek(son, 'flute', 88, 20, .35); ek(son, 'clarinet', 73, 20, .2) }
  if (cal.has('ara')) { akor('french_horn', .18); ek(0, 'trumpet', 71, 5, .22); ek(son, 'trumpet', 76, 20, .24); ek(son, 'trombone', 57, 20, .26) }
  if (cal.has('test')) { for (let i = 0; i < 6; i++) ek(i, 'timpani', 40, 1.5, .2 + i * .06); ek(son, 'timpani', 45, 12, .8); ek(son, '#zil', 0, 20, .18) }
  if (cal.has('hata')) akor('acoustic_grand_piano', .5); if (cal.has('ekran')) ek(son, 'xylophone', 81, 2, .3)
  if (cal.has('gorsel')) [57, 61, 64, 69, 73, 76, 81].forEach((n, i) => ek(son + i * .5, 'orchestral_harp', n, 12, .45)); if (cal.size >= 4) { akor('choir_aahs', .36); akor('choir_aahs', .3, 12) }
  return o
}
