'use client'

// V1.29 — Converte o áudio do WhatsApp (ogg/opus) em MP3 no próprio navegador,
// para tocar em qualquer celular (inclusive iPhone). Mono, 64 kbps: ~0,5 MB por minuto.
export function precisaConverter(file) {
  const t = (file.type || '').toLowerCase(), n = (file.name || '').toLowerCase()
  return !(t === 'audio/mpeg' || t === 'audio/mp3' || n.endsWith('.mp3') || t === 'audio/mp4' || t === 'audio/x-m4a' || t === 'audio/m4a' || n.endsWith('.m4a'))
}

export async function converterParaMp3(file, aoProgredir = () => {}) {
  const { Mp3Encoder } = await import('@breezystack/lamejs')
  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 })
  let buf
  try { buf = await ctx.decodeAudioData(await file.arrayBuffer()) }
  catch { throw new Error('Este navegador não conseguiu abrir o áudio. Use o Chrome ou envie em MP3.') }
  finally { ctx.close?.() }

  // Mistura os canais em mono.
  const n = buf.length, mono = new Float32Array(n)
  for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / buf.numberOfChannels }
  const pcm = new Int16Array(n)
  for (let i = 0; i < n; i++) { const s = Math.max(-1, Math.min(1, mono[i])); pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff }

  const enc = new Mp3Encoder(1, buf.sampleRate, 64), partes = [], bloco = 1152 * 20
  for (let i = 0; i < n; i += bloco) {
    const out = enc.encodeBuffer(pcm.subarray(i, i + bloco)); if (out.length) partes.push(new Uint8Array(out))
    if ((i / bloco) % 25 === 0) { aoProgredir(Math.round(100 * i / n)); await new Promise(r => setTimeout(r)) }
  }
  const fim = enc.flush(); if (fim.length) partes.push(new Uint8Array(fim))
  aoProgredir(100)
  const nome = (file.name || 'audio').replace(/\.[^.]+$/, '') + '.mp3'
  return { file: new File(partes, nome, { type: 'audio/mpeg' }), duracao: Math.round(buf.duration) }
}
