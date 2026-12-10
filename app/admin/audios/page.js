import AdminFileUpload from '../../../components/AdminFileUpload'
import { getAudiosAdmin } from '../../../lib/data'
import { createAudio, setAudioStatus, deleteAudio } from './actions'

const MSG = { publicado: 'Áudio publicado. Já aparece para as alunas.', oculto: 'Áudio escondido das alunas.', apagado: 'Áudio apagado.', demo: 'Modo demonstração: nada foi gravado.' }
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
const dataBR = d => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const dur = s => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '—'

export default async function AdminAudios({ searchParams }) {
  const sp = await searchParams
  const audios = await getAudiosAdmin()
  return <div className="page">
    <div className="section-head"><div><span className="eyebrow">Áudio do dia</span><h3 style={{ fontSize: 30 }}>Áudios</h3><p>Suba o áudio de hoje: ele aparece em destaque no Início das alunas e entra na lista de Áudios.</p></div></div>
    {sp?.erro && <div className="alert alert-error">{sp.erro}</div>}
    {sp?.ok && <div className="alert alert-success">{MSG[sp.ok] || 'Pronto.'}</div>}

    <form action={createAudio} className="card admin-editor-form">
      <h3 style={{ marginTop: 0, color: '#071b3e' }}>Novo áudio</h3>
      <div className="grid grid-2">
        <div className="field"><label htmlFor="au-title">Título</label><input id="au-title" name="title" required placeholder="Ex.: Constância não é intensidade" /></div>
        <div className="field"><label htmlFor="au-date">Data</label><input id="au-date" name="published_on" type="date" defaultValue={hojeSP()} required /></div>
      </div>
      <div className="field"><label htmlFor="au-desc">Descrição curta (opcional)</label><textarea id="au-desc" name="description" rows={2} placeholder="Uma frase sobre o que ela vai ouvir." /></div>
      <div className="field">
        <label>Arquivo de áudio (MP3 ou M4A, até 50 MB)</label>
        <AdminFileUpload bucket="audios" targetInputId="au-file" durationInputId="au-dur" accept="audio/*" label="Escolher áudio" pathPrefix="diarios" maxMb={50} />
        <input id="au-file" name="file_url" type="hidden" />
        <input id="au-dur" name="duration_seconds" type="hidden" />
      </div>
      <div className="actions">
        <button className="btn btn-primary" name="status" value="published">Publicar</button>
        <button className="btn btn-secondary" name="status" value="draft">Salvar sem publicar</button>
      </div>
    </form>

    <section className="section card">
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Data</th><th>Título</th><th>Duração</th><th>Situação</th><th></th></tr></thead>
        <tbody>
          {audios.map(a => <tr key={a.id}>
            <td>{dataBR(a.published_on)}</td>
            <td><strong>{a.title}</strong>{a.description && <div className="table-sub">{a.description}</div>}</td>
            <td>{dur(a.duration_seconds)}</td>
            <td>{a.status === 'published' ? <span className="access-pill access-active">Publicado</span> : <span className="access-pill access-none">Oculto</span>}</td>
            <td style={{ whiteSpace: 'nowrap' }}>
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
