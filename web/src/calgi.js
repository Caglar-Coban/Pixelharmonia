// Çalgılar: kayıtları çözer, salon yankısını kurar ve tek bir notayı çalar.
import { ornekCoz } from './mp3.js'
import { BPM } from './muzik.js'
export const ADIM = 60 / BPM / 4
let gurultu
export async function coz(k) { const c = {}; await Promise.all(Object.entries(await (await fetch('ornekler.json')).json()).flatMap(([e, l]) => Object.entries(l).map(async ([n, b]) => { const u = Uint8Array.from(atob(b), x => x.charCodeAt(0)); (c[e] ??= {})[n] = await ornekCoz(k, u) }))); return c }
const YER = { string_ensemble_1: -.25, violin: -.45, pizzicato_strings: -.15, cello: .4, contrabass: .55, flute: -.08, oboe: .05, clarinet: .1, french_horn: .15, trumpet: -.05, trombone: -.2, timpani: .4, taiko_drum: .3, acoustic_grand_piano: .5, orchestral_harp: -.6, xylophone: -.4, marimba: -.3, glockenspiel: -.35, choir_aahs: 0 }
export function zincir(k, son) { // salon yankısı ve sınırlayıcı
  const giris = k.createGain(), kuru = k.createGain(), yas = k.createGain(), sik = k.createDynamicsCompressor(), kon = k.createConvolver(), n = k.sampleRate * 2.4 | 0, d = k.createBuffer(2, n, k.sampleRate)
  for (let c = 0; c < 2; c++) { const q = d.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const z = i / n; y += ((Math.random() * 2 - 1) - y) * (.55 - z * .4); q[i] = y * (1 - z) ** 3.2 * (i < k.sampleRate * .018 ? 0 : 1) } }
  kon.buffer = d; kuru.gain.value = 2.6; yas.gain.value = 1.5; sik.threshold.value = -12; sik.ratio.value = 4; sik.attack.value = .01; sik.release.value = .25
  giris.connect(kuru).connect(sik); giris.connect(kon).connect(yas).connect(sik); sik.connect(son)
  gurultu = k.createBuffer(1, k.sampleRate * 2, k.sampleRate); const g = gurultu.getChannelData(0); for (let i = 0; i < g.length; i++) g[i] = Math.random() * 2 - 1
  return giris }
export function cal(k, cikis, ornek, t, [e, n, u, guc]) {
  t += Math.random() * .008; guc *= .9 + Math.random() * .2 // kimse tam aynı anda ve aynı güçte çalmaz
  const g = k.createGain(), p = k.createStereoPanner(), s = k.createBufferSource(), sure = u * ADIM; g.connect(p).connect(cikis)
  if (e === '#kabar') { const f = k.createBiquadFilter(); s.buffer = gurultu; f.type = 'highpass'; f.frequency.value = 4500; s.connect(f).connect(g); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(guc, t + sure * .95); g.gain.linearRampToValueAtTime(0, t + sure + .15); s.start(t); s.stop(t + sure + .2); return } // zil kabarması
  if (e === '#kick') { const v = k.createOscillator(); p.pan.value = 0; v.connect(g); v.frequency.setValueAtTime(125, t); v.frequency.exponentialRampToValueAtTime(46, t + .09); g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.001, t + .32); v.start(t); v.stop(t + .34); return }
  if (e === '#hat') { const f = k.createBiquadFilter(); s.buffer = gurultu; f.type = 'highpass'; f.frequency.value = 7800; p.pan.value = .25; s.connect(f).connect(g); g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.0004, t + .05); s.start(t, Math.random()); s.stop(t + .07); return }
  if (e[0] === '#') { const f = k.createBiquadFilter(), zil = e === '#zil'; s.buffer = gurultu; f.type = zil ? 'highpass' : 'bandpass'; f.frequency.value = zil ? 5200 : 2300; f.Q.value = .6; p.pan.value = .35; s.connect(f).connect(g); g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.0005, t + (zil ? 1.9 : .13)); s.start(t, zil ? 0 : Math.random()); s.stop(t + 2); return }
  const l = ornek[e], v = Object.keys(l).reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a), vurmali = /timpani|taiko|pizz|piano|harp|xylo|marimba|glock/.test(e), giris = vurmali ? .003 : /string|choir/.test(e) ? .09 : .035, bitis = vurmali ? .5 : /string|choir/.test(e) ? .28 : .14
  s.buffer = l[v]; s.playbackRate.value = 2 ** ((n - v) / 12); p.pan.value = YER[e] ?? 0; s.connect(g); const son = t + Math.min(sure, s.buffer.duration - bitis - .05)
  g.gain.setValueAtTime(0, t); if (!vurmali && u >= 6 && son > t + .6) { g.gain.linearRampToValueAtTime(guc * .72, t + giris); g.gain.linearRampToValueAtTime(guc * 1.12, t + (son - t) * .55); g.gain.linearRampToValueAtTime(guc * .8, son) } else { g.gain.linearRampToValueAtTime(guc, t + giris); g.gain.setValueAtTime(guc, Math.max(t + giris, son)) } g.gain.linearRampToValueAtTime(0, Math.max(t + giris, son) + bitis); s.start(t); s.stop(son + bitis + .05) }

