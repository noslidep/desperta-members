import AppIcon from '../../../components/AppIcon'
import { getEvents } from '../../../lib/data'

// O servidor roda em UTC: sem fuso explícito, um encontro às 19h aparecia como 22h.
const FUSO = 'America/Sao_Paulo'

// V1.21: "Adicionar à agenda" abre o Google Agenda com o encontro já preenchido.
function linkGoogleAgenda(e) {
  const fmt = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const fim = e.ends_at || new Date(new Date(e.starts_at).getTime() + 60 * 60 * 1000).toISOString()
  const detalhes = [e.description, e.meeting_url && `Link do encontro: ${e.meeting_url}`, 'Área de Membros Vanessa Vieira'].filter(Boolean).join('\n\n')
  const p = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${fmt(e.starts_at)}/${fmt(fim)}`, details: detalhes, location: e.meeting_url || e.location_label || '' })
  return `https://calendar.google.com/calendar/render?${p}`
}

export default async function Agenda() {
  const events = await getEvents()
  return <div className="page">
    <div className="section-head"><div><span className="eyebrow">Encontros</span><h3 style={{ fontSize: 30 }}>Agenda</h3><p>Nossos encontros ao vivo. Aparecer já é uma decisão.</p></div></div>
    <div className="grid grid-2">{events.map(e => <article className="card card-pad" key={e.id}>
      <span className="badge">{new Date(e.starts_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: FUSO }).toUpperCase()}</span>
      <h3>{e.title}</h3>
      <p className="muted">{new Date(e.starts_at).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short', timeZone: FUSO })}</p>
      <p className="muted">{e.location_label}</p>
      <div className="actions">
        <a className="btn btn-primary" href={linkGoogleAgenda(e)} target="_blank" rel="noopener noreferrer"><AppIcon name="calendarPlus" size={18} />Adicionar à agenda</a>
        {e.meeting_url && <a className="btn btn-secondary" href={e.meeting_url} target="_blank" rel="noopener noreferrer"><AppIcon name="video" size={18} />Entrar no encontro</a>}
      </div>
    </article>)}</div>
    {!events.length && <div className="card empty">Nenhum encontro marcado por enquanto. Assim que tiver, aparece aqui.</div>}
  </div>
}
