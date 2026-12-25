// Arayüz: sunucudan gelen gerçek olayları sahneye, koltuklara ve sohbete geçirir.
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { ROLLER, SEF, KOLTUK, durum, sefYap } from './durum.js'
import { bul, kisiSayisi, orta, portre, yerlestir } from './sahne.js'
import * as ses from './ses.js'
import { DILLER, dil, dilSec, t } from './dil.js'
import claude from '../logo/claude.svg'
import gemini from '../logo/gemini.svg'
import openai from '../logo/openai.svg'
import opencode from '../logo/opencode.svg'
import antigravity from '../logo/antigravity.svg'

const $ = s => document.querySelector(s), KOLTUKLAR = [SEF, ...ROLLER], EFOR = Object.fromEntries(['', 'low', 'medium', 'high', 'xhigh', 'max'].map(e => [e, t('efor.' + (e || 'default'))])), efor = e => (EFOR[e] ?? e).toLocaleLowerCase(dil)
const D = { katalog: [], roller: {}, kisitli: {}, korolar: {}, yazma: false, sef_doldur: true, onay: null, degisen: [], proje: null, mesajlar: [], isler: [], calisiyor: false }
let saatFarki = 0
function el(ad, sinif, ...ic) { const e = document.createElement(ad); if (sinif) e.className = sinif; e.append(...ic.filter(i => i != null)); return e }
const dugme = (sinif, yazi, f) => { const b = el('button', sinif, yazi); b.type = 'button'; b.onclick = f; return b }
// Logo modelin markasıdır; onu çalıştıran araç değil (Antigravity içindeki Claude da Claude logosu alır).
const logo = m => { const a = `${m.model} ${m.ad}`.toLowerCase(), i = el('img', 'logo'); i.src = /claude|fable|opus|sonnet|haiku/.test(a) ? claude : /gemini/.test(m.ad.toLowerCase()) ? gemini : /gpt|codex/.test(a) || m.provider === 'codex' ? openai : m.provider === 'opencode' ? opencode : antigravity; i.alt = ''; i.draggable = false; return i }
// Kayıtlı koltuk eski adı taşıyabilir; güncel ad katalogdadır.
const adi = s => D.katalog.find(a => a.saglayici === s.provider)?.modeller.find(m => m.secenekler.some(x => x.model === s.model))?.ad ?? s.ad
const resim = id => { const k = document.createElement('canvas'); portre(id, k); return k }
DOMPurify.addHook('afterSanitizeAttributes', a => { if (a.tagName === 'A') { if (!/^https?:/i.test(a.getAttribute('href') ?? '')) return a.removeAttribute('href'); a.target = '_blank'; a.rel = 'noopener noreferrer' } })
const bicimli = (sinif, metin) => { const e = el('div', sinif); e.innerHTML = DOMPurify.sanitize(marked.parse(metin, { gfm: true, breaks: true }), { FORBID_TAGS: ['style', 'form', 'input', 'button', 'img'], FORBID_ATTR: ['style', 'class', 'id'] }); return e }
const dakika = sn => { sn = Math.max(0, Math.round(sn)); return `${sn / 60 | 0}:${String(sn % 60).padStart(2, '0')}` }
const gecen = i => dakika((i.bit ?? Date.now() / 1000 + saatFarki) - i.bas)
function bildir(yazi, { kotu = false, geri } = {}) { const e = el('div', kotu ? 'kotu' : '', yazi); if (geri) e.append(dugme('', t('genel.geriAl'), () => { e.remove(); geri() })); $('#bildirim').append(e); setTimeout(() => e.remove(), kotu || geri ? 7000 : 3000) }

// ---- Sunucu
const anahtar = location.hash.slice(1) || sessionStorage.getItem('anahtar') || ''
sessionStorage.setItem('anahtar', anahtar); history.replaceState(null, '', location.pathname)
async function iste(yol, veri = {}) {
  try { const y = await fetch('/api/' + yol, { method: 'POST', headers: { 'X-Anahtar': anahtar }, body: JSON.stringify(veri) }), g = await y.json(); if (y.ok) return g; bildir(g.hata, { kotu: true }) }
  catch { bildir(t('bag.yanitYok'), { kotu: true }) }
  return false
}
async function dinle() {
  for (;;) {
    try {
      const y = await fetch('/api/olay', { headers: { 'X-Anahtar': anahtar } })
      if (y.status === 403) { kopuk(t('bag.anahtar')); return }
      const okur = y.body.pipeThrough(new TextDecoderStream()).getReader(); let kalan = ''; kopuk('')
      for (;;) { const { value, done } = await okur.read(); if (done) break; const s = (kalan + value).split('\n'); kalan = s.pop(); for (const o of s) if (o) olay(JSON.parse(o)) }
    } catch (h) { if (!(h instanceof TypeError)) console.error(h) }
    kopuk(t('bag.koptu')); await new Promise(r => setTimeout(r, 1500))
  }
}
const kopuk = yazi => { $('#kopuk').hidden = !yazi; $('#kopuk').textContent = yazi }

let ilk = true, katilan = new Set(), isaret, selam = []
function olay(o) {
  const { tip, ...v } = o
  if (tip === 'durum') { if (v.dil) dilSec(v.dil); else if (ilk) iste('dil', { dil, otomatik: true }); saatFarki = v.simdi - Date.now() / 1000; Object.assign(D, v); akisiKur(); kulis(); koltuklar(); projeYaz(); sahneyeGec(ilk); calisma(); korolar(); ayarYaz(); onayYaz(); degisenYaz(); ilk = false }
  else if (tip === 'katalog') { D.katalog = v.katalog; koltuklar(); const e = elde, i = istenen; kulis(); if (e || i) { istenen = i; elde = e && { ...e, kart: null }; secimYaz() }; akisBasi() }
  else if (tip === 'roller') { D.roller = v.roller; koltuklar(); sahneyeGec(); akisBasi(); korolar(); secimYaz(); if (v.kim === 'şef') altyazi(t('sahne.cagirdi', { calgi: KOLTUK[v.rol].calgi }), 5) }
  else if (tip === 'mesaj') { D.mesajlar.push(v.mesaj); akisaEkle(v.mesaj); if (v.mesaj.kim === 'sef') bitti(); if (v.mesaj.kim === 'hata') { sefYap('hata'); altyazi(t('sahne.sorun'), 5); selam.push(setTimeout(() => durum.sef === 'hata' && sefYap('bos'), 5000)) } }
  else if (tip === 'is') { const i = D.isler.findIndex(x => x.id === v.is.id); if (i < 0) D.isler.push(v.is); else D.isler[i] = v.is; akisaEkle(v.is); isDegisti(v.is, i < 0); koltuklar() }
  else if (tip === 'ayar') { Object.assign(D, v); ayarYaz(); korolar() }
  else if (tip === 'korolar') { D.korolar = v.korolar; korolar() }
  else if (tip === 'onay') { D.onay = v.onay; onayYaz() }
  else if (tip === 'degisen') { D.degisen = v.dosyalar; D.geri_alinabilir = v.geri_alinabilir; degisenYaz() }
  else if (tip === 'calisiyor') { D.calisiyor = v.deger; if (v.deger) { selam.forEach(clearTimeout); selam = []; ses.finalIptal(); katilan = new Set() } calisma(); if (v.durduruldu) { sefYap('bos'); altyazi('') } }
}

// ---- Sahne: yalnız gerçekten çalışan grup çalar
const calisanlar = () => D.isler.filter(i => i.durum === 'calisiyor')
function sahneyeGec(hemen = false) { for (const k of KOLTUKLAR) yerlestir(k.id, !!D.roller[k.rol], hemen) }
function calanlariYaz() { durum.calan = new Set(calisanlar().filter(i => KOLTUK[i.rol] && i.rol !== 'chief').map(i => KOLTUK[i.rol].id)) }
let altSure
function altyazi(yazi, sn) { $('#altyazi').textContent = yazi; clearTimeout(altSure); if (sn) altSure = setTimeout(() => altyazi(''), sn * 1000) }
function isDegisti(i, yeni) {
  calanlariYaz()
  if (i.rol === 'chief') { if (yeni) { sefYap('dusun'); altyazi(t('sahne.okuyor')) } return }
  const k = KOLTUK[i.rol]; if (!k) return // kullanıcının izin verdiği komut
  if (yeni) { katilan.add(k.id); sefYap('ver', k.id); altyazi(t('sahne.isaret', k)); clearTimeout(isaret); isaret = setTimeout(() => { if (durum.sef === 'ver') { sefYap(durum.calan.size ? 'yonet' : 'dusun'); altyazi('') } }, 1500) }
  else if (!durum.calan.size && durum.sef === 'yonet') sefYap('dusun')
}
function calisma() {
  calanlariYaz(); if (D.calisiyor) ses.prova.clear(); ses.calismaDegisti(D.calisiyor); if ($('#prova').lastChild) provaYaz(); $('#gonder').hidden = D.calisiyor; $('#durdur').hidden = !D.calisiyor; $('#durdur').disabled = false; $('#yeni').disabled = $('#izin-ver').disabled = $('#doldur').disabled = D.calisiyor; uygulaYaz()
  document.title = D.calisiyor ? t('baslik.caliyor') + ': Pixelharmonia' : document.hidden && !ilk ? t('baslik.bitti') + ': Pixelharmonia' : 'Pixelharmonia'
  if (D.calisiyor && durum.sef === 'bos') sefYap(durum.calan.size ? 'yonet' : 'dusun'); else if (!D.calisiyor && ['dusun', 'yonet', 'ver'].includes(durum.sef) && !selam.length) sefYap('bos')
  dusunuyor(); koltuklar()
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !D.calisiyor) document.title = 'Pixelharmonia' })
function bitti() { // şef son yanıtı verdi: çalan gruplarla final akoru, sonra selam
  const gruplar = [...katilan], bekle = gruplar.length && ses.ayar.kaynak === 'konser' ? ses.finalCal(gruplar) : 0
  selam = [setTimeout(() => { sefYap('selam'); altyazi(t('sahne.selam')) ; if (gruplar.length) durum.calan = new Set(gruplar) }, bekle * 1000), setTimeout(calanlariYaz, bekle * 1000 + 2400), setTimeout(() => { sefYap('bos'); altyazi(''); selam = [] }, bekle * 1000 + 4200)]
}

// ---- Kulis: modeller. Sürükle ya da tıkla, sonra koltuğa tıkla (ters sırayla da olur)
const seciliEfor = JSON.parse(localStorage.getItem('efor') || '{}'); let elde = null, istenen = null
const secenek = (a, m) => { const s = m.secenekler, ist = seciliEfor[a.saglayici + m.aile]; return s.find(x => x.efor === ist) || s.find(x => x.efor === '') || s.find(x => x.efor === 'medium') || s[0] }
function bilet(a, m) {
  const b = el('div', `bilet ${a.saglayici}`), ad = dugme('', m.ad, () => {}); b.append(logo({ ad: m.ad, provider: a.saglayici, model: m.aile }), ad)
  if (m.secenekler.length > 1) { const s = el('select'); s.title = t('kulis.dusunmeIpucu'); s.setAttribute('aria-label', t('kulis.dusunmeDuzeyi', m)); for (const x of m.secenekler) s.append(new Option(EFOR[x.efor] ?? x.efor, x.efor)); s.value = secenek(a, m).efor; s.onchange = () => { seciliEfor[a.saglayici + m.aile] = s.value; localStorage.setItem('efor', JSON.stringify(seciliEfor)); if (elde?.kart === b) elde = null, secimYaz() }; b.append(s) }
  const al = () => { const s = secenek(a, m); return { ad: m.ad, provider: a.saglayici, model: s.model, effort: s.effort, kart: b } }
  ad.onclick = e => { if (e.detail && b.suruklendi) return; if (istenen) { oturt(istenen, al()); istenen = null; secimYaz() } else { elde = elde?.kart === b ? null : al(); secimYaz() } }
  b.onpointerdown = e => { if (e.target.tagName !== 'SELECT') surukle(e, b, al) }
  return b
}
function kulis() {
  const k = $('#modeller'); elde = null; k.replaceChildren()
  for (const a of D.katalog) { k.append(el('h4', '', a.ad)); if (a.araniyor && !a.modeller.length) { k.append(el('p', 'yok', t('kulis.araniyor'))); continue } if (a.kurulu) k.append(...a.modeller.map(m => bilet(a, m))); if (a.neden || !a.modeller.length) k.append(el('p', 'yok', a.neden ? t('kulis.alinamadi', { detay: a.neden }) : t(a.kurulu ? 'kulis.yok' : 'kulis.kuruluDegil'))) }
  secimYaz()
}
function secimYaz() {
  document.querySelectorAll('.bilet').forEach(b => b.classList.toggle('secili', b === elde?.kart)); const p = $('#kulis-ipucu')
  p.textContent = elde ? t('kulis.nereye', elde) : istenen ? t('kulis.modelSec', { grup: KOLTUK[istenen].ad }) : D.roller.chief ? t('kulis.grubaSurukle') : t('kulis.kursuyeSurukle')
  p.classList.toggle('etkin', !!(elde || istenen)); hedefler(!!elde)
}
const uygunDegil = (id, m) => { const r = D.kisitli[KOLTUK[id].rol]; if (m && r && !r.araclar.includes(m.provider)) return r.neden; return m?.provider === 'opencode' && id !== 'kod' ? t('s.opencodeKisit') : '' }
async function oturt(id, m) {
  const k = KOLTUK[id], neden = uygunDegil(id, m); if (neden) return bildir(neden, { kotu: true })
  if (await iste('rol', { rol: k.rol, provider: m.provider, model: m.model, effort: m.effort })) { const ad = m.ad.replace(/ \d+(\.\d+)?/, ''); altyazi(id === 'sef' ? t('sahne.kursuyeCikiyor', { ad }) : t('sahne.geliyor', { calgi: k.calgi, ad }), 3.5) } // Piksel yazı tipinde 5, S gibi okunuyor.
}
async function kaldir(id) { const eski = D.roller[KOLTUK[id].rol]; if (eski && await iste('rol', { rol: KOLTUK[id].rol })) bildir(t('sahne.ayrildi', { grup: KOLTUK[id].ad }), { geri: () => oturt(id, eski) }) }
const ETIKET = { sef: [50, 66], kod: [35, 65], akil: [50, 48], ara: [50, 37], hata: [83, 62], test: [78, 40], gorsel: [15.5, 60], ekran: [25, 42] }
function hedefler(ac) {
  $('#rozetler').hidden = ac // Sürüklerken aynı yerde koltuk adları durur.
  $('#etiketler').replaceChildren(...(ac ? KOLTUKLAR.map(k => { const s = el('span', uygunDegil(k.id, elde) ? 'kapali' : '', k.id === 'sef' ? t('sahne.kursu') : k.ad); s.dataset.id = k.id; [s.style.left, s.style.top] = ETIKET[k.id].map(y => y + '%'); return s }) : []))
  document.querySelectorAll('.koltuk').forEach(b => b.classList.toggle('hedef', ac && !uygunDegil(b.dataset.id, elde)))
}
const altinda = (x, y) => document.elementFromPoint(x, y)?.closest('.koltuk')?.dataset.id ?? (document.elementFromPoint(x, y)?.id === 'sahne' ? bul(x, y) : null)
function surukle(e, kaynak, al, cikinca) {
  if (e.button) return; const x0 = e.clientX, y0 = e.clientY; let hayalet, m; kaynak.suruklendi = false
  const isaretle = id => { if (uygunDegil(id ?? 'sef', m)) id = null; durum.vurgu = id === 'sef' ? null : id; document.querySelectorAll('.koltuk, #etiketler span').forEach(k => k.classList.toggle('etkin', k.dataset.id === id)) }
  const hareket = v => {
    if (!hayalet) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 6) return; m = al(); elde = m; kaynak.suruklendi = true; hayalet = el('div', `bilet surukle ${m.provider}`, logo(m), el('button', '', adi(m))); document.body.append(hayalet); hedefler(true) }
    hayalet.style.left = v.clientX + 'px'; hayalet.style.top = v.clientY + 'px'; isaretle(altinda(v.clientX, v.clientY))
  }
  const son = v => {
    for (const [t, f] of Object.entries({ pointermove: hareket, pointerup: son, pointercancel: son, keydown: tus })) removeEventListener(t, f)
    if (!hayalet) return; hayalet.remove(); isaretle(null); elde = null; secimYaz(); setTimeout(() => { kaynak.suruklendi = false })
    if (v.type !== 'pointerup') return; const id = altinda(v.clientX, v.clientY); if (id) { if (id !== kaynak.dataset.id) oturt(id, m) } else cikinca?.()
  }
  const tus = v => { if (v.key === 'Escape') son(v) }
  addEventListener('pointermove', hareket); addEventListener('pointerup', son); addEventListener('pointercancel', son); addEventListener('keydown', tus)
}

// ---- Koltuklar
for (const k of KOLTUKLAR) {
  const b = dugme('koltuk', null, () => { if (!b.suruklendi) koltukTikla(k.id) }); b.dataset.id = k.id; b.append(resim(k.id), el('b', '', k.ad), el('small', '', k.calgi), el('em')); b.logo = null; $('#koltuklar').append(b)
  b.onpointerdown = e => { const s = D.roller[k.rol]; if (s) surukle(e, b, () => s, () => kaldir(k.id)) }
  b.onpointerenter = () => { durum.ustunde = k.id }; b.onpointerleave = () => { durum.ustunde = null }
}
// Sahnede oturan her modelin logosu, figürün ortasında; altında küçük adı.
function rozetYaz(k, s) {
  $(`#rozetler [data-id=${k.id}]`)?.remove(); if (!s) return
  const r = el('div', 'rozet', logo(s), el('span', '', adi(s).replace(/^Claude /, ''))); r.dataset.id = k.id; [r.style.left, r.style.top] = orta(k.id).map(y => y + '%'); $('#rozetler').append(r)
}
function koltuklar() {
  for (const k of KOLTUKLAR) {
    const b = $(`.koltuk[data-id=${k.id}]`), s = D.roller[k.rol], son = D.isler.findLast(i => i.rol === k.rol), calar = son?.durum === 'calisiyor'
    for (const [c, d] of Object.entries({ dolu: s, bosta: !s, caliyor: calar, hatali: son?.durum === 'hata' })) b.classList.toggle(c, !!d)
    b.querySelector('em').textContent = calar ? t(k.id === 'sef' ? 'koltuk.dusunuyor' : 'koltuk.caliyor', { sure: gecen(son) }) : s ? adi(s) + (s.efor ? `, ${efor(s.efor)}` : '') : t('koltuk.bos')
    b.title = (s ? `${k.ad}: ${adi(s)}${s.kim === 'şef' ? `. ${t('koltuk.sefCagirdi')}` : ''}` : `${t('koltuk.bosIpucu', { grup: k.ad })}${D.kisitli[k.rol] ? `. ${D.kisitli[k.rol].neden}` : ''}`)
    const anahtar = s ? `${s.provider} ${s.model} ${adi(s)}` : null
    if (b.logo !== anahtar) { b.logo = anahtar; b.querySelector('.logo')?.remove(); if (s) b.append(logo(s)); rozetYaz(k, s) }
  }
}
function koltukTikla(id) {
  const k = KOLTUK[id]; 
  if (elde) { const m = elde; elde = null; secimYaz(); return oturt(id, m) }
  if (!D.roller[k.rol]) { istenen = istenen === id ? null : id; genis(null, false); sekme('modeller'); return secimYaz() }
  const s = D.roller[k.rol], son = D.isler.findLast(i => i.rol === k.rol), kutu = $('#grup-kutu'), calar = son?.durum === 'calisiyor'
  const sira = el('div', 'sira', dugme('', t('koltuk.degistir'), () => { kutu.hidePopover(); istenen = id; secimYaz() }), dugme('', t('koltuk.cikar'), () => { kutu.hidePopover(); kaldir(id) })); if (calar) sira.childNodes.forEach(b => { b.disabled = true })
  kutu.replaceChildren(el('div', 'ust', el('div', '', el('h3', '', id === 'sef' ? k.ad : `${k.ad}: ${k.calgi}`), el('small', '', [`${adi(s)}.`, s.efor && t('koltuk.dusunme', { duzey: efor(s.efor) }), t(s.kim === 'şef' ? 'koltuk.sefCagirdi' : 'koltuk.senSectin'), id !== 'sef' && t('koltuk.calgici', { n: kisiSayisi(id) })].filter(Boolean).join(' '))), resim(id)),
    ...(id === 'sef' ? [] : son ? [el('h5', '', t(calar ? 'koltuk.simdikiIs' : 'koltuk.sonIs', { sure: gecen(son) })), el('p', 'gorev', son.gorev), ...(son.yanit ? [el('h5', '', t(son.durum === 'bitti' ? 'koltuk.yaniti' : 'koltuk.hata')), bicimli('m son', son.yanit)] : [])] : [el('p', '', t('koltuk.isYok'))]), sira)
  kutu.showPopover(); const y = $(`.koltuk[data-id=${id}]`).getBoundingClientRect(); kutu.style.left = Math.max(8, Math.min(innerWidth - kutu.offsetWidth - 8, y.x)) + 'px'; kutu.style.top = Math.max(60, y.top - kutu.offsetHeight - 8) + 'px'
}
const sahne = $('#sahne')
sahne.onpointermove = e => { const id = bul(e.clientX, e.clientY); durum.ustunde = id; sahne.style.cursor = id ? 'pointer' : ''; sahne.title = id ? $(`.koltuk[data-id=${id}]`).title : '' }
sahne.onpointerleave = () => { durum.ustunde = null }; sahne.onclick = e => { const id = bul(e.clientX, e.clientY); if (id) koltukTikla(id) }

// ---- Sohbet
const akis = $('#akis'), dipte = () => akis.scrollHeight - akis.scrollTop - akis.clientHeight < 60, dibe = () => { akis.scrollTop = akis.scrollHeight; $('#asagi').hidden = true }
function akisiKur() { akis.replaceChildren(); for (const o of [...D.mesajlar, ...D.isler].sort((a, b) => a.id - b.id)) akisaEkle(o, true); akisBasi(); dusunuyor(); dibe() }
function akisaEkle(o, sessizce) {
  if (o.rol === 'chief') return dusunuyor(); const alt = dipte(), eski = akis.querySelector(`[data-no="${o.id}"]`); let e
  if (o.rol) {
    const k = KOLTUK[o.rol], bitti = o.durum !== 'calisiyor', saat = el('time', '', ['hata', 'durdu'].includes(o.durum) ? t(`sohbet.${o.durum}Sure`, { sure: gecen(o) }) : gecen(o)); if (!bitti) saat.dataset.is = o.id
    e = el('details', `is ${bitti ? '' : 'calisiyor'} ${o.durum === 'hata' ? 'hata-is' : ''}`, el('summary', '', k ? resim(k.id) : null, el('span', '', k ? o.yaz ? t('sohbet.yaziyor', { grup: k.ad }) : k.ad : t('sohbet.komut'), el('small', '', o.gorev)), saat), el('div', 'is-ic', ...(k ? [el('h5', '', t('sohbet.verilenIs', o)), el('p', 'gorev', o.gorev)] : [el('code', 'komut', o.gorev)]), ...(o.yanit ? [el('h5', '', t(o.durum === 'bitti' ? 'sohbet.yanit' : 'sohbet.neOldu')), bicimli('m', o.yanit)] : [])))
    if (eski) e.open = eski.open
  } else e = ['sef', 'sef-ara'].includes(o.kim) ? bicimli(`m ${o.kim}`, o.metin) : el('div', `m ${o.kim}`, o.metin)
  e.dataset.no = o.id; if (eski) eski.replaceWith(e); else { akis.querySelector('.basla')?.remove(); akis.insertBefore(e, akis.querySelector('.dusunuyor')) }
  if (sessizce) return; if (o.kim === 'sef' && alt) { dibe(); if (e.offsetHeight > akis.clientHeight - 40) akis.scrollTop += e.getBoundingClientRect().top - akis.getBoundingClientRect().top - 8 } else if (alt || o.kim === 'kullanici') dibe(); else if (!eski) $('#asagi').hidden = false
}
const uzunMu = (e, i) => { if (Date.now() / 1000 + saatFarki - i.bas > 60) e.querySelector('.uzun').textContent = t('sohbet.uzun') }
function dusunuyor() {
  const i = calisanlar().find(i => i.rol === 'chief'), var_ = akis.querySelector('.dusunuyor'); if (!i) return var_?.remove(); const alt = dipte()
  const saat = el('time', '', gecen(i)); saat.dataset.is = i.id; const e = el('div', 'dusunuyor', resim('sef'), el('span', '', t('sohbet.dusunuyor') + ' ', saat, el('small', 'uzun'))); uzunMu(e, i); if (var_) var_.replaceWith(e); else akis.append(e); if (alt) dibe()
}
setInterval(() => { if (!D.calisiyor) return; for (const s of akis.querySelectorAll('[data-is]')) { const i = D.isler.find(i => i.id === +s.dataset.is); if (i) { s.textContent = gecen(i); const d = s.closest('.dusunuyor'); if (d) uzunMu(d, i) } } koltuklar() }, 1000)
function akisBasi() { // boş sohbet: sıradaki adımı gösterir
  akis.querySelector('.basla')?.remove(); if (D.mesajlar.length) return; const p = !!D.proje, s = !!D.roller.chief, adim = (tamam, simdi, yazi, b) => el('li', tamam ? 'tamam' : simdi ? 'simdi' : '', el('span', '', yazi), tamam ? null : b)
  const e = el('div', 'basla', el('h3', '', t(p && s ? 'sohbet.hazir' : 'sohbet.hazirlik')), el('p', '', t(p && s ? 'sohbet.hazirAlt' : 'sohbet.hazirlikAlt')))
  if (p && s) e.append(el('div', 'oneri', ...[t('sohbet.oneri1'), t('sohbet.oneri2'), t('sohbet.oneri3')].map(m => dugme('', m, () => { $('#metin').value = m; $('#metin').focus() }))))
  else e.append(el('ol', '', adim(p, true, p ? t('sohbet.adimProjeTamam', { ad: D.proje.split(/[\\/]/).pop() }) : t('sohbet.adimProje'), dugme('ana', t('ust.klasorSec'), klasorSec)), adim(s, p, s ? t('sohbet.adimSefTamam', { ad: adi(D.roller.chief) }) : t('sohbet.adimSef'), null)))
  akis.prepend(e)
}
const metin = $('#metin')
$('#yaz').onsubmit = async e => { e.preventDefault(); const m = metin.value; if (!m.trim() || D.calisiyor) return; ses.sesAc(); if (await iste('mesaj', { metin: m }) && metin.value === m) metin.value = '' }
metin.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#yaz').requestSubmit() } }
$('#durdur').onclick = () => { $('#durdur').disabled = true; iste('durdur') }; $('#asagi').onclick = dibe; akis.onscroll = () => { if (dipte()) $('#asagi').hidden = true }
$('#yeni').onclick = async () => { if (D.mesajlar.length && await iste('yeni')) bildir(t('sohbet.yeniBasladi')) }

// ---- Üst çubuk
function projeYaz() { const b = $('#proje b'); b.textContent = D.proje ? D.proje.split(/[\\/]/).pop() : t('ust.klasorSec'); $('#proje').title = D.proje ?? ''; $('#yol').placeholder = D.windows ? 'C:\\Projects\\my-app' : '~/projects/my-app' }
async function klasorSec() { bildir(t('proje.aciliyor')); if ((await iste('proje-sor')).secildi) $('#proje-kutu').hidePopover() }
$('#klasor-sec').onclick = klasorSec; $('#yol-form').onsubmit = async e => { e.preventDefault(); if (await iste('proje', { yol: $('#yol').value.trim().replace(/^"|"$/g, '') })) $('#proje-kutu').hidePopover() }
$('#yenile').onclick = e => { e.target.disabled = true; iste('katalog').finally(() => { e.target.disabled = false }) }
function genis(e, ac = !document.body.classList.contains('genis')) { document.body.classList.toggle('genis', ac); $('#genis').ariaPressed = ac; $('#genis').textContent = t(ac ? 'ust.panelGoster' : 'ust.buyut') } $('#genis').onclick = genis
for (const [d, k, sag] of [['#proje', '#proje-kutu'], ['#izin', '#izin-kutu'], ['#kota', '#kota-kutu', true], ['#muzik', '#muzik-kutu', true]]) $(k).addEventListener('toggle', e => { if (e.newState !== 'open') return; const y = $(d).getBoundingClientRect(), g = $(k).offsetWidth; $(k).style.top = y.bottom + 6 + 'px'; $(k).style.left = Math.max(8, sag ? y.right - g : y.x) + 'px' })

// ---- Korolar: kayıtlı düzenler
function sekme(ad) { for (const s of ['modeller', 'korolar']) { $(`#s-${s}`).ariaSelected = s === ad; $(`#${s}-alani`).hidden = s !== ad } }
$('#s-modeller').onclick = () => sekme('modeller'); $('#s-korolar').onclick = () => { sekme('korolar'); korolar() }
const ayniKoro = k => D.sef_doldur === k.sef_doldur && KOLTUKLAR.every(({ rol }) => ['provider', 'model', 'effort'].every(a => D.roller[rol]?.[a] === k.roller[rol]?.[a]))
function korolar() {
  const l = Object.entries(D.korolar).sort(([a], [b]) => a.localeCompare(b, dil))
  $('#korolar').replaceChildren(...(l.length ? l.map(([ad, k]) => {
    const dolu = KOLTUKLAR.filter(x => k.roller[x.rol]), sef = k.roller.chief, b = dugme('', null, async () => { const y = await iste('koro', { is: 'ac', ad }); if (y) { altyazi(t('sahne.koro', { ad }), 3.5); if (y.not) bildir(y.not, { kotu: true }) } })
    b.append(el('b', '', ad), el('small', '', [sef ? t('sohbet.adimSefTamam', { ad: adi(sef) }) : t('koro.sefsiz'), t('koro.gruplar', { n: dolu.length - !!sef }), k.sef_doldur && t('koro.kalaniSef')].filter(Boolean).join(', '))); b.title = dolu.map(x => `${x.ad}: ${adi(k.roller[x.rol])}`).join('\n')
    const portreler = dolu.map(x => { const c = resim(x.id); c.title = `${x.ad}: ${adi(k.roller[x.rol])}`; return c }), sil = dugme('ince', t('genel.sil'), async () => { if (await iste('koro', { is: 'sil', ad })) bildir(t('koro.silindi', { ad })) }); sil.setAttribute('aria-label', t('koro.silEtiket', { ad }))
    return el('div', `koro ${ayniKoro(k) ? 'sahnede' : ''}`, b, el('div', '', ...portreler, sil)) }) : [el('p', '', t('koro.bos'))]))
}
$('#koro-form').onsubmit = async e => { e.preventDefault(); const ad = $('#koro-ad').value.trim(), vardi = ad in D.korolar; if (await iste('koro', { is: 'kaydet', ad })) { $('#koro-ad').value = ''; bildir(t(vardi ? 'koro.guncellendi' : 'koro.kaydedildi', { ad })) } }
$('#doldur').onchange = async e => { if (!await iste('ayar', { sef_doldur: e.target.checked })) e.target.checked = D.sef_doldur }

// ---- Yazma izni, komut onayı, değişen dosyalar
function ayarYaz() { $('#doldur').checked = D.sef_doldur; $('#izin').classList.toggle('acik', D.yazma); $('#izin b').textContent = t(D.yazma ? 'ust.acik' : 'ust.kapali'); $('#izin-ver').textContent = t(D.yazma ? 'izin.kapat' : 'izin.ac') }
$('#izin-ver').onclick = async e => { e.target.disabled = true; const ac = !D.yazma; if (ac) bildir(t('izin.hazirlaniyor')); if (await iste('ayar', { yazma: ac })) $('#izin-kutu').hidePopover(); e.target.disabled = false }
function onayYaz() {
  const o = D.onay, k = $('#onay'); k.hidden = !o; if (!o) return
  const ver = karar => { k.querySelectorAll('button').forEach(b => { b.disabled = true }); iste('onay', { id: o.id, karar }) }
  k.replaceChildren(el('b', '', t('onay.baslik')), el('code', '', o.komut), el('small', '', t('onay.uyari')), el('div', '', dugme('ana', t('onay.calistir'), () => ver('izin')), dugme('', t('onay.hep'), () => ver('hep')), dugme('', t('onay.red'), () => ver('red'))))
  altyazi(t('sahne.izinBekliyor'), 6); if (document.hidden) document.title = t('baslik.izin') + ': Pixelharmonia'
}
const say = (d, a) => d.reduce((t, x) => t + x[a], 0), fark = $('#fark'), secilmeyen = new Set(), secilenler = () => D.degisen.map(x => x.yol).filter(y => !secilmeyen.has(y)); let acikDosya
function degisenYaz() {
  const d = D.degisen, k = $('#degisen'); k.hidden = !d.length && !D.geri_alinabilir
  if (d.length) k.replaceChildren(el('span', '', t('fark.degisti', { n: d.length }) + ' ', el('b', 'arti', `+${say(d, 'ekle')}`), ' ', el('b', 'eksi', `-${say(d, 'sil')}`)), dugme('ana', t('fark.incele'), () => { farkYaz(); fark.showModal() }))
  else k.replaceChildren(el('span', '', t('fark.uygulandi')), dugme('', t('genel.geriAl'), async () => { if (await iste('degisiklik', { is: 'geri-al' })) bildir(t('fark.geriAlindi')) }))
  if (fark.open) d.length ? farkYaz() : fark.close()
}
function uygulaYaz() { const n = secilenler().length; $('#uygula').disabled = $('#vazgec').disabled = D.calisiyor || !n; $('#uygula').textContent = n === D.degisen.length ? t('fark.uygula') : t('fark.uygulaN', { n }) }
async function farkYaz(yol = acikDosya) {
  const d = D.degisen; acikDosya = d.some(x => x.yol === yol) ? yol : (d.find(x => x.ekle + x.sil) ?? d[0]).yol
  $('#fark-liste').replaceChildren(...d.map(x => { const b = dugme('', x.yol, () => farkYaz(x.yol)); b.append(el('small', '', t(x.cakisma ? 'fark.cakisma' : 'fark.' + x.tur), ' ', el('span', 'arti', `+${x.ekle}`), ' ', el('span', 'eksi', `-${x.sil}`))); if (x.yol === acikDosya) b.setAttribute('aria-current', 'true'); const s = el('input'); s.type = 'checkbox'; s.checked = !secilmeyen.has(x.yol); s.setAttribute('aria-label', t('fark.secili', x)); s.onchange = () => { s.checked ? secilmeyen.delete(x.yol) : secilmeyen.add(x.yol); uygulaYaz() }; return el('li', '', s, b) })); uygulaYaz()
  const y = await iste('degisiklik', { is: 'fark', yol: acikDosya }); if (y) $('#fark-metin').replaceChildren(...y.fark.split('\n').slice(/^---/.test(y.fark) ? 2 : 0, 4000).map(s => el('span', { '+': 'a', '-': 'e', '@': 'b' }[s[0]] ?? '', s || ' ')))
}
$('#fark-kapat').onclick = () => fark.close(); $('#uygula').onclick = () => iste('degisiklik', { is: 'uygula', yollar: secilenler() })
$('#vazgec').onclick = e => { const b = e.target; if (b.dataset.emin) { delete b.dataset.emin; b.textContent = t('fark.vazgec'); iste('degisiklik', { is: 'vazgec', yollar: secilenler() }) } else { b.dataset.emin = 1; b.textContent = t('fark.emin'); setTimeout(() => { delete b.dataset.emin; b.textContent = t('fark.vazgec') }, 4000) } }

// ---- Kullanım
const kisa = n => new Intl.NumberFormat(dil, { notation: 'compact', maximumFractionDigits: 1 }).format(n), yuzde = n => new Intl.NumberFormat(dil, { style: 'percent' }).format(n / 100)
const pencere = p => p === 300 ? t('kota.besSaat') : p === 10080 ? t('kota.hafta') : typeof p === 'number' ? t('kota.dakika', { n: p }) : p
async function kotaYaz(yenile) {
  if (!$('#kotalar').childElementCount) $('#kotalar').textContent = t('kota.okunuyor'); $('#kota-yenile').disabled = true
  const y = await iste('kullanim', { gun: +$('#gun').value, yenile }); $('#kota-yenile').disabled = false; if (!y) return
  const an = z => new Date(z * 1000).toLocaleString(dil, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), ad = Object.fromEntries(D.katalog.map(a => [a.saglayici, a.ad]))
  $('#kotalar').replaceChildren(...y.kotalar.flatMap(k => k.satirlar.length ? k.satirlar.map(s => { const b = el('b'), e = el('div', `kota ${s.kalan <= 10 ? 'bitik' : s.kalan <= 30 ? 'az' : ''}`, el('span', '', `${ad[k.saglayici]}: ${[s.ad, pencere(s.pencere)].filter(Boolean).join(', ')}`), el('span', '', t('kota.kaldi', { yuzde: yuzde(s.kalan) })), el('i', '', b), s.yenilenme ? el('small', '', t('kota.yenilenir', { an: an(s.yenilenme) })) : null); b.style.width = s.kalan + '%'; return e }) : [el('p', '', `${ad[k.saglayici]}: ${k.neden}`)]))
  const tablo = el('table'); tablo.append(el('tr', '', ...['grup', 'mesaj', 'girdi', 'onbellek', 'cikti', 'sure'].map(b => el('th', '', t('kota.' + b)))), ...y.satirlar.map(s => el('tr', '', el('td', '', KOLTUK[s.rol]?.ad ?? s.rol, ' ', el('small', '', s.ad)), ...[s.mesaj + (s.hatali ? ` (${t('kota.hatali', { n: s.hatali })})` : ''), kisa(s.input), kisa(s.cached), kisa(s.output), dakika(s.saniye)].map(v => el('td', '', '' + v)))))
  const eksik = say(y.satirlar, 'sayilmayan'); $('#harcama').replaceChildren(...(y.satirlar.length ? [tablo, ...(eksik ? [el('p', '', t('kota.bilinmiyor', { n: eksik }))] : [])] : [el('p', '', t('kota.isYok'))]))
}
$('#kota-kutu').addEventListener('toggle', e => { if (e.newState === 'open') kotaYaz() }); $('#gun').onchange = () => kotaYaz(); $('#kota-yenile').onclick = () => kotaYaz(true)

// ---- Müzik
function muzikYaz(hata) {
  if (hata) bildir(hata, { kotu: true }); const { liste, sira, caliyor } = ses.muzikler(), a = ses.ayar
  $('#muzik b').textContent = a.kaynak === 'konser' ? t('muzik.konserKisa') : liste[sira].ad; $('#sessiz').textContent = t(a.sessiz ? 'ust.sesAc' : 'ust.sustur'); $('#sessiz').ariaPressed = a.sessiz
  $(`[name=kaynak][value=${a.kaynak}]`).checked = true; $('#liste-alani').hidden = a.kaynak !== 'dosya'; $('#duzey').value = a.duzey; $('#surekli').checked = a.surekli
  $('#liste').replaceChildren(...liste.map((m, i) => { const l = el('li', i === sira ? 'simdi' : '', dugme(i === sira && caliyor ? 'cal dur' : 'cal', m.ad, () => { if (i === sira && caliyor) ses.uygula(false); else ses.muzikSec(m.id); muzikYaz() }), m.hazir ? '' : dugme('ince', t('genel.sil'), async () => { await ses.muzikSil(m.id); muzikYaz() })); if (!m.hazir) l.lastChild.setAttribute('aria-label', t('muzik.sarkiSil', m)); return l }))
}
// Prova: gruplar iş yokken elle açılıp kapanır; iş başlayınca kendiliğinden susar.
const provaYaz = () => { document.querySelectorAll('#prova button').forEach(b => { b.disabled = D.calisiyor; b.ariaPressed = b.dataset.id ? ses.prova.has(b.dataset.id) : ses.prova.size === ROLLER.length }); $('#prova').lastChild.textContent = t(ses.prova.size ? 'muzik.hepsiniSustur' : 'muzik.hepsiniAc') }
const provaDegis = f => { f(); if (ses.prova.size) ses.sesAc(); ses.uygula(); provaYaz() }
for (const r of ROLLER) { const b = dugme('', r.calgi, () => provaDegis(() => ses.prova.delete(r.id) || ses.prova.add(r.id))); b.dataset.id = r.id; $('#prova').append(b) }
$('#prova').append(dugme('ince', '', () => provaDegis(() => ses.prova.size ? ses.prova.clear() : ROLLER.forEach(r => ses.prova.add(r.id))))); provaYaz()
const muzikAyar = v => { Object.assign(ses.ayar, v); if (ses.ayar.kaynak === 'konser') ses.sesAc(); ses.uygula(); muzikYaz() }
document.querySelectorAll('[name=kaynak]').forEach(r => { r.onchange = () => muzikAyar({ kaynak: r.value }) }); $('#duzey').oninput = e => muzikAyar({ duzey: +e.target.value, sessiz: false }); $('#surekli').onchange = e => muzikAyar({ surekli: e.target.checked }); $('#sessiz').onclick = () => muzikAyar({ sessiz: !ses.ayar.sessiz })
$('#dosya').onchange = async e => { try { await ses.muzikEkle([...e.target.files]) } catch { bildir(t('muzik.saklanamadi'), { kotu: true }) } e.target.value = ''; ses.uygula(); muzikYaz() }
ses.muzikDegisince(muzikYaz); muzikYaz(); ses.muzikYukle().then(() => { ses.uygula(); muzikYaz() }, () => {})
addEventListener('pointerdown', () => { if (D.calisiyor && ses.ayar.kaynak === 'konser') ses.sesAc() }) // sayfa iş sürerken yenilendiyse

addEventListener('keydown', e => { if (e.key === 'Escape') { elde = istenen = null; secimYaz() } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input, textarea, select')) genis() })
// ---- Dil
const dilKutu = $('#dil'); for (const [kod, ad] of Object.entries(DILLER)) dilKutu.append(new Option(ad, kod)); dilKutu.value = dil
dilKutu.onchange = async () => { if (await iste('dil', { dil: dilKutu.value })) dilSec(dilKutu.value); else dilKutu.value = dil }
for (const o of $('#gun').options) o.textContent = t('kota.gun', { n: o.value })

/** Paket denetimi (`--self-test`): metinler, çalgı kayıtları ve şarkı bu pencerede gerçekten çalışıyor mu. */
globalThis.sina = async () => {
  const k = document.documentElement; k.dataset.sina = '...'; const s = { dil, koltuk: document.querySelectorAll('.koltuk').length, bosMetin: [...document.querySelectorAll('[data-t]')].filter(e => !e.textContent).length, mp3: new Audio().canPlayType('audio/mpeg') }
  try { s.sarki = await ses.sina() } catch (h) { s.hata = String(h) } k.dataset.sina = JSON.stringify(s)
}
dinle()
