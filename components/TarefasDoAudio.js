'use client'

import { useState, useTransition } from 'react'
import AppIcon from './AppIcon'
import { marcarTarefa } from '../app/(members)/audios/actions'

// V1.29 — As 3 tarefas do áudio do dia, com caixinha para a aluna marcar.
export default function TarefasDoAudio({ audio, compacto = false, deHoje = true }) {
  const tarefas = Array.isArray(audio?.tasks) ? audio.tasks.filter(Boolean) : []
  const [feitas, setFeitas] = useState(() => new Set(audio?.feitas || []))
  const [, iniciar] = useTransition()
  if (!tarefas.length) return null

  function alternar(i) {
    const agora = !feitas.has(i)
    setFeitas(s => { const n = new Set(s); agora ? n.add(i) : n.delete(i); return n })
    iniciar(async () => {
      const r = await marcarTarefa(audio.id, i, agora)
      if (!r?.ok) setFeitas(s => { const n = new Set(s); agora ? n.delete(i) : n.add(i); return n })
    })
  }

  const todas = tarefas.every((_, i) => feitas.has(i))
  return <div className={`vv-tarefas ${compacto ? 'is-compacto' : ''}`}>
    <div className="vv-tarefas-head"><strong>{deHoje ? 'Para fazer hoje' : 'Para colocar em prática'}</strong><span>{feitas.size} de {tarefas.length}</span></div>
    <ul>
      {tarefas.map((t, i) => <li key={i}>
        <button type="button" className={`vv-tarefa ${feitas.has(i) ? 'is-feita' : ''}`} onClick={() => alternar(i)} aria-pressed={feitas.has(i)}>
          <span className="vv-tarefa-caixa" aria-hidden="true">{feitas.has(i) && <AppIcon name="check" size={14} />}</span>
          <span className="vv-tarefa-txt">{t}</span>
        </button>
      </li>)}
    </ul>
    {todas && <p className="vv-tarefas-fim" role="status">Feito, mulher. Hoje você não só ouviu: você agiu.</p>}
  </div>
}
