// Sahnenin ve müziğin ortak durumu. `rol` motorun adı, `id` sahnenin kısa adı.
import { BPM } from './muzik.js'
import { t } from './dil.js'
export const ROLLER = [
  { id: 'kod', rol: 'execution', ad: t('grup.execution'), calgi: t('calgi.execution') },
  { id: 'akil', rol: 'reasoning', ad: t('grup.reasoning'), calgi: t('calgi.reasoning') },
  { id: 'ara', rol: 'research', ad: t('grup.research'), calgi: t('calgi.research') },
  { id: 'hata', rol: 'debugging', ad: t('grup.debugging'), calgi: t('calgi.debugging') },
  { id: 'test', rol: 'testing', ad: t('grup.testing'), calgi: t('calgi.testing') },
  { id: 'gorsel', rol: 'image_generation', ad: t('grup.image_generation'), calgi: t('calgi.image_generation') },
  { id: 'ekran', rol: 'computer_use', ad: t('grup.computer_use'), calgi: t('calgi.computer_use') }]
export const SEF = { id: 'sef', rol: 'chief', ad: t('grup.chief'), calgi: t('calgi.chief') }
export const KOLTUK = Object.fromEntries([SEF, ...ROLLER].flatMap(r => [[r.id, r], [r.rol, r]]))
export const durum = { calan: new Set(), sef: 'bos', hedef: null, basla: 0, vurgu: null, ustunde: null }
export const konserVurus = () => performance.now() / 1000 * BPM / 60
/** Temposu bilinen bir şarkı çalarken şef ve çalgıcılar ona uyar. */
export const sarki = { konum: null, bpm: 0 }
export const vurus = () => sarki.konum ? sarki.konum() * sarki.bpm / 60 : konserVurus()
export const sure = () => (performance.now() - durum.basla) / 1000
export function sefYap(mod, hedef = null) { if (durum.sef !== mod || durum.hedef !== hedef) Object.assign(durum, { sef: mod, hedef, basla: performance.now() }) }
// Şefin sağ eli için 4/4 yönetme çizgisi: aşağı, sol, sağ, yukarı. Sonuç -1..1.
export function baget(v) {
  const n = [[0, 1], [0, -1], [-.8, -.2], [.9, -.2]], i = Math.floor(v) % 4, k = v % 1, y = k * k * (3 - 2 * k), a = n[i], b = n[(i + 1) % 4]
  return [a[0] + (b[0] - a[0]) * y, a[1] + (b[1] - a[1]) * y - Math.sin(k * Math.PI) * .25]
}
