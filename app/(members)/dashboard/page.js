import Image from 'next/image'
import Link from 'next/link'
import ProgramCard from '../../../components/ProgramCard'
import ProgressBar from '../../../components/ProgressBar'
import AppIcon from '../../../components/AppIcon'
import AudioPlayer from '../../../components/AudioPlayer'
import TarefasDoAudio from '../../../components/TarefasDoAudio'
import { getCurrentProfile, getMyPrograms, getEvents, getMaterials, getAnnouncements, getAudios, getAcessoPausado } from '../../../lib/data'
import AcessoPausado from '../../../components/AcessoPausado'
import { getContentType } from '../../../lib/content-types'

const FUSO = 'America/Sao_Paulo'
// Frase da semana (do cérebro da Vanessa): usada quando não há aviso publicado. Troca toda semana.
const FRASES_DA_SEMANA = [
  'Venda não é dom. É comportamento e rota.',
  'Você não precisa trabalhar mais. Você precisa de direção.',
  'Trabalhar mais não resolve falta de estrutura.',
  'Oferecer não é incomodar. É mostrar possibilidades.',
  'Coragem não é não sentir vergonha. É não deixar que ela decida por você.',
  'Não diminua o seu tamanho para caber em ambientes pequenos.',
  'Toda vez que você se abandona, o negócio sente.',
  'Você não precisa acelerar. Precisa sustentar.'
]

function fraseDaSemana(agora) {
  const semana = Math.floor((agora.getTime() - Date.UTC(2026, 0, 5)) / (7 * 24 * 3600 * 1000))
  return FRASES_DA_SEMANA[((semana % FRASES_DA_SEMANA.length) + FRASES_DA_SEMANA.length) % FRASES_DA_SEMANA.length]
}

function saudacao(agora) {
  const hora = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hour12: false, timeZone: FUSO }).format(agora))
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

function dataPorExtenso(agora) {
  const txt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: FUSO }).format(agora)
  return txt.charAt(0).toUpperCase() + txt.slice(1)
}

function diaMes(iso) {
  const d = new Date(iso)
  return {
    dia: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', timeZone: FUSO }).format(d),
    mes: new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: FUSO }).format(d).replace('.', '').toUpperCase(),
    quando: new Intl.DateTimeFormat('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: FUSO }).format(d)
  }
}

function aulasTexto(item) {
  if (item.planned_lessons > item.total_lessons) return `${item.completed_lessons || 0} de ${item.total_lessons} aulas • ${item.total_lessons}/${item.planned_lessons} liberadas`
  return `${item.completed_lessons || 0} de ${item.total_lessons || 0} aulas`
}

export default async function Dashboard() {
  const [profile, contents, events, materials, ann, audios, pausada] = await Promise.all([
    getCurrentProfile(), getMyPrograms(), getEvents(), getMaterials(), getAnnouncements(), getAudios(1), getAcessoPausado()
  ])
  const audio = audios[0]
  const audioDeHoje = audio?.published_on === new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(new Date())
  const mine = contents.filter(item => item.enrolled)
  const locked = contents.filter(item => !item.enrolled)
  const active = mine.find(item => item.progress > 0 && item.progress < 100) || mine[0]
  const activeType = active ? getContentType(active.content_type) : null
  const firstName = profile?.full_name?.split(' ')[0] || 'Aluna'
  const agora = new Date()
  const mensagem = ann?.[0]

  return <div className="page dashboard-vv">
    <header className="vv-topo">
      <div>
        <span className="eyebrow">{dataPorExtenso(agora)}</span>
        <h1>{saudacao(agora)}, <em className="texto-ouro">{firstName}.</em></h1>
      </div>
      {active && <span className="vv-topo-meta">{active.title} • {active.progress || 0}% concluído</span>}
    </header>

    {pausada ? <AcessoPausado /> : active ? <section className="vv-continuar">
      <Link prefetch={false} href={`/programas/${active.slug}`} className="vv-continuar-capa" aria-label={`${activeType.continueLabel}: ${active.title}`}>
        <Image src={active.cover_url || '/formula-gestao-vendas.png'} width={1600} height={900} alt={active.title} unoptimized />
      </Link>
      <div className="vv-continuar-info">
        <span className="eyebrow">Seu próximo passo</span>
        <h3>{active.title}</h3>
        {active.subtitle && <p className="vv-continuar-sub">{active.subtitle}</p>}
        <div className="vv-prog"><span>Seu progresso</span><b>{aulasTexto(active)}</b></div>
        <ProgressBar value={active.progress} />
        <div className="actions"><Link prefetch={false} className="btn btn-primary btn-dynamic" href={`/programas/${active.slug}`}>{activeType.continueLabel}<span className="btn-arrow"><AppIcon name="arrow" size={17} /></span></Link></div>
      </div>
    </section> : <section className="card vv-vazio">Seu acesso ainda não apareceu por aqui. Se você acabou de se inscrever, fale com o suporte que a gente resolve.</section>}

    {audio && !pausada && <section className="card vv-audio-dia">
      <div className="vv-audio-dia-txt">
        <img src="/pilula-desperta.webp" alt="" width="64" height="64" className="vv-pilula-img vv-pilula-inicio" />
        <span className="vv-audio-quando"><AppIcon name="pilula" size={16} />{audioDeHoje ? 'Pílula Desperta de hoje' : 'Última Pílula Desperta'}</span>
        <h3>{audio.title}</h3>
        <Link prefetch={false} href="/audios" className="section-link">Todas as pílulas <AppIcon name="arrow" size={16} /></Link>
      </div>
      <AudioPlayer audio={audio} destaque />
      <TarefasDoAudio audio={audio} compacto deHoje={audioDeHoje} />
    </section>}

    <section className="vv-linha2">
      <div className="card vv-frase">
        <span className="eyebrow">{mensagem ? 'Mensagem da Vanessa' : 'Para levar nesta semana'}</span>
        <blockquote>{mensagem?.title || fraseDaSemana(agora)}</blockquote>
        {mensagem?.body && <p>{mensagem.body}</p>}
        <Image className="vv-assinatura" src="/assinatura-vanessa.png" width={360} height={385} alt="Assinatura de Vanessa Vieira" />
      </div>
      <div className="card vv-agenda">
        <span className="eyebrow">Próximos encontros</span>
        <h3>Olho no olho</h3>
        {events.slice(0, 3).map(e => {
          const d = diaMes(e.starts_at)
          return <div className="vv-evento" key={e.id}>
            <div className="vv-evento-dia"><b>{d.dia}</b><small>{d.mes}</small></div>
            <div className="vv-evento-txt"><strong>{e.title}</strong><span>{d.quando}{e.location_label ? ` • ${e.location_label}` : ''}</span></div>
          </div>
        })}
        {!events.length && <p className="vv-agenda-vazia">Nenhum encontro marcado por enquanto. Assim que tiver, aparece aqui.</p>}
        <Link prefetch={false} className="section-link" href="/agenda">Ver agenda completa <AppIcon name="arrow" size={16} /></Link>
      </div>
    </section>

    <section className="section">
      <div className="section-head">
        <div><h3>Meus programas</h3></div>
        <Link prefetch={false} href="/programas" className="section-link">Ver todos <AppIcon name="arrow" size={16} /></Link>
      </div>
      {mine.length ? <div className="grid grid-3">{mine.slice(0, 3).map(item => <ProgramCard key={item.id} program={item} />)}</div> : <div className="card empty">Seu acesso ainda não apareceu por aqui. Se você acabou de se inscrever, fale com o suporte.</div>}
    </section>

    {locked.length > 0 && <section className="section">
      <div className="section-head"><div><h3>Próximos passos da sua jornada</h3><p>Quando sentir que é hora de ir além, eles estão aqui.</p></div></div>
      <div className="grid grid-3">{locked.slice(0, 3).map(item => <ProgramCard key={item.id} program={item} profile={profile} />)}</div>
    </section>}

    {materials.length > 0 && <section className="section">
      <div className="section-head">
        <div><h3>Para colocar em prática</h3></div>
        <Link prefetch={false} href="/materiais" className="section-link">Abrir biblioteca <AppIcon name="arrow" size={16} /></Link>
      </div>
      <div className="card list resource-card">
        {materials.slice(0, 3).map(m => <div className="list-item" key={m.id}><div className="list-icon"><AppIcon name="file" size={20} /></div><div className="list-main"><strong>{m.title}</strong><span>{m.program_title} • {m.file_type || 'Material'}</span></div></div>)}
      </div>
    </section>}
  </div>
}
