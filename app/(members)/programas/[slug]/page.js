import AppIcon from '../../../../components/AppIcon'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import ProgressBar from '../../../../components/ProgressBar'
import { getProgramBySlug, getAcessoPausado } from '../../../../lib/data'
import AcessoPausado from '../../../../components/AcessoPausado'
import { getContentType } from '../../../../lib/content-types'

function dur(s) { if (!s) return ''; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

export default async function Program({ params }) {
  const { slug } = await params
  if (await getAcessoPausado()) return <div className="page"><AcessoPausado /></div>
  const data = await getProgramBySlug(slug)
  if (!data) notFound()
  const { program, modules } = data
  const type = getContentType(program.content_type)
  const availableLessons = modules.flatMap(m => m.lessons || []).filter(l => l.status === 'published')
  const first = availableLessons.find(l => !l.is_completed) || availableLessons[0]

  return <div className="page">
    <section className="course-hero">
      <div>
        <span className="eyebrow">{type.label}</span>
        <h1>{program.title}</h1>
        <p style={{ color: '#d5deeb', lineHeight: 1.6 }}>{program.subtitle || program.description}</p>
        <div style={{ maxWidth: 520, marginTop: 18 }}>
          <ProgressBar value={program.progress} />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap', fontSize: 12, color: '#cbd5e2', marginTop: 7 }}><span>{program.progress}% concluído</span><span>{program.planned_lessons > program.total_lessons ? `${program.completed_lessons}/${program.total_lessons} concluídas • ${program.total_lessons}/${program.planned_lessons} disponíveis` : `${program.completed_lessons}/${program.total_lessons} aulas`}</span></div>
        </div>
        {first && <div className="actions">
          <Link prefetch={false} className="btn btn-primary" href={`/aulas/${first.id}`}><AppIcon name="playFill" size={16} />{program.progress ? type.continueLabel : type.accessLabel}</Link>
          <Link prefetch={false} className="btn btn-ghost" href="/materiais">Materiais</Link>
        </div>}
      </div>
      <div className="course-logo"><Image src={program.logo_url || program.cover_url || '/formula-gestao-vendas.png'} width={420} height={300} alt={`Logo ${program.title}`} unoptimized /></div>
    </section>
    <section className="section">
      <div className="section-head"><div><h3>Conteúdo</h3><p>No seu ritmo, mas sem parar. Seu progresso fica salvo.</p></div></div>
      <div className="grid">{modules.map((m, i) => <article className="card module" key={m.id}>
        <div className="module-head"><div><span className="eyebrow">Módulo {i + 1}</span><h4>{m.title.replace(/^Módulo \d+ — /, '')}</h4></div><span className="badge">{m.is_upcoming ? 'Em breve' : `${(m.lessons || []).filter(l => l.is_completed).length}/${(m.lessons || []).filter(l => l.status === 'published').length} concluídas`}</span></div>
        {(m.lessons || []).map((l, j) => <div className={`lesson ${l.is_completed ? 'done' : ''} ${l.is_current ? 'current' : ''}`} key={l.id} style={l.is_upcoming ? {opacity:.68} : undefined}>
          <div className="lesson-status">{l.is_completed ? <AppIcon name="check" size={16} /> : l.is_upcoming ? <AppIcon name="clock" size={16} /> : String(j + 1).padStart(2, '0')}</div>
          <div className="lesson-title"><strong>{l.title}</strong><span>{l.is_upcoming ? 'Em breve' : `${dur(l.duration_seconds)} ${l.is_current ? '• Continue daqui' : ''}`}</span></div>
          {l.is_upcoming ? <span className="badge">Em breve</span> : <Link prefetch={false} className="btn btn-secondary" href={`/aulas/${l.id}`}>{l.is_completed ? 'Rever' : 'Assistir'}<AppIcon name="arrow" size={16} /></Link>}
        </div>)}
      </article>)}</div>
    </section>
  </div>
}
