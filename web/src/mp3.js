// Linux'taki masaüstü penceresi (Qt) MP3 çözemez. O zaman aynı işi mpg123 (WebAssembly) yapar.
import { MPEGDecoder } from 'mpg123-decoder'
let cozucu, sira = Promise.resolve()
const yerli = () => !!new Audio().canPlayType('audio/mpeg')
const ac = veri => sira = sira.catch(() => {}).then(async () => { if (cozucu) await cozucu.reset(); else { cozucu = new MPEGDecoder(); await cozucu.ready } return cozucu.decode(veri) })
/** Kısa örnek: AudioBuffer verir. */
export async function ornekCoz(ctx, veri) {
  if (yerli()) return ctx.decodeAudioData(veri.buffer)
  const { channelData, samplesDecoded, sampleRate } = await ac(veri), b = ctx.createBuffer(channelData.length, samplesDecoded, sampleRate)
  channelData.forEach((k, i) => b.copyToChannel(k, i)); return b
}
/** Şarkı dosyası: çalınabilen bir Blob verir. */
export async function calinir(dosya) {
  if (yerli() || !/mpeg|mp3/i.test(dosya.type + dosya.name)) return dosya
  const { channelData, samplesDecoded, sampleRate } = await ac(new Uint8Array(await dosya.arrayBuffer())); return samplesDecoded ? wav(channelData, samplesDecoded, sampleRate) : dosya
}
export function wav(kanallar, n, hiz) {
  const k = kanallar.length, d = new DataView(new ArrayBuffer(44 + n * k * 2)), yaz = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)))
  yaz(0, 'RIFF'); d.setUint32(4, 36 + n * k * 2, true); yaz(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, k, true); d.setUint32(24, hiz, true); d.setUint32(28, hiz * k * 2, true); d.setUint16(32, k * 2, true); d.setUint16(34, 16, true); yaz(36, 'data'); d.setUint32(40, n * k * 2, true)
  for (let i = 0, o = 44; i < n; i++) for (const s of kanallar) { d.setInt16(o, Math.max(-1, Math.min(1, s[i])) * 32767, true); o += 2 }
  return new Blob([d], { type: 'audio/wav' })
}
