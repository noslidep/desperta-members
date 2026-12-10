'use client'

import { useEffect, useRef, useState } from 'react'
import AppIcon from './AppIcon'

// V1.22 — Player dos áudios diários: tocar/pausar, voltar e avançar 15 s, velocidade,
// lembra onde a aluna parou e marca como ouvido ao terminar. Só um áudio toca por vez.
const VELOCIDADES = [1, 1.25, 1.5, 2]
const tempo = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

export default function AudioPlayer({ audio, destaque = false }) {
  const ref = useRef(null)
  const [tocando, setTocando] = useState(false)
  const [atual, setAtual] = useState(0)
  const [total, setTotal] = useState(audio.duration_seconds || 0)
  const [vel, setVel] = useState(1)
  const [ouvido, setOuvido] = useState(false)
  const chave = `vv-audio-${audio.id}`

  useEffect(() => {
    try { const salvo = JSON.parse(localStorage.getItem(chave) || '{}'); if (salvo.ouvido) setOuvido(true); if (salvo.t && ref.current) { ref.current.currentTime = salvo.t; setAtual(salvo.t) } } catch {}
    const outro = e => { if (e.detail !== audio.id) ref.current?.pause() }
    window.addEventListener('vv-audio-play', outro)
    return () => window.removeEventListener('vv-audio-play', outro)
  }, [audio.id, chave])

  function guardar(extra = {}) { try { const s = JSON.parse(localStorage.getItem(chave) || '{}'); localStorage.setItem(chave, JSON.stringify({ ...s, t: ref.current?.currentTime || 0, ...extra })) } catch {} }
  function alternar() { const a = ref.current; if (!a) return; if (a.paused) { window.dispatchEvent(new CustomEvent('vv-audio-play', { detail: audio.id })); a.play() } else a.pause() }
  function pular(s) { const a = ref.current; if (!a) return; a.currentTime = Math.min(Math.max(0, a.currentTime + s), a.duration || total); setAtual(a.currentTime) }
  function trocarVel() { const v = VELOCIDADES[(VELOCIDADES.indexOf(vel) + 1) % VELOCIDADES.length]; setVel(v); if (ref.current) ref.current.playbackRate = v }
  const pct = total ? Math.min(100, (atual / total) * 100) : 0

  if (!audio.src) return <div className="vv-player is-erro">Este áudio não carregou. Atualize a página; se continuar, fale com o suporte.</div>

  return <div className={`vv-player ${destaque ? 'is-destaque' : ''} ${tocando ? 'is-tocando' : ''}`}>
    <audio ref={ref} src={audio.src} preload="metadata"
      onLoadedMetadata={e => { if (Number.isFinite(e.currentTarget.duration)) setTotal(e.currentTarget.duration) }}
      onTimeUpdate={e => { setAtual(e.currentTarget.currentTime); if (Math.floor(e.currentTarget.currentTime) % 5 === 0) guardar() }}
      onPlay={() => setTocando(true)} onPause={() => { setTocando(false); guardar() }}
      onEnded={() => { setTocando(false); setOuvido(true); guardar({ ouvido: true, t: 0 }) }} />
    <button type="button" className="vv-player-play" onClick={alternar} aria-label={tocando ? 'Pausar' : 'Ouvir'}>
      <AppIcon name={tocando ? 'pause' : 'playFill'} size={destaque ? 26 : 20} />
    </button>
    <div className="vv-player-corpo">
      <input type="range" className="vv-player-barra" min={0} max={total || 0} step="0.1" value={atual}
        onChange={e => { if (ref.current) ref.current.currentTime = Number(e.target.value); setAtual(Number(e.target.value)) }}
        style={{ '--pct': `${pct}%` }} aria-label="Posição do áudio" aria-valuetext={`${tempo(atual)} de ${tempo(total)}`} />
      <div className="vv-player-linha">
        <span className="vv-player-tempo">{tempo(atual)} / {tempo(total)}</span>
        {ouvido && <span className="vv-player-ouvido"><AppIcon name="check" size={15} />Ouvido</span>}
        <span className="vv-player-ctrl">
          <button type="button" onClick={() => pular(-15)} aria-label="Voltar 15 segundos"><AppIcon name="back15" size={22} /></button>
          <button type="button" onClick={() => pular(15)} aria-label="Avançar 15 segundos"><AppIcon name="fwd15" size={22} /></button>
          <button type="button" className="vv-player-vel" onClick={trocarVel} aria-label={`Velocidade ${vel}x`}>{String(vel).replace('.', ',')}×</button>
        </span>
      </div>
    </div>
  </div>
}
