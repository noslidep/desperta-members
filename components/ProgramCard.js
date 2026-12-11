import Link from 'next/link'
import Image from 'next/image'
import ProgressBar from './ProgressBar'
import AppIcon from './AppIcon'
import { getContentType } from '../lib/content-types'
import { linkConvite } from '../lib/convite'
import ConviteForm from './ConviteForm'

function accessStateLabel(program) {
  if (program.status === 'coming_soon' || program.access_state === 'coming_soon') return 'Em breve'
  if (program.access_state === 'paused') return 'Acesso pausado'
  if (program.access_state === 'expired') return 'Acesso expirado'
  if (program.access_state === 'cancelled') return 'Acesso não disponível'
  return 'Acesso bloqueado'
}

export default function ProgramCard({ program, profile }) {
  const type = getContentType(program.content_type)
  const locked = !program.enrolled
  const form = locked ? linkConvite(program, profile) : null

  if (locked) {
    // V1.27 — Quem ainda não tem o programa vê um convite (capa clara, descrição e
    // "Quero saber mais"), não um cadeado. Acesso pausado/expirado continua avisando
    // e manda para o suporte.
    const perdido = ['paused', 'expired', 'cancelled'].includes(program.access_state)
    const emBreve = program.status === 'coming_soon' || program.access_state === 'coming_soon'
    return (
      <article className={`card program-card program-card-premium vv-convite-card${perdido ? ' is-perdido' : ''}`}>
        <div className="program-cover">
          {program.cover_url ? (
            <Image src={program.cover_url} fill unoptimized sizes="(max-width:720px) 100vw, 33vw" style={{ objectFit: 'cover' }} alt={program.title} />
          ) : (
            <div className="program-cover-fallback">{program.title}</div>
          )}
          <span className="content-type-badge">{type.label}</span>
          <span className="vv-convite-selo">{perdido ? accessStateLabel(program) : emBreve ? 'Em breve' : 'Conheça'}</span>
        </div>
        <div className="program-body">
          <h4>{program.title}</h4>
          <p>{program.subtitle || program.description}</p>
          {perdido
            ? <Link prefetch={false} className="btn btn-secondary btn-dynamic program-card-action" href="/suporte">Falar com o suporte<span className="btn-arrow"><AppIcon name="arrow" size={16} /></span></Link>
            : form && <ConviteForm form={form} titulo={program.title} rotulo={emBreve ? 'Quero ser avisada' : 'Quero saber mais'} />}
        </div>
      </article>
    )
  }

  return (
    <article className="card program-card program-card-premium">
      <div className="program-cover">
        {program.cover_url ? (
          <Image src={program.cover_url} fill sizes="(max-width:720px) 100vw, 33vw" style={{ objectFit: 'cover' }} alt={program.title} />
        ) : (
          <div className="program-cover-fallback">{program.title}</div>
        )}
        <span className="content-type-badge">{type.label}</span>
        <span className="status"><span className="status-dot" /> Ativo</span>
      </div>
      <div className="program-body">
        <h4>{program.title}</h4>
        <p>{program.subtitle || program.description}</p>
        <div className="program-progress-wrap"><ProgressBar value={program.progress} /></div>
        <div className="program-progress-meta"><span>{program.progress || 0}% concluído</span><span>{program.planned_lessons > program.total_lessons ? `${program.total_lessons}/${program.planned_lessons} disponíveis` : `${program.completed_lessons || 0}/${program.total_lessons || 0} aulas`}</span></div>
        <Link prefetch={false} className="btn btn-secondary btn-dynamic program-card-action" href={`/programas/${program.slug}`}>
          {program.progress ? type.continueLabel : type.accessLabel}<span className="btn-arrow"><AppIcon name="arrow" size={16} /></span>
        </Link>
      </div>
    </article>
  )
}
