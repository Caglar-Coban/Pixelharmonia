// Parçanın kullandığı notaları indirip tek dosyaya gömer (node web/araclar/ornek-indir.mjs).
import { notalar, bitis, UZUNLUK } from '../src/muzik.js'
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const HEP = new Set(['kod', 'akil', 'ara', 'test', 'hata', 'gorsel', 'ekran']), g = {}
for (const c of [HEP, ...[...HEP].map(r => new Set([r])), new Set(['kod', 'akil', 'ara', 'test']), new Set(['sef'])]) for (let s = 0; s < UZUNLUK; s++) for (const [e, n] of notalar(s, c)) if (e[0] !== '#') (g[e] ??= new Set()).add(n)
for (const [, [e, n]] of bitis(HEP)) if (e[0] !== '#') (g[e] ??= new Set()).add(n)
const AD = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], is = [], cik = {}
for (const [e, k] of Object.entries(g)) { const l = [...k].sort((a, b) => a - b); let son = -9; for (const n of l) if (n - son > 1) { is.push([e, n]); son = n } } // yarım ton uzaktaki komşu nota kaydırılır
// curl ile paralel iner; inen dosya ses/.ham içinde kalır, yarıda kesilirse kalanlar yeniden denenir.
const ham = new URL('../ses/.ham/', import.meta.url); mkdirSync(ham, { recursive: true })
const yol = ([e, n]) => new URL(`${e}-${n}.mp3`, ham), eksik = is.filter(q => !existsSync(yol(q)))
if (eksik.length) { const ayar = eksik.map(q => `url = "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/${q[0]}-mp3/${AD[q[1] % 12]}${Math.floor(q[1] / 12) - 1}.mp3"\noutput = "${fileURLToPath(yol(q)).replaceAll('\\', '/')}"`).join('\n')
  spawnSync('curl', ['-sSf', '--parallel', '--parallel-max', '6', '--retry', '3', '--retry-all-errors', '--connect-timeout', '6', '--max-time', '45', '-K', '-'], { input: ayar, stdio: ['pipe', 'inherit', 'inherit'] }) }
const yok = is.filter(q => !existsSync(yol(q))); if (yok.length) { console.log('eksik kalan', yok.length, 'yeniden çalıştır'); process.exit(1) }
let bayt = 0; for (const q of is) { const b = readFileSync(yol(q)); bayt += b.length; (cik[q[0]] ??= {})[q[1]] = b.toString('base64') }
writeFileSync(new URL('../ses/ornekler.json', import.meta.url), JSON.stringify(cik)); console.log(Object.entries(cik).map(([e, k]) => `${e}:${Object.keys(k).length}`).join(' '), (bayt / 1e6).toFixed(1), 'MB')
