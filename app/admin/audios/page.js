import AudioDoDiaForm from '../../../components/AudioDoDiaForm'
import { isDemo } from '../../../lib/supabase/server'
import { getAudiosAdmin } from '../../../lib/data'
import { createAudio, updateAudio, setAudioStatus, deleteAudio, gerarComIA } from './actions'

// A IA pode levar alguns segundos ouvindo o áudio.
export const maxDuration = 300

const MSG = { salvo: 'Alterações salvas.', publicado: 'Áudio publicado. Já aparece para as alunas.', oculto: 'Áudio escondido das alunas.', apagado: 'Áudio apagado.', demo: 'Modo demonstração: nada foi gravado.' }
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
const dataBR = d => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const dur = s => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '—'

export default async function AdminAudios({ searchParams }) {
  const sp = await searchParams
  const audios = await getAudiosAdmin()
  const editando = sp?.editar ? audios.find(a => a.id === sp.editar) || null : null
  return <div className="page">
    <div className="section-head"><div><span className="eyebrow">Áudios</span><h3 style={{ fontSize: 30 }}>Pílula Desperta</h3><p>Suba o áudio de hoje (pode ser o do WhatsApp). A IA sugere título, resumo e 3 tarefas; você revisa e publica. Ele aparece no Início das alunas e na Pílula Desperta.</p></div></div>
    {sp?.erro && <div className="alert alert-error">{sp.erro}</div>}
    {sp?.ok && <div className="alert alert-success">{MSG[sp.ok] || 'Pronto.'}</div>}

    {editando
      ? <AudioDoDiaForm key={editando.id} action={updateAudio} gerar={gerarComIA} hoje={hojeSP()} demo={isDemo()} inicial={editando} />
      : <AudioDoDiaForm key="novo" action={createAudio} gerar={gerarComIA} hoje={hojeSP()} demo={isDemo()} />}

    <section className="section card">
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Data</th><th>Título</th><th>Duração</th><th>Situação</th><th></th></tr></thead>
        <tbody>
          {audios.map(a => <tr key={a.id}>
            <td>{dataBR(a.published_on)}</td>
            <td><strong>{a.title}</strong>{a.description && <div className="table-sub">{a.description}</div>}{a.tasks?.length > 0 && <div className="table-sub">{a.tasks.length} tarefas</div>}</td>
            <td>{dur(a.duration_seconds)}</td>
            <td>{a.status === 'published' ? <span className="access-pill access-active">Publicado</span> : <span className="access-pill access-none">Oculto</span>}</td>
            <td style={{ whiteSpace: 'nowrap' }}>
              <a className="btn btn-secondary btn-small" href={`/admin/audios?editar=${a.id}`}>Editar</a>{' '}
              <form action={setAudioStatus} style={{ display: 'inline' }}><input type="hidden" name="id" value={a.id} /><button className="btn btn-secondary btn-small" name="status" value={a.status === 'published' ? 'draft' : 'published'}>{a.status === 'published' ? 'Esconder' : 'Publicar'}</button></form>{' '}
              <form action={deleteAudio} style={{ display: 'inline' }}><input type="hidden" name="id" value={a.id} /><button className="btn btn-danger btn-small">Apagar</button></form>
            </td>
          </tr>)}
          {!audios.length && <tr><td colSpan={5} className="empty">Nenhum áudio ainda. O primeiro entra hoje.</td></tr>}
        </tbody>
      </table></div>
    </section>
  </div>
}
