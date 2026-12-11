'use client'

import { useState } from 'react'
import { mensagemBoasVindas, foneWhatsApp } from '../lib/contato'

// V1.32 — Copia (ou abre no WhatsApp) a mensagem com o passo a passo do primeiro acesso.
export default function MensagemWhatsApp({ nome, email, telefone, compacto = false }) {
  const [copiado, setCopiado] = useState(false)
  if (!email) return null
  const texto = mensagemBoasVindas({ nome, email })
  const fone = foneWhatsApp(telefone)

  async function copiar() {
    try { await navigator.clipboard.writeText(texto) }
    catch {
      const t = document.createElement('textarea'); t.value = texto; document.body.appendChild(t); t.select()
      document.execCommand('copy'); t.remove()
    }
    setCopiado(true); setTimeout(() => setCopiado(false), 2500)
  }

  const cls = compacto ? 'btn btn-secondary btn-small' : 'btn btn-secondary'
  return <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
    <button type="button" className={cls} onClick={copiar}>{copiado ? 'Mensagem copiada!' : 'Copiar mensagem de WhatsApp'}</button>
    {fone && <a className={cls} href={`https://wa.me/${fone}?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer">Abrir no WhatsApp</a>}
  </span>
}
