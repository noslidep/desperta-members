'use client'

import { useState } from 'react'
import Link from 'next/link'
import { analisarImportacao, aplicarImportacao } from '../app/admin/alunas/importar/actions'
import MensagemWhatsApp from './MensagemWhatsApp'

const dataBR = d => d ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : '—'
const SITUACAO = { nova: ['Nova', 'access-active'], existente: ['Já existe', 'access-completed'], invalida: ['Não importa', 'access-cancelled'] }

export default function ImportarGestor() {
  const [texto, setTexto] = useState('')
  const [linhas, setLinhas] = useState(null)
  const [marcadas, setMarcadas] = useState(new Set())
  const [convite, setConvite] = useState(true)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [resultado, setResultado] = useState(null)

  async function escolher(e) {
    const f = e.target.files?.[0]; if (!f) return
    setErro(''); setResultado(null); setLinhas(null); setOcupado(true)
    const t = await f.text(); setTexto(t)
    const r = await analisarImportacao(t)
    setOcupado(false)
    if (r.erro) { setErro(r.erro); return }
    setLinhas(r.linhas)
    setMarcadas(new Set(r.linhas.filter(l => l.situacao !== 'invalida').map(l => l.ref)))
  }

  function alternar(ref) { const n = new Set(marcadas); n.has(ref) ? n.delete(ref) : n.add(ref); setMarcadas(n) }

  async function importar() {
    if (!marcadas.size) return
    const novas = linhas.filter(l => marcadas.has(l.ref) && l.situacao === 'nova').length
    if (!confirm(`Importar ${marcadas.size} aluna(s)? ${novas ? `${novas} conta(s) nova(s) ${convite ? 'receberão o e-mail para criar a senha' : 'serão criadas sem e-mail'}.` : ''}`)) return
    setOcupado(true); setErro('')
    const r = await aplicarImportacao(texto, [...marcadas], convite)
    setOcupado(false)
    if (r.erro) { setErro(r.erro); return }
    setResultado(r.resultado); setLinhas(null)
  }

  if (resultado) {
    const ok = resultado.filter(r => r.ok), falhas = resultado.filter(r => !r.ok)
    return <div className="card card-pad">
      <h3 style={{ color: '#071b3e', marginTop: 0 }}>Importação concluída</h3>
      <p className="muted">{ok.length} aluna(s) atualizada(s){falhas.length ? `, ${falhas.length} com erro` : ''}. Use <b>Copiar mensagem de WhatsApp</b> para mandar a cada aluna o passo a passo do primeiro acesso.</p>
      <table className="table"><thead><tr><th>Aluna</th><th>Conta</th><th>Convite</th><th>Programas liberados/estendidos</th><th>Situação</th><th>Avisar a aluna</th></tr></thead><tbody>
        {resultado.map(r => <tr key={r.ref}>
          <td><strong>{r.nome}</strong><div className="table-sub">{r.email}</div></td>
          <td>{r.conta === 'nova' ? 'Criada' : 'Já existia'}</td>
          <td>{r.convite || '—'}</td>
          <td>{r.ok ? r.programas : '—'}</td>
          <td>{r.ok ? (r.pausa ? <span className="access-pill access-paused">Pausada (atraso)</span> : <span className="access-pill access-active">Liberada</span>) : <span className="alert-error" style={{ padding: '2px 8px', borderRadius: 6 }}>{r.erro}</span>}</td>
          <td>{r.ok && <MensagemWhatsApp nome={r.nome} email={r.email} telefone={r.telefone} compacto />}</td>
        </tr>)}
      </tbody></table>
      <div className="actions"><Link prefetch={false} className="btn btn-primary" href="/admin/alunas">Ver alunas</Link><button className="btn btn-secondary" onClick={() => { setResultado(null); setTexto('') }}>Importar outro arquivo</button></div>
    </div>
  }

  return <div>
    <div className="card form-card">
      <span className="eyebrow">Passo 1</span>
      <h3 style={{ color: '#071b3e' }}>Escolha o arquivo do Gestor</h3>
      <p className="muted">No Gestor Financeiro, abra <b>Clientes → Enviar para a Área de Membros</b> e baixe o arquivo <code>area-membros-AAAA-MM-DD.json</code>. Ele traz só nome, e-mail, WhatsApp, acessos e dias de atraso.</p>
      <div className="field"><input type="file" accept=".json,application/json" onChange={escolher} disabled={ocupado} /></div>
      {ocupado && !linhas && <p className="muted">Conferindo…</p>}
      {erro && <div className="alert alert-error">{erro}</div>}
    </div>

    {linhas && <section className="section">
      <div className="section-head"><div><span className="eyebrow">Passo 2</span><h3>Confira antes de gravar</h3>
        <p>Nada foi gravado ainda. Contas que já existem são reconhecidas pelo e-mail ou pelo WhatsApp e não duplicam. Atraso acima de 30 dias pausa aulas e áudios; o login continua.</p></div></div>
      <div className="card table-wrap">
        <table className="table"><thead><tr><th style={{ width: 40 }}>Sel.</th><th>Aluna</th><th>Conta</th><th>Acesso</th><th>Válido até</th><th>Pagamento</th></tr></thead><tbody>
          {linhas.map(l => {
            const [rot, cls] = SITUACAO[l.situacao]
            const ate = l.programas.map(p => p.ate).sort().pop()
            return <tr key={l.ref}>
              <td><input type="checkbox" checked={marcadas.has(l.ref)} disabled={l.situacao === 'invalida'} onChange={() => alternar(l.ref)} aria-label={`Selecionar ${l.nome}`} /></td>
              <td><strong>{l.nome}</strong><div className="table-sub">{l.email}{l.telefone ? ` • ${l.telefone}` : ''}</div>{l.avisos.map((a, i) => <div className="table-sub" style={{ color: '#9a5b00' }} key={i}>{a}</div>)}</td>
              <td><span className={`access-pill ${cls}`}>{rot}</span>{l.perfilNome && l.perfilNome !== l.nome && <div className="table-sub">Na área: {l.perfilNome}</div>}</td>
              <td><strong>{l.plano}</strong><div className="table-sub" title={l.programas.map(p => p.titulo).join(', ')}>{l.programas.length} programa(s)</div></td>
              <td>{dataBR(ate)}</td>
              <td>{l.financeiro === 'pausa' ? <span className="access-pill access-paused">Pausa: {l.atrasoDias} dias</span>
                : l.financeiro === 'aviso' ? <span className="access-pill access-expired">Aviso: {l.atrasoDias} dia(s)</span>
                : l.jaPausada ? <span className="access-pill access-active">Volta a liberar</span>
                : <span className="access-pill access-active">Em dia</span>}</td>
            </tr>
          })}
        </tbody></table>
      </div>
      <div className="sticky-save">
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={convite} onChange={e => setConvite(e.target.checked)} /> Enviar o e-mail para as contas novas criarem a senha</label>
        <button className="btn btn-primary" onClick={importar} disabled={ocupado || !marcadas.size}>{ocupado ? 'Importando…' : `Importar ${marcadas.size} aluna(s)`}</button>
      </div>
    </section>}
  </div>
}
