'use client'

// V1.27 — Botão "Quero saber mais" do convite: abre o formulário do WeSales numa janela
// por cima da área, já com o nome do programa e os dados da aluna preenchidos.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import AppIcon from './AppIcon'

export default function ConviteForm({ form, titulo, rotulo = 'Quero saber mais' }) {
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    if (!aberto) return
    const fechar = e => { if (e.key === 'Escape') setAberto(false) }
    window.addEventListener('keydown', fechar)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', fechar); document.body.style.overflow = '' }
  }, [aberto])

  return <>
    <button type="button" className="btn btn-secondary btn-dynamic program-card-action" onClick={() => setAberto(true)}>
      {rotulo}<span className="btn-arrow"><AppIcon name="arrow" size={16} /></span>
    </button>
    {aberto && createPortal(<div className="vv-convite" role="dialog" aria-modal="true" aria-label={`Quero saber mais: ${titulo}`} onClick={e => { if (e.target === e.currentTarget) setAberto(false) }}>
      <div className="vv-convite-janela">
        <div className="vv-convite-topo">
          <span>{titulo}</span>
          <button type="button" className="vv-convite-fechar" onClick={() => setAberto(false)} aria-label="Fechar"><AppIcon name="close" size={20} /></button>
        </div>
        <div className="vv-convite-corpo"><iframe src={form} title={`Formulário de interesse: ${titulo}`} /></div>
      </div>
    </div>, document.querySelector('.app-shell') || document.body)}
  </>
}
