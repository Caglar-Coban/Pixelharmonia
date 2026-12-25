// Sahnenin ve müziğin ortak durumu. `rol` motorun adı, `id` sahnenin kısa adı.
import { BPM } from './muzik.js'
export const ROLLER = [
  { id: 'kod', rol: 'execution', ad: 'Kod', calgi: 'Yaylılar' },
  { id: 'akil', rol: 'reasoning', ad: 'Akıl yürütme', calgi: 'Tahta üflemeliler' },
  { id: 'ara', rol: 'research', ad: 'Araştırma', calgi: 'Trompet grubu' },
  { id: 'hata', rol: 'debugging', ad: 'Hata ayıklama', calgi: 'Piyanolar' },
  { id: 'test', rol: 'testing', ad: 'Test', calgi: 'Vurmalılar' },
  { id: 'gorsel', rol: 'image_generation', ad: 'Görsel', calgi: 'Arplar' },
  { id: 'ekran', rol: 'computer_use', ad: 'Bilgisayar', calgi: 'Ksilofonlar' }]
export const SEF = { id: 'sef', rol: 'chief', ad: 'Şef', calgi: 'Baget' }
export const KOLTUK = Object.fromEntries([SEF, ...ROLLER].flatMap(r => [[r.id, r], [r.rol, r]]))
export const durum = { calan: new Set(), sef: 'bos', hedef: null, basla: 0, vurgu: null, ustunde: null }
export const vurus = () => performance.now() / 1000 * BPM / 60
export const sure = () => (performance.now() - durum.basla) / 1000
export function sefYap(mod, hedef = null) { if (durum.sef !== mod || durum.hedef !== hedef) Object.assign(durum, { sef: mod, hedef, basla: performance.now() }) }
// Şefin sağ eli için 4/4 yönetme çizgisi: aşağı, sol, sağ, yukarı. Sonuç -1..1.
export function baget(v) {
  const n = [[0, 1], [0, -1], [-.8, -.2], [.9, -.2]], i = Math.floor(v) % 4, k = v % 1, y = k * k * (3 - 2 * k), a = n[i], b = n[(i + 1) % 4]
  return [a[0] + (b[0] - a[0]) * y, a[1] + (b[1] - a[1]) * y - Math.sin(k * Math.PI) * .25]
}
