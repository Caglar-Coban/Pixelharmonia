// Özgün parça, La minör, 24 ölçü: ezgi (A), aynı ezginin süslüsü (A2) ve orta bölüm (B).
// Her grup kendi sekiz ölçülük döngüsünü çalar: tek başına da dinlenir, hepsi aynı akorlarda ve farklı yerlerde olduğu için üst üste gelince şarkı olur.
//   Yaylılar: bas ve vuruş       Piyano: ortada kırık akor     Vurmalılar: ritim
//   Tahta: soru (1-2. ölçü)      Bakır: cevap (3-4. ölçü)      Arp: süpürme ve üst ezgi       Ksilofon: vuruş aralarında tekerleme
// notalar(adım, çalan) o onaltılıkta başlayan sesleri verir: [ses, nota, süre (adım), güç]
export const BPM = 112, UZUNLUK = 384
const AK = { Am: [45, 57, 60, 64], F: [41, 57, 60, 65], C: [48, 55, 60, 64], G: [43, 55, 59, 62], Dm: [38, 57, 62, 65], E: [40, 56, 59, 64] }
const AKOR_A = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G'], AKOR_B = ['F', 'G', 'Am', 'Am', 'F', 'G', 'E', 'E']
// Ezgiler ölçü ölçü: [adım, nota, süre]
const SORU = [[[0, 76, 2], [2, 79, 2], [4, 81, 5], [10, 79, 2], [12, 76, 4]], [[0, 84, 3], [3, 81, 3], [6, 79, 2], [8, 81, 7]], [[0, 76, 10]], [[0, 74, 10]],
  [[0, 76, 2], [2, 79, 2], [4, 81, 5], [10, 79, 2], [12, 81, 4]], [[0, 84, 3], [3, 86, 3], [6, 89, 2], [8, 84, 7]], [[0, 79, 10]], [[0, 74, 8], [12, 71, 2], [14, 74, 2]]]
const SORU_B = [[[0, 81, 6], [6, 84, 2], [8, 89, 7]], [[0, 86, 6], [6, 83, 2], [8, 79, 7]], [[0, 81, 3], [3, 84, 3], [6, 88, 9]], [[8, 86, 2], [10, 84, 2], [12, 81, 4]],
  [[0, 81, 6], [6, 84, 2], [8, 89, 7]], [[0, 86, 6], [6, 88, 2], [8, 91, 7]], [[0, 88, 12]], [[0, 83, 8], [8, 80, 7]]]
const CEVAP = { 2: [[0, 67, 2], [3, 67, 1], [4, 72, 4], [8, 69, 2], [10, 67, 2], [12, 64, 4]], 3: [[0, 67, 5], [6, 69, 2], [8, 71, 7]],
  6: [[0, 67, 2], [3, 67, 1], [4, 72, 4], [8, 74, 2], [10, 72, 2], [12, 76, 4]], 7: [[0, 74, 7], [8, 71, 2], [10, 74, 2], [12, 79, 4]] }
const CEVAP_B = { 2: [[0, 69, 6], [6, 72, 2], [8, 76, 7]], 3: [[0, 72, 7]], 6: [[0, 71, 3], [3, 71, 3], [6, 71, 2], [8, 76, 7]], 7: [[0, 68, 3], [3, 71, 3], [6, 76, 2], [8, 80, 7]] }
const KEMAN = [[72, 69], [69, 72], [67, 72], [71, 74], [72, 76], [77, 72], [76, 72], [74, 79]], KEMAN_B = [[69, 72], [71, 74], [76, 72], [69, 72], [69, 77], [79, 74], [71, 76], [80, 76]]
const DUZ = [[2, 81], [3, 84], [6, 88], [10, 86], [11, 84], [14, 81]], TERS = [[2, 79], [3, 81], [6, 84], [10, 81], [14, 84]]
const TEKERLEME = { Am: [DUZ, TERS], C: [DUZ, TERS], F: [TERS, TERS], G: [[[2, 79], [3, 83], [6, 86], [10, 83], [14, 79]], [[2, 79], [3, 83], [6, 86], [10, 83], [11, 86], [14, 91]]],
  E: [[[2, 80], [3, 83], [6, 88], [10, 83], [11, 80], [14, 83]], [[2, 76], [3, 80], [6, 83], [10, 88], [14, 83]]] }
// Bakırlar cevabı beklerken kornoların çağrısı; piyanonun sağ eli; arpın üst ezgisi
const KORNO = { Am: [[3, 64, 1.5], [6, 69, 3], [10, 64, 1.5], [12, 69, 3.5]], F: [[3, 65, 1.5], [6, 69, 3], [10, 72, 5.5]], G: [[3, 62, 1.5], [6, 67, 3], [10, 71, 5.5]] }
const SAGEL = { Am: [[6, 72, 3], [9, 76, 3], [12, 72, 2], [14, 69, 2]], F: [[6, 72, 3], [9, 77, 3], [12, 72, 4]], C: [[6, 72, 3], [9, 79, 3], [12, 76, 2], [14, 72, 2]], G: [[6, 74, 3], [9, 79, 3], [12, 74, 2], [14, 71, 2]], E: [[6, 71, 3], [9, 76, 3], [12, 71, 2], [14, 68, 2]] }
const ARP = { Am: [[8, 84], [11, 81], [14, 76]], F: [[8, 81], [11, 84], [14, 89]], C: [[8, 88], [11, 84], [14, 79]], G: [[8, 86], [12, 83]], E: [[8, 83], [12, 80]] }
const KORO = { Am: [76, 72], F: [72, 69], C: [76, 79], G: [74, 71], E: [71, 76], Dm: [74, 69] }
// Grupların tek başına yakın duyulması için ölçülerek bulundu.
export const MIKS = { kod: .82, akil: .82, ara: 1.45, hata: 1.3, test: .42, gorsel: 1.35, ekran: 1.4, koro: .9, sef: 1 }

export function notalar(s, cal) {
  const o = []; if (!cal.size) return o
  const b = (s >> 4) % 24, i = s % 16, bolum = b >> 3, q = b % 8, B = bolum === 2, sus = bolum === 1, ad = (B ? AKOR_B : AKOR_A)[q], [k, ...a] = AK[ad], son = q === 7, kalabalik = cal.size > 4 // beş ve daha çok grupta uzun akorlar çekilir, orta bölge açılır
  let grup; const ek = (e, n, u, g) => o.push([e, n, u, g * MIKS[grup]]), vur = [0, 3, 6, 8, 11, 14].includes(i)
  if (cal.has('sef')) { grup = 'sef' // yalnız düşünürken: çok hafif bir kalp atışı
    if (i === 0) { ek('contrabass', k - 12, 14, .3); ek('cello', k, 15, .2) } if (i === 4 || i === 10) ek('orchestral_harp', a[(i + b) % 3] + 12, 9, .22); return o }
  if (cal.has('kod')) { grup = 'kod'
    if (i % 2 === 0) ek('cello', i % 8 === 6 ? k + 12 : k, 1.7, i % 8 ? .3 : .44); if (i === 0 || i === 8) ek('contrabass', k - 12, 6, .42)
    if (vur && !(son && i > 8)) a.forEach(n => ek('pizzicato_strings', n, 3, i % 8 ? .34 : .46))
    if (i % 8 === 0) { const n = (B ? KEMAN_B : KEMAN)[q][i / 8]; ek('violin', n, 7.8, .24); ek('string_ensemble_1', n, 7.8, kalabalik ? .1 : .16); if ((sus || B) && !kalabalik) ek('string_ensemble_1', n + 12, 7.8, .09) } }
  else if (i === 0 && !cal.has('hata')) { grup = 'sef'; ek('contrabass', k - 12, 14, .26) } // bas yokken de hafif bir temel kalır
  if (cal.has('akil')) { grup = 'akil'
    for (const [t, n, u] of (B ? SORU_B : SORU)[q]) if (t === i) { ek('flute', n, u, .55); ek('oboe', n - 12, u, sus ? .34 : .16) }
    if (i % 2 === 0) ek('clarinet', a[[0, 1, 2, 1, 0, 2, 1, 2][i / 2]], 1.8, i % 4 ? .16 : .24)
    if (sus && (q === 2 || q === 6) && i >= 10 && i % 2 === 0) ek('flute', [79, 81, 84][(i - 10) / 2], 1.8, .3) }
  if (cal.has('ara')) { grup = 'ara'; const c = (B ? CEVAP_B : CEVAP)[q]
    if (c) { for (const [t, n, u] of c) if (t === i) { ek('trumpet', n, u, i || q % 4 !== 2 ? .26 : .19); ek('french_horn', n - 12, u, .16); ek('trumpet', a.filter(x => x < n - 2).at(-1) ?? a[0], u, .15); if (sus) ek('trombone', n - 12, u, .2) } }
    else if ([0, 3, 6, 10].includes(i)) { ek('trombone', k < 43 ? k + 12 : k, i ? 1.6 : 2.6, .3); if (!i) a.forEach(n => ek('french_horn', n, 2.6, .1)) }
    if (!c) for (const [t, n, u] of KORNO[ad] ?? []) if (t === i) { ek('french_horn', n, u, .3); ek('trombone', n - 12, u, .12) }
    if (c && i === 0) { ek('trombone', k < 43 ? k + 12 : k, kalabalik ? 3 : 14, .22); if (!kalabalik) a.forEach(n => ek('french_horn', n, 14, .08)) } }
  if (cal.has('hata')) { grup = 'hata'
    if (i === 0 || i === 8) { ek('acoustic_grand_piano', k, 7, .5); if (!i) ek('acoustic_grand_piano', k - 12 < 33 ? k : k - 12, 7, .3) }
    const y = { 2: [1, 0], 3: [2, 0], 5: [0, 12], 8: [1, 0], 10: [2, 0], 13: [2, 0] }[i], nefes = .82 + .3 * Math.sin((q % 4 + i / 16) / 4 * Math.PI) // dört ölçülük cümle kabarıp iner
    if (y) ek('acoustic_grand_piano', a[y[0]] + y[1], 3, (i === 3 || i === 10 ? .34 : .22) * nefes); if (i === 0) a.forEach((n, z) => ek('acoustic_grand_piano', n, 3 - z * .2, .3 * nefes))
    for (const [t, n, u] of SAGEL[ad]) if (t === i) { ek('acoustic_grand_piano', n, u, (kalabalik ? .3 : .52) * nefes); if (sus && !kalabalik) ek('acoustic_grand_piano', n + 12, u, .2 * nefes) }
    if (q % 4 === 3 && i >= 12) ek('acoustic_grand_piano', a[i % 3] + 12, 2, .3) }
  if (cal.has('test')) { grup = 'test'; const dolgu = son && i >= 8
    if (i === 0 || i === 10 || (i === 7 && q % 2) || (B && i === 6)) ek('#kick', 0, 2, i ? .6 : .85)
    if (!dolgu && (B ? i === 8 : i === 4 || i === 12)) ek('#trampet', 0, 1, .3)
    if (!dolgu && !B && (i === 9 || (i === 15 && q % 2))) ek('#trampet', 0, 1, .06)
    if (i % 2 === 0 || (sus && i % 4 === 3)) ek('#hat', 0, 1, i % 4 === 2 ? .085 : .045)
    if (i === 0) ek('timpani', k < 38 ? k + 12 : k, 6, .4); if (q % 2 && (i === 6 || i === 11)) ek('taiko_drum', 40, 4, .3)
    if (dolgu) { ek('#trampet', 0, 1, .08 + (i - 8) * .028); if (i % 2 === 0) ek('timpani', B ? 40 : 43, 2, .2 + (i - 8) * .04) }
    if (q === 0 && i === 0) ek('#zil', 0, 20, .14); if (son && i === 8) ek('#kabar', 0, 8, .07) }
  if (cal.has('gorsel')) { grup = 'gorsel'
    if (i < 6 && !(kalabalik && i % 2)) ek('orchestral_harp', a[i % 3] + 12 * ((i / 3 | 0) + (kalabalik ? 1 : 0)), 9, .24 + i * .035) // süpürme, sonra nefes
    for (const [t, n] of ARP[ad]) if (t === i) { ek('orchestral_harp', n, 8, .5 - (i - 8) * .02); if (!kalabalik) ek('orchestral_harp', a[(i + q) % 3] + (n > 83 ? 12 : 0), 6, .24) }
    if (sus && q % 2 && i > 9 && !kalabalik) ek('orchestral_harp', a[(i - 10) % 3] + 12 * (1 + ((i - 10) / 3 | 0)), 6, .16 + (i - 10) * .03) }
  if (cal.has('ekran')) { grup = 'ekran'; const t = TEKERLEME[ad][q % 2].find(x => x[0] === i)
    if (t) { ek('xylophone', t[1], 1, .34); ek('marimba', t[1] - 24, 2, .34) } if (i === 0 || i === 8) ek('marimba', a[i / 8], 3, .4); if (sus && i === 12) ek('xylophone', a[2] + 12, 1, .2) }
  if (cal.size >= 4) { grup = 'koro'; if (i === 0 || i === 6) ek('choir_aahs', KORO[ad][i / 6], i ? 10.5 : 6, .34); if (i === 0 && !kalabalik) a.forEach(n => ek('choir_aahs', n, 16.5, .15)) } // dört grup birleşince koro nakaratı söyler
  // Döngü sonunda ortak es: üç ve daha çok grupta son vuruşta yalnız davul dolgusu ve ezginin girişi kalır.
  return cal.size > 2 && son && i >= 12 ? o.filter(([e]) => /#|timpani|flute|trumpet/.test(e)) : o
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
