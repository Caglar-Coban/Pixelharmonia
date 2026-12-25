// Konser sahnesi. Yalnız `durum` içindekini çizer; motoru ve arayüzü bilmez.
import { ROLLER, durum, vurus, sure, baget } from './durum.js'
const W = 640, H = 360, tuval = document.querySelector('#sahne'), cikis = tuval.getContext('2d')
const yeni = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k }
const resim = yeni(), ekran = resim.getContext('2d')
let c = ekran
const R = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(Math.round(x), Math.round(y), w, h) }
const disk = (x, y, r, renk, ry = r) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + ry * .7)))); R(x - w, y + j, w * 2 + 1, 1, renk) } }
function cizgi(x0, y0, x1, y1, renk, k = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, k, renk) }
const rast = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s) }
const OX = 320, OY = 262, BAS = .52
// ---- Kadro: gerçek orkestra düzeni (şefin çevresinde yaylar, geriye doğru yükselen basamaklar)
const kadro = []
function yay(rol, alet, r, a0, a1, ara, yuk = 0) { // r yarıçapında, a0..a1 derece arasında eşit aralıkla oturt
  const nok = []; let top = 0, on = null
  for (let a = a0; a <= a1 + .01; a += .5) { const t = a * Math.PI / 180, x = OX + r * Math.cos(t), y = OY - r * BAS * Math.sin(t) - yuk; if (on) top += Math.hypot(x - on[0], (y - on[1]) * 1.5); on = [x, y]; nok.push([x, y, top]) }
  const n = Math.max(1, Math.floor(top / ara) + 1)
  for (let i = 0; i < n; i++) { const h = n === 1 ? top / 2 : top * i / (n - 1), p = nok.find(q => q[2] >= h - .001) || nok.at(-1); koy(rol, typeof alet === 'function' ? alet(i, n) : alet, p[0], p[1], i) }
}
function koy(rol, alet, x, y, i = 0) { const s = kadro.length; kadro.push({ rol, alet, x: Math.round(x), y: Math.round(y), d: Math.max(-1, Math.min(1, (OX - x) / 95)), s, i, ten: rast(s) * 5 | 0, sac: rast(s + .3) * 7 | 0, tip: rast(s + .6) * 6 | 0, k: rast(s + .9) < .5 }) }
yay('kod', 'keman', 64, 116, 172, 17); yay('kod', 'keman', 92, 117, 173, 17); yay('kod', 'keman', 120, 119, 174, 17); yay('kod', 'keman', 148, 121, 174, 17, 1)
yay('kod', 'viyola', 64, 30, 64, 17); yay('kod', 'viyola', 92, 34, 63, 17); yay('kod', 'cello', 74, 3, 20, 19); yay('kod', 'cello', 102, 4, 27, 19); yay('kod', 'cello', 130, 14, 58, 21); yay('kod', 'bas', 160, 7, 36, 21, 1)
yay('akil', 'flut', 92, 73, 107, 17); yay('akil', 'klarnet', 120, 68, 112, 17); yay('akil', 'fagot', 149, 66, 114, 18, 7)
yay('ara', 'trompet', 180, 62, 118, 18, 13); yay('ara', i => i < 5 ? 'korno' : i < 9 ? 'trombon' : 'tuba', 207, 64, 116, 19, 20)
yay('test', i => ['timpani', 'timpani', 'trampet', 'davul', 'zil'][i], 204, 32, 55, 25, 20)
yay('ekran', i => ['ksilofon', 'can', 'ksilofon'][i], 204, 126, 144, 30, 20)
koy('gorsel', 'arp', 112, 198); koy('gorsel', 'arp', 92, 222); koy('gorsel', 'arp', 81, 249)
koy('hata', 'piyano', 519, 212); koy('hata', 'piyano', 545, 244)
kadro.sort((a, b) => a.y - b.y)
const koro = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 22 - k; i++) koro.push({ x: OX + (i - (21 - k) / 2) * 12.6, y: 91 + k * 9, s: koro.length + 300, ten: rast(koro.length + 300) * 5 | 0, sac: rast(koro.length + 400) * 7 | 0, k: i < 11 })
koro.sort((a, b) => a.y - b.y)

const TEN = [['#f6cba8', '#d99f7c'], ['#e8ae82', '#c48660'], ['#c98a5e', '#a06a44'], ['#8d5a3b', '#6c4129'], ['#fbdcc0', '#e0b090']]
const SAC = [['#2a1a18', '#4d332c'], ['#6e3a1f', '#96552e'], ['#d5a046', '#f2cb75'], ['#1b1b26', '#383850'], ['#a04a2a', '#c96a40'], ['#8b8494', '#bab4c4'], ['#4a2f27', '#6e4a3c']]
const TAKIM = ['#23233a', '#31314e', '#171727'], ELB = [['#2a1c34', '#42304f', '#1b1122'], ['#1c2a3a', '#2c4058', '#121b27'], ['#26202e', '#3b3348', '#17131d']]
function bas(x, y, p, b, cal) { // kafa: 7x8, saç ve yüz ayrıntısıyla. b: bakış yönü
  const [t, tg] = TEN[p.ten], [s, si] = SAC[p.sac]
  R(x - 3, y, 7, 7, t); R(x - 2, y + 7, 5, 1, t); R(b > 0 ? x - 3 : x + 3, y + 2, 1, 5, tg); R(x - 1, y + 8, 3, 1, tg)
  R(x - 3, y - 2, 7, 3, s); R(x - 2, y - 3, 5, 1, s); R(x - 1 + b, y - 2, 2, 1, si); R(x - 4, y - 1, 1, 4, s); R(x + 4, y - 1, 1, 4, s)
  if (p.tip === 0 && p.k) { R(x - 5, y, 2, 9, s); R(x + 4, y, 2, 9, s); R(x - 5, y + 1, 1, 6, si) }
  else if (p.tip === 1 && p.k) { R(x - 1, y - 6, 3, 3, s); R(x, y - 6, 1, 1, si) }
  else if (p.tip === 2 && p.k) { R(b > 0 ? x - 6 : x + 5, y, 2, 7, s) }
  else if (p.tip === 3 && !p.k) { R(x - 2, y - 2, 5, 2, t); R(x - 1, y - 2, 2, 1, '#ffffff55') }
  else if (p.tip === 4 && !p.k) { R(x - 2, y + 5, 5, 3, s); R(x - 1 + b, y + 5, 2, 1, tg) }
  const kirp = (vurus() * .6 + p.s * 1.37) % 6 < .15
  if (!kirp) { R(x - 1 + b, y + 3, 1, 1, '#1a1020'); R(x + 2 + b - (b > 0 ? 1 : 0), y + 3, 1, 1, '#1a1020') } else R(x - 1 + b, y + 3, 3, 1, tg)
  if (p.tip === 5) { R(x - 2 + b, y + 2, 5, 1, '#20202c'); R(x - 2 + b, y + 4, 2, 1, '#8aa'); }
}
function kisi(p) {
  const cal = durum.calan.has(p.rol), v = Math.floor(vurus() * 6) / 6 + (p.s % 3) * .03, f = v % 1, a = cal ? Math.sin(v * Math.PI) : 0, b = Math.round(p.d * 1.4)
  const sal = cal ? Math.round(Math.sin(v * Math.PI + p.i * .15) * .8) : (Math.sin(vurus() * .5 + p.s) > .93 ? 1 : 0), ayakta = ['bas', 'timpani', 'trampet', 'davul', 'zil', 'ksilofon', 'can'].includes(p.alet)
  const x = p.x, y = p.y, uz = ayakta ? 4 : 0, hx = x + sal, hy = y - 25 - uz, [t] = TEN[p.ten], [u, ui, ug] = p.k ? ELB[p.s % 3] : TAKIM, yon = p.d >= 0 ? 1 : -1
  R(x - 8, y - 1, 17, 3, '#0005')
  if (!ayakta) { R(x - 6, y - 14, 1, 13, '#6b4a24'); R(x + 6, y - 14, 1, 13, '#6b4a24'); R(x - 6, y - 14, 13, 2, '#8f2234'); R(x - 5, y - 8, 11, 2, '#6e1626') }
  if (p.k) { R(x - 5, y - 8, 11, 7, u); R(x - 6, y - 4, 13, 3, u); R(x - 3, y - 6, 1, 5, ui); R(x + 2, y - 6, 1, 5, ug); R(x - 3, y - 1, 2, 1, '#0b0b12'); R(x + 2, y - 1, 2, 1, '#0b0b12') }
  else { R(x - 4, y - 8 - uz, 9, 4, u); R(x - 4, y - 7, 4, 7, u); R(x + 1, y - 7, 4, 7, ug); R(x - 4, y - 6, 1, 5, ui); R(x - 5, y - 1, 4, 1, '#0b0b12'); R(x + 1, y - 1, 4, 1, '#0b0b12') }
  R(hx - 5, hy + 9, 11, 9, u); R(hx - 4, hy + 8, 9, 1, ui); R(hx - 5, hy + 10, 1, 7, ui); R(hx + 5, hy + 10, 1, 8, ug)
  if (p.k) { R(hx - 2 + b, hy + 8, 5, 2, t); R(hx - 1 + b, hy + 10, 3, 1, t); if (p.s % 2) R(hx - 1 + b, hy + 9, 3, 1, '#ffe9b0') }
  else { R(hx - 1 + b, hy + 8, 3, 7, '#f4efe4'); R(hx - 1 + b, hy + 9, 3, 1, '#111'); R(hx + b, hy + 11, 1, 1, '#b9b2a4'); R(hx - 2 + b, hy + 9, 1, 6, ug); R(hx + 2 + b, hy + 9, 1, 6, ug) }
  bas(hx, hy, p, b, cal)
  const kol = (k, ex, ey) => { const ox = hx + k * 5, dx = (ox + ex) / 2 + k * 1.5, dy = (hy + 11 + ey) / 2 + 2; cizgi(ox, hy + 11, dx, dy, k < 0 ? ui : u, 2); cizgi(dx, dy, ex, ey, u, 2); R(ex, ey - 1, 2, 2, t) }
  ALET[p.alet]({ x: hx, y, s: hy, cal, a, f, v, yon, kol, p, sx: x })
}
const sehpa = (x, y) => { cizgi(x, y - 9, x, y, '#3a3444'); R(x - 2, y, 5, 1, '#3a3444'); R(x - 4, y - 13, 9, 5, '#2a2432'); R(x - 4, y - 13, 4, 4, '#f7f0dc'); R(x + 1, y - 13, 4, 4, '#ece2c8'); R(x - 3, y - 12, 2, 1, '#9a90a0'); R(x + 2, y - 11, 2, 1, '#9a90a0') }
function yayli(o, renk, acik, boy) { const { x, s, cal, a, yon, kol } = o
  if (cal) { const g = x + yon * 4, k = yon, bx = x - k * 2 + a * 4 * k // omuzda: gövde + sap, yay hep birlikte gider gelir
    R(Math.min(g, g + k * 3), s + 8, 4, 4, renk); R(Math.min(g + k * 3, g + k * (3 + boy)), s + 9, boy, 3, renk); R(g, s + 8, 2, 1, acik); cizgi(g + k * (3 + boy), s + 10, g + k * (8 + boy), s + 10, '#2a1510')
    kol(k, g + k * (6 + boy), s + 11); kol(-k, bx - k * 2, s + 14 - a); cizgi(bx - k * 2, s + 13 - a, bx + k * 11, s + 5 - a, '#fbeecb') }
  else { kol(yon, x + yon * 4, s + 19); kol(-yon, x - yon * 4, s + 19); R(x - 2, s + 14, 5, 4, renk); R(x - 1, s + 12, 3, 3, renk); R(x - 1, s + 14, 1, 2, acik); cizgi(x, s + 11, x, s + 8, '#2a1510'); cizgi(x + yon * 5, s + 18, x + yon * 7, s + 8, '#e9dcb8') } }
function dik(o, g, h, renk, acik) { const { x, y, s, cal, a, yon, kol } = o, X = x + yon * 2, ust = y - h // çello ve kontrbas
  disk(X, y - 4 - g, g, renk, g); disk(X, y - 5 - g * 2, g - 1, renk, g - 1); R(X - g, y - 4 - g - 1, 2, 2, acik); R(X - 1, y - 6 - g * 2, 1, g * 2, acik); R(X, ust, 1, h - 6 - g, '#2a1510'); R(X - 1, ust - 1, 3, 2, '#5a2a18'); R(X, y - 4, 1, 4, '#c9c4d4'); R(X - 1, y - 5 - g, 3, 1, '#f0d9a0')
  kol(yon, X + yon, s + 11 + (cal ? Math.round(a * 2) : 0)); const bx = X - yon * 5 + a * 4; kol(-yon, bx, y - 8 - g); cizgi(bx - 2, y - 8 - g, bx + 12 * yon, y - 9 - g, '#fbeecb') }
const uflec = (o, ciz) => { ciz(o, o.cal ? 0 : 1) }
const cubuklar = (o, yy, g) => { const k0 = o.cal && o.f < .5 ? 4 : 0, k1 = o.cal && o.f >= .5 ? 4 : 0; [[-1, k0], [1, k1]].forEach(([k, h]) => { o.kol(k, o.x + k * g, yy - 3 - h); cizgi(o.x + k * g, yy - 3 - h, o.x + k * (g - 4), yy - h * .4, '#f3dfac') }) }
const ALET = {
  keman: o => { yayli(o, '#b35a22', '#e29048', 3); if (o.p.i % 2 === 0) sehpa(o.sx + o.yon * 9, o.y + 3) },
  viyola: o => { yayli(o, '#8a3d1a', '#c06a34', 4); if (o.p.i % 2 === 0) sehpa(o.sx + o.yon * 9, o.y + 3) },
  cello: o => dik(o, 5, 25, '#a34c1c', '#dc8a44'), bas: o => dik(o, 7, 37, '#7a3514', '#b86a30'),
  flut: o => uflec(o, ({ x, s, kol, f, cal }, al) => { kol(-1, x + 1, s + 8 + al * 9); kol(1, x + 7, s + 8 + al * 9 + (cal && f > .5 ? 1 : 0)); cizgi(x - 3, s + 6 + al * 10, x + 11, s + 7 + al * 9, '#e4edf6', al ? 1 : 1); R(x + 3, s + 7 + al * 9, 1, 1, '#8593a8'); R(x + 6, s + 7 + al * 9, 1, 1, '#8593a8') }),
  klarnet: o => uflec(o, ({ x, s, kol, f, cal }, al) => { kol(-1, x - 1, s + 11 + al * 5); kol(1, x + 1, s + 14 + al * 3 + (cal && f > .5 ? 1 : 0)); cizgi(x, s + 6 + al * 5, x, s + 17 + al * 2, '#0f0d14', 2); R(x, s + 9 + al * 4, 1, 1, '#d5d9e4'); R(x, s + 12 + al * 3, 1, 1, '#d5d9e4'); R(x - 1, s + 17 + al * 2, 4, 2, '#0f0d14') }),
  fagot: o => uflec(o, ({ x, s, kol }, al) => { cizgi(x + 6, s - 3 + al * 3, x - 4, s + 20, '#6d2416', 2); R(x + 5, s - 5 + al * 3, 3, 2, '#f4efe4'); cizgi(x, s + 7, x + 3, s + 5 + al * 3, '#c9c4d4'); kol(-1, x - 2, s + 15); kol(1, x + 3, s + 10); R(x, s + 11, 1, 1, '#e9c96a') }),
  trompet: o => { const { x, s, kol, cal, a } = o, h = cal ? -2 - Math.round(Math.abs(a)) : 8; if (cal) { kol(-1, x - 2, s + 8 + h / 2); kol(1, x + 2, s + 8 + h / 2); R(x - 1, s + 6, 3, 2, '#b57a20'); disk(x, s + 7 + h / 2, 3, '#a86c18'); disk(x, s + 6 + h / 2, 3, '#ffd75e'); disk(x, s + 6 + h / 2, 1, '#8a5a18'); R(x - 2, s + 4 + h / 2, 2, 1, '#fff6cf') } else { kol(-1, x - 3, s + 17); kol(1, x + 4, s + 18); R(x - 5, s + 16, 10, 2, '#e8b93f'); R(x + 4, s + 14, 3, 6, '#ffd75e'); R(x - 1, s + 14, 1, 2, '#b57a20'); R(x + 1, s + 14, 1, 2, '#b57a20') } },
  korno: o => { const { x, s, kol, cal } = o, h = cal ? 0 : 3; kol(-1, x - 3, s + 11 + h); kol(1, x + 6, s + 14 + h); disk(x + 1, s + 13 + h, 4, '#d99f2e'); disk(x + 1, s + 13 + h, 2, '#7a4d14'); R(x, s + 13 + h, 3, 1, '#ffd75e'); disk(x + 6, s + 15 + h, 3, '#ffd75e'); disk(x + 6, s + 15 + h, 1, '#8a5a18'); if (cal) cizgi(x, s + 6, x - 2, s + 10, '#ffd75e') },
  trombon: o => { const { x, s, kol, cal, a } = o, k = cal ? Math.round(3 + a * 4) : 2; R(x - 7, s + 7, 14, 1, '#e8b93f'); disk(x - 7, s + 7, 3, '#ffd75e'); disk(x - 7, s + 7, 1, '#8a5a18'); cizgi(x + 1, s + 8, x + 6 + k, s + 14, '#ffd75e'); cizgi(x + 3, s + 8, x + 8 + k, s + 14, '#c98f28'); kol(1, x + 5 + k, s + 12); kol(-1, x - 2, s + 9) },
  tuba: o => { const { x, s, kol, y } = o; disk(x, y - 9, 6, '#c98f28', 7); disk(x, y - 9, 3, '#7a4d14', 4); R(x - 5, y - 13, 1, 7, '#ffd75e'); cizgi(x + 4, y - 14, x + 6, s - 1, '#e8b93f', 2); disk(x + 7, s - 3, 5, '#ffd75e', 2); disk(x + 7, s - 3, 3, '#7a4d14', 1); kol(-1, x - 1, y - 11); kol(1, x + 5, y - 12) },
  timpani: o => { cubuklar(o, o.y - 11, 8); for (const k of [-7, 7]) { const X = o.sx + k; disk(X, o.y - 4, 7, '#a8551f', 5); R(X - 5, o.y - 6, 2, 5, '#e29a54'); disk(X, o.y - 9, 7, '#d9d2c0', 2); disk(X, o.y - 9, 5, '#fbf6ea', 1); cizgi(X - 4, o.y, X - 6, o.y + 3, '#5a5064'); cizgi(X + 4, o.y, X + 6, o.y + 3, '#5a5064') } },
  trampet: o => { cubuklar(o, o.y - 12, 6); R(o.sx - 6, o.y - 11, 13, 6, '#c42c3e'); R(o.sx - 6, o.y - 12, 13, 2, '#fbf6ea'); R(o.sx - 6, o.y - 6, 13, 1, '#e3b04b'); for (let i = -5; i < 7; i += 3) R(o.sx + i, o.y - 10, 1, 4, '#e3b04b'); cizgi(o.sx, o.y - 5, o.sx - 5, o.y + 2, '#8a84a0'); cizgi(o.sx, o.y - 5, o.sx + 5, o.y + 2, '#8a84a0') },
  davul: o => { const vur = o.cal && o.f < .3; disk(o.sx, o.y - 8, 11, '#7d1526'); disk(o.sx, o.y - 8, 10, '#e3b04b'); disk(o.sx, o.y - 8, 9, vur ? '#ffffff' : '#ece4d0'); disk(o.sx, o.y - 8, 3, '#d6cbb0'); o.kol(1, o.x + (vur ? 6 : 12), o.s + 13); disk(o.x + (vur ? 5 : 14), o.s + 15, 2, '#f4efe4'); R(o.sx - 9, o.y + 2, 19, 1, '#5a3420') },
  zil: o => { const k = o.cal ? Math.round(Math.abs(Math.cos(o.v * Math.PI / 2)) * 5) : 3; for (const q of [-1, 1]) { o.kol(q, o.x + q * (k + 2), o.s + 12); R(o.x + q * (k + 1) - 1, o.s + 6, 2, 12, '#f5cf55'); R(o.x + q * (k + 1) - 1, o.s + 7, 1, 4, '#fff3b8') } },
  ksilofon: o => { cubuklar(o, o.y - 11, 6 + Math.round(o.a * 3)); for (let i = 0; i < 12; i++) { const X = o.sx - 14 + i * 2.4; R(X, o.y - 11 + (i >> 2), 2, 7 - (i >> 1) * .6 | 0, i % 2 ? '#a34c1c' : '#c96a2e'); R(X, o.y - 11 + (i >> 2), 2, 1, '#f0b070'); R(X, o.y - 4, 1, 4 - (i >> 2), '#d5d9e4') } R(o.sx - 15, o.y - 5, 30, 1, '#e3b04b'); R(o.sx - 14, o.y - 4, 1, 6, '#5a5064'); R(o.sx + 13, o.y - 4, 1, 6, '#5a5064') },
  can: o => { R(o.sx - 11, o.y - 31, 23, 2, '#5a5064'); R(o.sx - 11, o.y - 31, 1, 33, '#5a5064'); R(o.sx + 11, o.y - 31, 1, 33, '#5a5064'); for (let i = 0; i < 9; i++) { const y = o.cal && (o.v * 3 | 0) % 9 === i ? 1 : 0; R(o.sx - 9 + i * 2 + (i > 4 ? 1 : 0), o.y - 29 + y, 1, 24 - i, i % 2 ? '#ffe9a0' : '#e3b04b') } o.kol(1, o.x + 8, o.s + 6 + Math.round(o.a * 2)) },
  arp: o => { const { x, y, s, kol, cal, a, v } = o, X = x + 5; kol(1, X + 5, s + 12 + a * 3); kol(-1, X + 1, s + 15 - a * 3); cizgi(X, y - 2, X - 1, y - 30, '#b57a20', 2); cizgi(X - 1, y - 31, X + 5, y - 28, '#ffd75e', 2); cizgi(X + 5, y - 28, X + 15, y - 37, '#ffd75e', 2); R(X + 14, y - 38, 3, 37, '#e3b04b'); R(X + 14, y - 38, 1, 37, '#fff0b8'); R(X + 13, y - 40, 5, 3, '#ffe9a0'); R(X - 1, y - 3, 19, 4, '#b57a20'); R(X - 1, y - 3, 19, 1, '#ffd75e'); for (let i = 0; i < 6; i++) R(X + 2 + i * 2, y - 28 + (i < 3 ? 0 : -(i - 2) * 2), 1, 25 + (i < 3 ? 0 : (i - 2) * 2), cal && (v * 6 | 0) % 6 === i ? '#ffffff' : i % 3 ? '#e8dcc099' : '#d8605099') },
  piyano: o => { const { sx: x, y, kol, cal, a, f } = o; kol(-1, x - 5 + a * 3, y - 11); kol(1, x + 5 - a * 3, y - 11 - (cal && f < .5 ? 1 : 0)) // arkadan öne: tuşlar, gövde, kapak
    R(x - 18, y - 11, 37, 3, '#0e0c14'); R(x - 16, y - 10, 33, 3, '#fbf6ea'); for (let i = 0; i < 16; i++) if (i % 7 !== 2 && i % 7 !== 6) R(x - 15 + i * 2, y - 10, 1, 2, '#15121c'); if (cal) R(x - 14 + ((o.v * 6 | 0) * 5 % 28), y - 8, 2, 1, '#ffd58a')
    for (let j = 0; j < 17; j++) { const w = j < 6 ? 37 : 37 - (j - 6) * (j - 6) * .16 | 0; R(x - 18, y - 7 + j, w, 1, j === 0 ? '#5b5470' : '#17131f') } for (let j = 0; j < 12; j++) R(x - 15, y - 4 + j, 28 - (j > 5 ? (j - 5) * 2 : 0), 1, '#8a5a24'); for (let i = 0; i < 10; i++) R(x - 14 + i * 2.6, y - 4, 1, 12 - (i > 6 ? (i - 6) * 2 : 0), '#e9c878'); R(x - 18, y + 10, 32, 3, '#0b0910'); R(x - 18, y + 10, 30, 1, '#4a4460'); R(x - 16, y + 13, 2, 5, '#0b0910'); R(x + 9, y + 13, 2, 5, '#0b0910'); cizgi(x - 19, y - 8, x - 25, y - 30, '#0b0910', 2); cizgi(x - 18, y - 8, x - 24, y - 30, '#5b5470') } }

// ---- Salon (bir kez çizilir)
const salon = yeni(); { c = salon.getContext('2d')
  R(0, 0, W, H, '#1d1119'); for (let x = 60; x < 580; x += 13) { const t = (x / 13 | 0) % 3; R(x, 0, 13, 150, ['#7a4526', '#87502c', '#6f3e22'][t]); R(x, 0, 1, 150, '#a8693a'); R(x + 12, 0, 1, 150, '#4c2817'); for (let y = 6; y < 150; y += 23) R(x + 3 + (y % 5), y + (x % 11), 1, 8, '#5e3420') }
  R(60, 0, 520, 5, '#2c171a'); R(60, 5, 520, 2, '#d9a657') // tavan kirişi ve spotlar
  for (let x = 96; x < 560; x += 50) { R(x, 3, 9, 6, '#17131f'); R(x + 1, 8, 7, 2, '#fff0c0') }
  R(184, 12, 272, 62, '#3f2015'); R(184, 12, 272, 2, '#e3b04b'); R(184, 72, 272, 3, '#c08a3a') // org
  for (const [bx, n, h0, eg] of [[188, 8, 30, 3], [246, 6, 50, -3], [286, 11, 42, 0], [355, 6, 33, 3], [397, 8, 54, -3]]) for (let i = 0; i < n; i++) { const w = 6, X = bx + i * 6.6 | 0, h = Math.min(56, eg ? h0 + i * eg * .9 : 54 - Math.abs(i - 5) * 3) | 0; R(X, 70 - h, w, h, '#c9984a'); R(X, 70 - h, 1, h, '#8a5f28'); R(X + 1, 70 - h, 2, h, '#ffe6a2'); R(X + w - 1, 70 - h, 1, h, '#7a5222'); R(X + 2, 61, 2, 4, '#2a1510'); R(X + 1, 65, 4, 1, '#fff3c8'); R(X, 70 - h, w, 1, '#fff3c8') }
  for (const x of [184, 242, 282, 351, 393, 452]) { R(x, 10, 4, 64, '#6b3a20'); R(x, 10, 1, 64, '#b06f3a'); R(x - 1, 8, 6, 3, '#e3b04b') }
  R(174, 76, 292, 40, '#532b1c'); for (let k = 0; k < 3; k++) { R(174 - k * 4, 84 + k * 9, 292 + k * 8, 9, ['#6b3922', '#77412a', '#824a2c'][k]); R(174 - k * 4, 84 + k * 9, 292 + k * 8, 1, '#c98a4a') } // koro basamakları
  // sahne zemini ve yükselen yaylar
  const tahta = (y, x0, x1, ton) => { R(x0, y, x1 - x0, 1, ['#b5703a', '#ad6935', '#bb7640'][(y / 5 | 0) % 3]); if (y % 5 === 0) R(x0, y, x1 - x0, 1, '#93562b'); if (ton) R(x0, y, x1 - x0, 1, ton) }
  const elips = (r, yuk, f) => { const ry = r * BAS; for (let j = 0; j <= ry; j++) { const w = Math.round(r * Math.sqrt(1 - (j / ry) ** 2)); f(Math.round(OY - yuk - j), OX - w, OX + w) } for (let y = Math.round(OY - yuk); y < 300; y++) f(y, OX - r, OX + r) }
  for (let y = 116; y < 300; y++) { const e = Math.min(0, (y - 230) * .14); tahta(y, 62, 578) } R(76, 114, 488, 3, '#4c2817')
  for (let y = 120; y < 300; y += 5) for (let x = 70 + (y * 37) % 60; x < 570; x += 60) R(x, y + 1, 1, 4, '#93562b')
  const kat = [[222, 20], [191, 13], [162, 7], [136, 0]]
  elips(222, 20, (y, a, b) => tahta(y, a, b, '#ffffff0a')); for (let i = 0; i < 3; i++) { const [r] = kat[i + 1], ust = kat[i][1], alt = kat[i + 1][1]; elips(r + 2, ust, (y, a, b) => R(a, y, b - a, 1, '#f0b768')); elips(r + 1, ust - 1, (y, a, b) => R(a, y, b - a, 1, i % 2 ? '#5e3420' : '#683a23')); elips(r, alt, (y, a, b) => tahta(y, a, b, ['#0000000c', '#00000014', '#0000'][i])) }
  for (let t = 4; t < 177; t += 5) for (const [r, h, d] of [[191, 14, 5], [162, 8, 5]]) { const a = t * Math.PI / 180; R(OX + r * Math.cos(a), OY - h - r * BAS * Math.sin(a) + 1, 1, d, '#3f2015') }
  for (const k of [0, 1]) { const X = q => k ? W - q : q, D = (x, y, w, h, r) => R(k ? W - x - w : x, y, w, h, r) // yan localar
    D(0, 0, 66, 300, '#4a271b'); D(62, 0, 4, 300, '#8a5a2c'); D(65, 0, 1, 300, '#d9a657')
    for (const [y, h] of [[18, 62], [104, 62], [190, 66]]) { D(4, y, 54, h, '#2a0f18'); D(4, y, 54, 9, '#8f1c30'); for (let i = 0; i < 9; i++) D(4 + i * 6, y + 9, 4, 3, '#b52a40'); D(4, y + 9, 6, h - 26, '#7d1526'); D(52, y + 9, 6, h - 26, '#7d1526'); D(6, y + 9, 1, h - 26, '#c42c3e'); D(54, y + 9, 1, h - 26, '#c42c3e'); D(29, y + 12, 4, 3, '#fff0c0'); D(30, y + 10, 2, 2, '#e3b04b')
      for (let i = 0; i < 4; i++) { const s = 700 + y + i + k * 9, hx = 15 + i * 11, hy = y + h - 26 - (i % 2) * 2; D(hx - 3, hy + 7, 9, 9, ELB[i % 3][0]); D(hx - 1, hy, 6, 7, TEN[rast(s) * 5 | 0][0]); D(hx - 1, hy - 2, 6, 3, SAC[rast(s + 1) * 7 | 0][0]); D(hx + 2, hy + 3, 1, 1, '#1a1020'); D(hx + 4, hy + 3, 1, 1, '#1a1020') }
      D(1, y + h - 14, 61, 14, '#7a4526'); D(1, y + h - 14, 61, 2, '#ffd98a'); D(1, y + h - 2, 61, 2, '#b57a30'); for (let i = 0; i < 5; i++) { D(5 + i * 12, y + h - 10, 8, 6, '#5e3420'); D(8 + i * 12, y + h - 8, 2, 2, '#e3b04b') } } }
  R(62, 298, 516, 2, '#ffd08a'); R(62, 300, 516, 9, '#4c2817'); for (let x = 68; x < 572; x += 21) { R(x, 302, 16, 5, '#6b3922'); R(x, 302, 16, 1, '#93562b') } R(0, 300, 62, 60, '#1a0d12'); R(578, 300, 62, 60, '#1a0d12'); R(0, 309, W, 51, '#1a0d12') }
// ---- Seyirci: balkondan bakınca salondaki sıralar
const izleyici = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 40; i++) { const x = 8 + i * 16 + (k % 2) * 8, s = 900 + k * 50 + i; if (Math.abs(x - OX) > 11 && rast(s) > .06) izleyici.push({ x, y: 318 + k * 12, s, sac: rast(s + .2) * 7 | 0, u: rast(s + .4) * 5 | 0 }) }
function seyirci() { const alkis = durum.sef === 'selam', q = Math.floor(performance.now() / 130)
  for (let k = 0; k < 4; k++) { const y = 318 + k * 12; for (const p of izleyici) if (p.y === y) { const [a, b] = SAC[p.sac], z = alkis ? (q + p.s) % 2 : (Math.sin(vurus() * .3 + p.s) > .9 ? 1 : 0); R(p.x - 5, y + 2 - z, 11, 8, ['#3b2a48', '#2a3a50', '#4c2a34', '#38352e', '#2c2c3c'][p.u]); R(p.x - 4, y + 2 - z, 9, 1, '#6d5a78'); R(p.x - 3, y - 4 - z, 7, 7, a); R(p.x - 2, y - 5 - z, 5, 1, a); R(p.x - 1, y - 4 - z, 3, 1, b); R(p.x - 3, y - 3 - z, 1, 2, b); R(p.x - 1, y + 2 - z, 3, 1, TEN[p.s % 5][1]); if (alkis && p.s % 2) { R(p.x - 3 - z, y - 9, 2, 3, TEN[p.s % 5][0]); R(p.x + 2 + z, y - 9, 2, 3, TEN[p.s % 5][0]) } }
    for (let x = (k % 2) * 8; x < W; x += 16) if (Math.abs(x + 8 - OX) > 11) { R(x + 1, y + 6, 14, 7, '#7d1526'); R(x + 2, y + 5, 12, 1, '#c03a4c'); R(x + 3, y + 8, 10, 1, '#5c0f1e') } } }
function koroCiz() { const say = durum.calan.size >= 4; for (const p of koro) { const x = p.x, z = say ? Math.round(Math.sin(vurus() * Math.PI / 2 + p.x * .02)) : 0, y = p.y, [t, tg] = TEN[p.ten], [s, si] = SAC[p.sac]
  R(x - 4, y - 7, 9, 10, p.k ? '#6b1530' : '#23233a'); R(x - 4, y - 7, 1, 9, p.k ? '#a02a4a' : '#3c3c5c'); R(x - 1, y - 7, 3, 3, p.k ? '#ffe2a0' : '#f4efe4'); R(x - 2 + z, y - 14, 5, 6, t); R(x + 2 + z, y - 12, 1, 4, tg); R(x - 2 + z, y - 16, 5, 3, s); R(x - 1 + z, y - 16, 2, 1, si); if (p.k) { R(x - 3 + z, y - 14, 1, 6, s); R(x + 3 + z, y - 14, 1, 6, s) }
  R(x - 1 + z, y - 12, 1, 1, '#1a1020'); R(x + 1 + z, y - 12, 1, 1, '#1a1020'); if (say) { const ac = (vurus() * 2 + p.s * .1) % 2 < 1.4; R(x + z, y - 10, 1, ac ? 2 : 1, '#5a1a22') } R(x - 3, y - 4, 7, 4, '#1a1524'); R(x - 2, y - 4, 2, 3, '#f7f0dc'); R(x + 1, y - 4, 2, 3, '#ece2c8') }
  R(170, 111, 300, 5, '#6b3922'); R(170, 111, 300, 1, '#ffd08a') }
function sef() { const x = OX, m = durum.sef, t = sure(), y = 291, v = Math.floor(vurus() * 8) / 8
  disk(x, y + 2, 29, '#4c2817', 7); disk(x, y - 1, 29, '#93562b', 7); disk(x, y - 1, 27, '#c98248', 6); disk(x, y - 2, 20, '#d99355', 4); for (const k of [-1, 1]) { R(x + k * 27, y - 22, 1, 20, '#e3b04b') } R(x - 27, y - 22, 55, 1, '#e3b04b'); R(x - 12, y, 25, 2, '#0004')
  const nefes = Math.sin(vurus() * .8) > 0 ? 1 : 0, s = y - 62 + (m === 'yonet' ? (v % 1 < .3 ? 1 : 0) : nefes)
  if (m === 'selam') { const e = Math.round(Math.max(0, Math.sin(Math.min(1, t / 3.2) * Math.PI)) * 15)
    R(x - 7, y - 24, 6, 22, '#262638'); R(x + 1, y - 24, 6, 22, '#1b1b29'); R(x - 7, y - 23, 1, 20, '#45455f'); R(x - 9, y - 3, 8, 3, '#07070c'); R(x + 1, y - 3, 8, 3, '#07070c'); R(x - 8, y - 3, 3, 1, '#6d6d8a')
    R(x - 11, s + 17 + e, 22, 25 - e, '#2a2a42'); R(x - 11, s + 18 + e, 1, 22 - e, '#7d7da8'); R(x - 4, s + 17 + e, 8, Math.max(6, 19 - e), '#fbf6ea'); R(x - 5, s + 18 + e, 1, 14 - e / 2, '#14141f'); R(x + 4, s + 18 + e, 1, 14 - e / 2, '#14141f'); R(x - 3, s + 17 + e, 7, 3, '#ffffff'); R(x, s + 17 + e, 1, 3, '#c9c4d4'); for (let i = 0; i < 3 && e < 8; i++) R(x, s + 23 + i * 4 + e, 1, 1, '#e3b04b'); R(x + 6, s + 22 + e, 3, 2, '#c42c3e')
    cizgi(x - 12, s + 20 + e, x - 16, s + 39, '#33334f', 4); cizgi(x + 9, s + 20 + e, x + 3, s + 34, '#23233a', 4); R(x + 1, s + 33, 4, 4, '#f6cba8'); R(x - 17, s + 40, 4, 4, '#f6cba8')
    R(x - 7, s + 2 + e, 14, 14, '#f6cba8'); R(x + 5, s + 5 + e, 2, 10, '#d99f7c'); R(x - 8, s - 3 + e, 16, e > 8 ? 13 : 6, '#c9c4d4'); R(x - 6, s - 4 + e, 12, 2, '#efeaf6'); R(x - 9, s + e, 3, 11, '#aaa3ba'); R(x + 6, s + e, 3, 11, '#aaa3ba')
    if (e <= 8) { R(x - 5, s + 6 + e, 4, 1, '#aaa3ba'); R(x + 2, s + 6 + e, 4, 1, '#aaa3ba'); R(x - 4, s + 8 + e, 2, 2, '#1a1020'); R(x + 3, s + 8 + e, 2, 2, '#1a1020'); R(x - 4, s + 8 + e, 1, 1, '#fff'); R(x, s + 9 + e, 1, 3, '#d99f7c'); R(x - 3, s + 12 + e, 7, 1, '#aaa3ba'); R(x - 2, s + 14 + e, 5, 1, '#8a3b35') } return }
  let [bx, by] = baget(v), sag = [x + 23 + bx * 10, s + 16 + by * 14], sol = [x - 23 + bx * 5, s + 19 + by * 9], uc = [sag[0] + 11 + bx * 5, sag[1] - 13 + by * 6]
  R(x - 15, y - 36, 31, 3, '#2a2432'); R(x - 14, y - 38, 13, 3, '#fbf6ea'); R(x + 2, y - 38, 13, 3, '#ece2c8')
  if (m === 'bos') { sag = [x + 15, s + 39]; sol = [x - 15, s + 39]; uc = [x + 21, s + 52] }
  if (m === 'dusun') { const q = Math.floor(t * 4) % 6; sag = [x + 15, s + 38]; uc = [x + 21, s + 51]; sol = [x - 21 + q * 1.6, s + 23 - Math.sin(q / 5 * 3) * 4]; R(x - 28 + q * 3, y - 48 - Math.sin(q / 5 * 3) * 4, 12, 10, '#fbf6ea'); for (let i = 0; i < 3; i++) R(x - 26 + q * 3, y - 46 + i * 3 - Math.sin(q / 5 * 3) * 4, 8, 1, '#9a93a5') }
  const hd = GRUP[durum.hedef]; let sg = 1, bk = 0
  if (m === 'ver' && hd) { const d = Math.atan2(hd.y - 10 - s - 16, hd.x - x), g = Math.min(1, t * 4); sg = hd.x < x - 4 ? -1 : 1; bk = Math.abs(hd.x - x) > 25 ? sg : 0; sag = [x + sg * 10 + Math.cos(d) * 24 * g, s + 16 + Math.sin(d) * 24 * g]; uc = [sag[0] + Math.cos(d) * 17, sag[1] - 2 + Math.sin(d) * 17]; sol = [x - sg * 17, s + 30] }
  if (m === 'hata') { const d = Math.min(1, t * 2); sag = [x + 9, s + 4]; sol = [x - 9, s + 4]; uc = null; cizgi(x + 20, s + 20 + d * d * 41, x + 34, s + 23 + d * d * 39, '#fffbe8') }
  R(x - 7, y - 23, 6, 21, '#33334a'); R(x + 1, y - 23, 6, 21, '#26263a'); R(x - 7, y - 22, 1, 19, '#55557a'); R(x - 8, y - 3, 7, 3, '#07070c'); R(x + 1, y - 3, 7, 3, '#07070c'); R(x - 7, y - 3, 3, 1, '#7a7a98')
  R(x - 11, s + 17, 22, 21, '#2a2a42'); R(x - 9, s + 15, 18, 3, '#34344f'); R(x + 4, s + 18, 6, 20, '#212135'); R(x - 11, s + 18, 1, 20, '#8f8fbc'); R(x + 10, s + 18, 1, 20, '#6a6a90'); R(x, s + 19, 1, 34, '#14141f'); cizgi(x - 6, s + 19, x - 4, s + 36, '#1d1d2f'); cizgi(x + 6, s + 19, x + 4, s + 36, '#181828')
  const ku = m === 'yonet' ? Math.round(bx * 2) : 0; for (const [q, r, ri] of [[-10, '#2a2a42', '#5a5a80'], [1, '#212135', '#3a3a58']]) { R(x + q + ku * .5, s + 37, 9, 9, r); R(x + q + 1 + ku, s + 46, 7, 8, r); R(x + q + 2 + ku, s + 54, 5, 3, r); R(x + q + ku * .5, s + 37, 1, 9, ri) } R(x - 4, s + 26, 2, 2, '#ffd75e'); R(x + 3, s + 26, 2, 2, '#ffd75e')
  R(x - 4, s + 13, 8, 3, '#f6cba8'); R(x - 5, s + 15, 10, 2, '#ffffff')
  const X = x + bk; R(X - 9, s + 6, 2, 4, '#e0a884'); R(X + 7, s + 6, 2, 4, '#e0a884'); R(X - 8, s + 1, 16, 10, '#c9c4d4'); R(X - 7, s - 1, 14, 14, '#c0bacd'); R(X - 6, s - 3, 12, 3, '#e4dfec'); R(X - 4, s - 4, 8, 1, '#ffffff'); for (let i = -6; i < 7; i += 2) { R(X + i, s + 1 + Math.abs(i) * .5, 1, 12 - Math.abs(i) * .7 | 0, '#9d96ac'); R(X + i + 1, s + 3, 1, 5, '#dcd7e6') } R(X - 6, s + 13, 12, 1, '#8d869c'); if (bk) R(X + bk * 8, s + 5, 1, 7, '#f6cba8')
  for (const [h, k] of [[sag, sg], [sol, -sg]]) { const ox = x + k * 10, dx = (ox + h[0]) / 2 + k * 3, dy = (s + 20 + h[1]) / 2 + 4; cizgi(ox - 2, s + 17, dx - 1, dy, '#34344f', 5); cizgi(dx - 1, dy, h[0] - 1, h[1], '#2a2a42', 4); cizgi(ox - 2, s + 17, dx - 1, dy - 1, '#8f8fbc'); R(h[0] - 2, h[1] - 1, 4, 2, '#ffffff'); R(h[0] + 1, h[1], 1, 1, '#e3b04b'); R(h[0] - 2, h[1] - 5, 4, 4, '#f6cba8'); R(h[0] - 1, h[1] - 6, 2, 1, '#f6cba8') }
  if (uc) { cizgi(sag[0], sag[1] - 4, uc[0], uc[1], '#fffbe8'); R(sag[0] - 1, sag[1] - 4, 2, 2, '#8a5a2c') } }

// ---- Işık: sahne koyu bir ışık haritasıyla çarpılır, çalan grubun üstü aydınlanır
const RENK = { kod: '#fff0d2', akil: '#dcecff', ara: '#ffe3b8', test: '#ffd9d2', ekran: '#dcffe6', hata: '#eadfff', gorsel: '#fff2b8' }, GRUP = {}, guc = {}
for (const { id } of ROLLER) { const u = kadro.filter(p => p.rol === id), m = yeni(); c = m.getContext('2d'); for (const [r, a] of [[25, '55'], [21, '99'], [17, 'ff']]) for (const p of u) { c.globalCompositeOperation = 'source-over'; disk(p.x + (p.alet === 'arp' ? 5 : 0), p.y - 9, r, RENK[id] + a, r * .85 | 0) }
  GRUP[id] = { m, u, x: u.reduce((t, p) => t + p.x, 0) / u.length, y: u.reduce((t, p) => t + p.y, 0) / u.length, x0: Math.min(...u.map(p => p.x)) - 8, x1: Math.max(...u.map(p => p.x)) + 8 }; guc[id] = 0 }
const harita = yeni(), hc = harita.getContext('2d'); let los = 0
function isik() { const cal = durum.calan.size > 0; los += ((cal ? 1 : 0) - los) * .15; c = hc; hc.globalCompositeOperation = 'source-over'; hc.globalAlpha = 1; const k = (a, b) => Math.round(a + (b - a) * los)
  R(0, 0, W, H, `rgb(${k(205, 104)},${k(188, 88)},${k(182, 122)})`); R(0, 309, W, 51, `rgb(${k(130, 84)},${k(108, 66)},${k(125, 96)})`); hc.globalCompositeOperation = 'lighten'
  if (durum.calan.size >= 4) { hc.globalAlpha = .9; R(166, 8, 308, 108, '#ffe6bc'); hc.globalAlpha = 1 }
  for (const { id } of ROLLER) { const h = durum.calan.has(id) || (durum.sef === 'ver' && durum.hedef === id) || durum.vurgu === id ? 1 : 0; guc[id] += (h - guc[id]) * .25; if (guc[id] > .02) { hc.globalAlpha = guc[id]; hc.drawImage(GRUP[id].m, 0, 0) } }
  hc.globalAlpha = 1; for (const [r, q] of [[46, '#c8b49a'], [40, '#ffffff']]) disk(OX, 262, r, q, r * .95 | 0)
  c = ekran; c.globalCompositeOperation = 'multiply'; c.drawImage(harita, 0, 0); c.globalCompositeOperation = 'lighter'
  for (const { id } of ROLLER) if (guc[id] > .05) { const g = GRUP[id], tx = 100 + Math.round((g.x - 100) / 50) * 50; c.globalAlpha = guc[id] * .06; for (let y = 9; y < g.y; y++) { const q = (y - 9) / (g.y - 9), a = tx + (g.x0 - tx) * q, b = tx + (g.x1 - tx) * q; R(a, y, Math.max(3, b - a), 1, RENK[id]) } }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over' }
const nota = (x, y, a) => { c.globalAlpha = a; R(x, y, 2, 2, '#fff0b8'); R(x + 2, y - 5, 1, 6, '#fff0b8'); R(x + 3, y - 5, 2, 1, '#fff0b8'); c.globalAlpha = 1 }
let son = 0
// ---- Giriş ve çıkış: dolan grubun çalgıcıları kulisten yürür, boş grubun sandalyeleri kalır
const varlik = Object.fromEntries([...ROLLER.map(r => r.id), 'sef'].map(id => [id, { dolu: false, t: -1e9 }])), azHareket = matchMedia('(prefers-reduced-motion: reduce)')
export function yerlestir(id, dolu, hemen) { const v = varlik[id]; if (v.dolu !== dolu) { v.dolu = dolu; v.t = hemen || azHareket.matches ? -1e9 : performance.now() } }
const ilerle = (v, gec, sur) => { const q = Math.max(0, Math.min(1, ((performance.now() - v.t) / 1000 - gec) / sur)); return v.dolu ? q : 1 - q }
const AGIR = ['arp', 'piyano', 'timpani', 'trampet', 'davul', 'zil', 'ksilofon', 'can', 'bas']
function sandalye(p) { R(p.x - 4, p.y - 13, 9, 1, '#6e4526'); R(p.x - 4, p.y - 12, 1, 7, '#4a2c18'); R(p.x + 4, p.y - 12, 1, 7, '#4a2c18'); R(p.x - 3, p.y - 10, 7, 1, '#573419'); R(p.x - 4, p.y - 5, 9, 2, '#7d2634'); R(p.x - 4, p.y - 3, 1, 4, '#2a180d'); R(p.x + 4, p.y - 3, 1, 4, '#2a180d') }
function oyuncu(p) {
  const q = ilerle(varlik[p.rol], rast(p.x * 3 + p.y) * .9, 1.3)
  if (q >= 1) return kisi(p)
  if (AGIR.includes(p.alet)) { ekran.globalAlpha = .22 + q * .78; kisi(p); ekran.globalAlpha = 1; return }
  sandalye(p); if (q <= 0) return
  const kapi = p.x < OX ? 96 : 544, e = q * (2 - q); ekran.save(); ekran.translate(Math.round((kapi - p.x) * (1 - e)), -Math.round(Math.abs(Math.sin(q * 22)) * 2)); kisi(p); ekran.restore() }
function sefGel() { const q = ilerle(varlik.sef, 0, 1.4); if (q <= 0) return; ekran.save(); ekran.translate(Math.round(150 * (1 - q)), -Math.round(q < 1 ? Math.abs(Math.sin(q * 20)) * 2 : 0)); sef(); ekran.restore() }
// Koltuk ve sohbet için küçük portre
export function portre(id, k) {
  const eski = c, d = { ...durum }; k.width = 34; k.height = 34; c = k.getContext('2d')
  if (id === 'sef') { durum.sef = 'selam'; durum.basla = performance.now(); c.translate(17 - OX, 5 - 229); sef() } else { const u = GRUP[id].u, p = u[id === 'akil' ? 8 : 0]; c.translate(17 - p.x - (p.alet === 'arp' ? 5 : 0), 31 - p.y); kisi(p) }
  Object.assign(durum, d); c = eski }
function kare(z) { requestAnimationFrame(kare); if (z - son < 50) return; son = z; c = ekran; c.drawImage(salon, 0, 0); koroCiz(); for (const p of kadro) oyuncu(p); sefGel(); seyirci(); isik()
  for (const id of durum.calan) { const g = GRUP[id], n = Math.min(6, 2 + (g.u.length >> 2)); for (let i = 0; i < n; i++) { const t = (vurus() / 4 + i / n) % 1, p = g.u[(Math.floor(vurus() / 4 + i / n) * 7 + i * 5) % g.u.length]; nota(p.x + 6 + Math.sin(t * 7 + i) * 4, p.y - 30 - t * 26, 1 - t) } }
  for (let i = 0; i < 46; i++) { c.globalAlpha = .15 + .15 * Math.sin(vurus() * .5 + i); R((rast(i) * 500 + 70 + vurus() * (1 + i % 3)) % 500 + 70, (rast(i + .5) * 240 + vurus() * .8) % 260 + 10, 1, 1, '#ffe9b8') } c.globalAlpha = 1
  const ust = durum.vurgu || durum.ustunde; if (GRUP[ust]) { const g = GRUP[ust]; g.u.forEach(p => R(p.x - 1, p.y - 35 - (Math.floor(vurus() * 2) % 2), 3, 2, '#ffd75e')) }   cikis.imageSmoothingEnabled = false; cikis.drawImage(resim, 0, 0, tuval.width, tuval.height) }
export const bul = (X, Y) => { const k = tuval.getBoundingClientRect(), x = (X - k.x) / k.width * W, y = (Y - k.y) / k.height * H; if (x < 0 || y < 0 || x > W || y > H) return null
  if (Math.abs(x - OX) < 34 && y > 222 && y < 304) return 'sef'; let en = 20, r = null; for (const p of kadro) { const u = Math.hypot(p.x - x, p.y - 11 - y); if (u < en) { en = u; r = p.rol } } return r }
// Grubun (ya da şefin) sahnedeki orta noktası, yüzde olarak. Ortası boş kalan geniş grupta en yakın çalgıcıya kayar; yaylılarda şefi örtmesin diye soldaki kemanlar alınır.
export function orta(id) {
  if (id === 'sef') return [OX / W * 100, 262 / H * 100]
  const u = id === 'kod' ? GRUP.kod.u.filter(p => p.x < OX - 25) : GRUP[id].u, x = u.reduce((t, p) => t + p.x, 0) / u.length, y = u.reduce((t, p) => t + p.y, 0) / u.length - 11
  const p = u.reduce((a, b) => Math.hypot(a.x - x, a.y - 11 - y) <= Math.hypot(b.x - x, b.y - 11 - y) ? a : b), uzak = Math.hypot(p.x - x, p.y - 11 - y) > 16
  return [(uzak ? p.x : x) / W * 100, (uzak ? p.y - 11 : y) / H * 100]
}
export const kisiSayisi = id => GRUP[id]?.u.length ?? 1
// Tam katına büyütülmüş ara resim, tarayıcının küçültmesiyle her boyutta düzgün piksel verir.
const boyutla = () => { const k = Math.max(1, Math.min(4, Math.ceil(tuval.clientWidth * devicePixelRatio / W - .02))); if (tuval.width !== W * k) { tuval.width = W * k; tuval.height = H * k } }
new ResizeObserver(boyutla).observe(tuval); boyutla(); requestAnimationFrame(kare)
