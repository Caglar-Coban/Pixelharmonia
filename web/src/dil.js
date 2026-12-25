// Arayüz metinleri. Aynı dosyaları motor da okur (pixelharmonia/dil.py).
import en from '../../pixelharmonia/diller/en.json'
import tr from '../../pixelharmonia/diller/tr.json'
import de from '../../pixelharmonia/diller/de.json'
import es from '../../pixelharmonia/diller/es.json'
import fr from '../../pixelharmonia/diller/fr.json'
import pt from '../../pixelharmonia/diller/pt.json'
import ru from '../../pixelharmonia/diller/ru.json'
import ja from '../../pixelharmonia/diller/ja.json'
import ko from '../../pixelharmonia/diller/ko.json'
import zh from '../../pixelharmonia/diller/zh.json'
const METINLER = { en, tr, de, es, fr, pt, ru, ja, ko, zh }
export const DILLER = { en: 'English', tr: 'Türkçe', de: 'Deutsch', es: 'Español', fr: 'Français', pt: 'Português', ru: 'Русский', ja: '日本語', ko: '한국어', zh: '简体中文' }
const secilen = localStorage.getItem('dil')
export const dil = METINLER[secilen] ? secilen : (navigator.languages ?? [navigator.language]).map(d => d.slice(0, 2).toLowerCase()).find(d => METINLER[d]) ?? 'en'
export const t = (anahtar, deger = {}) => (METINLER[dil][anahtar] ?? en[anahtar] ?? anahtar).replace(/\{(\w+)\}/g, (tam, ad) => deger[ad] ?? tam)
/** Dil değişince sayfa baştan açılır; konuşma ve iş motorda durduğu için kaybolmaz. */
export function dilSec(kod) { if (kod === dil && secilen === kod) return; localStorage.setItem('dil', kod); location.reload() }
document.documentElement.lang = dil === 'zh' ? 'zh-Hans' : dil
for (const [nitelik, yaz] of Object.entries({ t: (e, m) => { e.textContent = m }, ti: (e, m) => { e.title = m }, tp: (e, m) => { e.placeholder = m }, ta: (e, m) => e.setAttribute('aria-label', m) }))
  for (const e of document.querySelectorAll(`[data-${nitelik}]`)) yaz(e, t(e.dataset[nitelik]))
