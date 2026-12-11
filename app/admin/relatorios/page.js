import Link from 'next/link'
import ProgressBar from '../../../components/ProgressBar'
import { getRelatorioAlunas } from '../../../lib/relatorios'
import { foneWhatsApp, AREA_ENDERECO } from '../../../lib/contato'

// V1.36 — Relatórios por aluna: quem está avançando, quem esfriou e quem nunca entrou.
const FILTROS = [
  ['todas', 'Todas'], ['ativas', 'Ativas (até 7 dias)'], ['esfriando', 'Esfriando (8–30 dias)'],
  ['sumidas', 'Sumidas (+30 dias)'], ['nunca', 'Nunca entraram']
]

function quando(data) {
  if (!data) return '—'
  const d = new Date(data)
  const dias = Math.floor((Date.now() - d.getTime()) / 86400000)
  const texto = dias <= 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`
  return <>{texto}<div className="table-sub">{d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</div></>
}

function mensagemRetorno(a) {
  const primeiro = String(a.nome || '').trim().split(/\s+/)[0]
  if (a.situacao.chave === 'nunca') {
    return `Oi${primeiro ? `, ${primeiro}` : ''}! Vi que você ainda não entrou na Área de Membros. Está tudo liberado para você em https://${AREA_ENDERECO}. Se tiver qualquer dificuldade com o acesso, me chama aqui. 💛`
  }
  return `Oi${primeiro ? `, ${primeiro}` : ''}! Senti sua falta na Área de Membros. Tem conteúdo novo te esperando em https://${AREA_ENDERECO}. Bora retomar? 💛`
}

export default async function Relatorios({ searchParams }) {
  const q = await searchParams
  const filtro = FILTROS.some(([k]) => k === q?.filtro) ? q.filtro : 'todas'
  const { alunas, resumo } = await getRelatorioAlunas()
  const lista = filtro === 'todas' ? alunas : alunas.filter(a => a.situacao.chave === filtro)
  const contagem = { todas: resumo.total, ativas: resumo.ativas, esfriando: resumo.esfriando, sumidas: resumo.sumidas, nunca: resumo.nunca }

  return <div className="page">
    <div className="section-head"><div>
      <span className="eyebrow">Acompanhamento</span>
      <h3 style={{ fontSize: 30 }}>Relatórios por aluna</h3>
      <p>Quem está avançando, quem esfriou e quem ainda nem entrou. A última atividade conta login, páginas visitadas e aulas abertas.</p>
    </div></div>

    <div className="grid grid-4">
      <div className="card stat"><strong>{resumo.ativas}</strong><span>ativas nos últimos 7 dias</span></div>
      <div className="card stat"><strong>{resumo.esfriando + resumo.sumidas}</strong><span>esfriando ou sumidas</span></div>
      <div className="card stat"><strong>{resumo.nunca}</strong><span>nunca entraram</span></div>
      <div className="card stat"><strong>{resumo.aulas30}</strong><span>aulas concluídas em 30 dias</span></div>
    </div>

    <section className="section">
      <div className="relatorio-filtros">
        {FILTROS.map(([k, rotulo]) => <Link prefetch={false} key={k} href={k === 'todas' ? '/admin/relatorios' : `/admin/relatorios?filtro=${k}`}
          className={`btn btn-small ${filtro === k ? 'btn-primary' : 'btn-secondary'}`}>{rotulo} · {contagem[k]}</Link>)}
      </div>

      <div className="card table-wrap">
        <table className="table relatorio-tabela">
          <thead><tr><th>Aluna</th><th>Situação</th><th>Última atividade</th><th>Progresso</th><th>Últimos 30 dias</th><th></th></tr></thead>
          <tbody>
            {lista.map(a => {
              const fone = foneWhatsApp(a.telefone)
              const chamar = a.situacao.chave !== 'ativas' && fone
              return <tr key={a.id}>
                <td><strong>{a.nome || 'Sem nome'}</strong><div className="table-sub">{a.email}</div>
                  {a.financeiro?.pausado && <span className="access-pill access-paused" style={{ marginTop: 6 }}>Pausada por atraso</span>}</td>
                <td><span className={`access-pill ${a.situacao.classe}`}>{a.situacao.rotulo}</span></td>
                <td>{quando(a.ultimaAtividade)}</td>
                <td style={{ minWidth: 230 }}>
                  {a.aulasTotal ? <>
                    <div className="relatorio-geral"><strong>{a.pctGeral}%</strong><span>{a.feitasTotal}/{a.aulasTotal} aulas</span></div>
                    <ProgressBar value={a.pctGeral} />
                    <details className="relatorio-programas"><summary>Por programa</summary>
                      {a.programas.map(p => <div key={p.id} className="relatorio-programa">
                        <span>{p.titulo}</span><span>{p.feitas}/{p.total}</span><ProgressBar value={p.pct} />
                      </div>)}
                    </details>
                  </> : <span className="table-sub">Sem programa com aulas</span>}
                </td>
                <td>
                  <div>{a.concluidas30} aula(s) concluída(s)</div>
                  <div className="table-sub">{a.tarefas30} tarefa(s) do áudio marcada(s)</div>
                  {a.ultimaAula && <div className="table-sub">Última: {a.ultimaAula.titulo}</div>}
                </td>
                <td><div className="relatorio-acoes">
                  {chamar && <a className="btn btn-primary btn-small" target="_blank" rel="noopener noreferrer"
                    href={`https://wa.me/${fone}?text=${encodeURIComponent(mensagemRetorno(a))}`}>Chamar no WhatsApp</a>}
                  <Link prefetch={false} className="btn btn-secondary btn-small" href={`/admin/alunas/${a.id}`}>Ver aluna →</Link>
                </div></td>
              </tr>
            })}
            {!lista.length && <tr><td colSpan="6"><div className="empty">Nenhuma aluna neste filtro.</div></td></tr>}
          </tbody>
        </table>
      </div>
      <p className="footer-note">A atividade por página e as aulas abertas passaram a ser registradas em 11/12/2026. Antes disso, só o login e as aulas concluídas aparecem.</p>
    </section>
  </div>
}
