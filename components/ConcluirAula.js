'use client'

// V1.26 — Recompensa ao concluir aula. O botão envia a mesma ação de sempre e, assim que
// grava, abre um cartão de comemoração com o selo dourado, o novo progresso do programa
// e o próximo passo. O componente fica no mesmo lugar quando a página se atualiza, então
// o cartão continua aberto até a aluna escolher.
import { useEffect, useRef, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import AppIcon from './AppIcon'

export default function ConcluirAula({ action, lessonId, programId, concluida, feitas, total, proxima, programaHref }) {
  const [aberto, setAberto] = useState(false)
  const [pendente, iniciar] = useTransition()
  const [depois, setDepois] = useState(feitas)
  const botaoRef = useRef(null)

  useEffect(() => {
    if (!aberto) return
    const fechar = e => { if (e.key === 'Escape') setAberto(false) }
    window.addEventListener('keydown', fechar)
    botaoRef.current?.focus()
    return () => window.removeEventListener('keydown', fechar)
  }, [aberto])

  function concluir(e) {
    e.preventDefault()
    const dados = new FormData(e.currentTarget)
    iniciar(async () => {
      await action(dados)
      setDepois(Math.min(total, feitas + 1))
      setAberto(true)
    })
  }

  const fim = total > 0 && depois >= total
  const pct = total ? Math.round((depois / total) * 100) : 0

  return <>
    {concluida && !aberto
      ? <span className="badge is-done"><AppIcon name="check" size={15} />Aula concluída</span>
      : !concluida && <form onSubmit={concluir}>
          <input type="hidden" name="lesson_id" value={lessonId} />
          <input type="hidden" name="program_id" value={programId} />
          <button className="btn btn-primary" disabled={pendente} aria-busy={pendente}>
            <AppIcon name="check" size={18} />{pendente ? 'Salvando…' : 'Marcar como concluída'}
          </button>
        </form>}

    {aberto && createPortal(<div className="vv-conquista" role="dialog" aria-modal="true" aria-labelledby="vv-conquista-titulo" onClick={e => { if (e.target === e.currentTarget) setAberto(false) }}>
      <div className="vv-conquista-card">
        <div className="vv-conquista-selo" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--a': `${i * 30}deg`, '--d': `${(i % 3) * 40}ms` }} />)}
          <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" /><path d="m20 33 8.5 8.5L45 24" /></svg>
        </div>
        <span className="vv-conquista-tag">{fim ? 'Programa concluído' : 'Aula concluída'}</span>
        <h2 id="vv-conquista-titulo">{fim ? 'Você chegou ao fim. E chegou inteira.' : 'Mais um passo dado, mulher.'}</h2>
        <p>{fim ? 'Constância é isso: aparecer até terminar. Seu certificado já está esperando por você.' : 'Constância vale mais que velocidade. Segue no seu ritmo, mas segue.'}</p>
        <div className="vv-conquista-prog">
          <div className="vv-conquista-barra"><span style={{ '--de': `${total ? (feitas / total) * 100 : 0}%`, '--para': `${pct}%` }} /></div>
          <small>{depois} de {total} aulas · {pct}%</small>
        </div>
        <div className="vv-conquista-acoes">
          {fim
            ? <Link prefetch={false} ref={botaoRef} className="btn btn-primary" href="/certificados">Ver meu certificado<AppIcon name="arrow" size={17} /></Link>
            : proxima
              ? <Link prefetch={false} ref={botaoRef} className="btn btn-primary" href={proxima}>Próxima aula<AppIcon name="arrow" size={17} /></Link>
              : <Link prefetch={false} ref={botaoRef} className="btn btn-primary" href={programaHref}>Voltar ao programa<AppIcon name="arrow" size={17} /></Link>}
          <button type="button" className="btn btn-secondary" onClick={() => setAberto(false)}>Ficar nesta aula</button>
        </div>
      </div>
    </div>, document.querySelector('.app-shell') || document.body)}
  </>
}
