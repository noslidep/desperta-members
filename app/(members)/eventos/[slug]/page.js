import AppIcon from '../../../../components/AppIcon'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { eventos, getEvento, linkFormulario } from '../../../../lib/eventos'
import { getCurrentProfile } from '../../../../lib/data'

export function generateStaticParams() { return eventos.map(e => ({ slug: e.slug })) }

export async function generateMetadata({ params }) {
  const { slug } = await params
  const e = getEvento(slug)
  return { title: e ? e.nome : 'Evento' }
}

export default async function Evento({ params }) {
  const { slug } = await params
  const e = getEvento(slug)
  if (!e) notFound()
  const profile = await getCurrentProfile()
  const form = linkFormulario(e, profile)

  return <div className="page vv-vitrine">
    <Link prefetch={false} href="/eventos" className="vv-voltar"><AppIcon name="chevronLeft" size={16} />Todos os eventos</Link>

    <section className="vv-vitrine-hero">
      <div className="vv-vitrine-hero-txt">
        <Image src={e.logo} alt={e.nome} width={520} height={300} className="vv-vitrine-logo" priority />
        <span className="eyebrow">{e.formato}</span>
        <h1>{e.chamada}</h1>
        <div className={`vv-evento-data grande${e.proxima ? '' : ' em-breve'}`}>
          {e.proxima
            ? <><b>Próxima edição</b>{e.proxima.texto} · {e.proxima.local}</>
            : <><b>Próxima edição</b>Data em breve</>}
        </div>
        <a href="#participar" className="btn btn-primary">Quero participar</a>
      </div>
      {e.capa && <div className="vv-vitrine-hero-foto">
        <Image src={e.capa} alt={`${e.nome}: participantes da última edição`} fill sizes="(max-width: 900px) 100vw, 45vw" priority />
      </div>}
      {!e.capa && e.retrato && <div className="vv-vitrine-hero-retrato">
        <Image src={e.retrato} alt="Vanessa Vieira" fill sizes="(max-width: 900px) 70vw, 30vw" priority />
      </div>}
    </section>

    <section className="section vv-vitrine-sobre">
      <div className="vv-vitrine-texto">
        {e.texto.map((t, i) => <p key={i}>{t}</p>)}
      </div>
      <div className="vv-vitrine-pontos">
        {e.pontos.map(([titulo, desc]) => <div className="card vv-ponto" key={titulo}>
          <strong>{titulo}</strong><span>{desc}</span>
        </div>)}
      </div>
    </section>

    {(e.galeria.length > 0 || e.video) && <section className="section">
      <div className="section-head"><div><span className="eyebrow">Memórias</span><h3>{e.galeriaTitulo}</h3></div></div>
      <div className={`vv-galeria${e.video ? ' com-video' : ''}`}>
        {e.video && <div className="vv-galeria-video">
          <video controls playsInline preload="none" poster={e.video.capa} aria-label={e.video.titulo}>
            <source src={e.video.src} type="video/mp4" />
          </video>
        </div>}
        {e.galeria.map(src => <div className="vv-galeria-foto" key={src}>
          <Image src={src} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" />
        </div>)}
      </div>
    </section>}

    {e.galeria.length === 0 && !e.video && <section className="section card vv-galeria-vazia">
      <span className="eyebrow">Memórias</span>
      <p>As fotos da última edição chegam aqui em breve.</p>
    </section>}

    <section className="section vv-participar" id="participar">
      <div className="vv-participar-txt">
        <span className="eyebrow">Lista de interesse</span>
        <h3>{e.formTitulo}</h3>
        <p>{e.formTexto}</p>
        <p className="vv-participar-nota">Seu nome e e-mail já vêm preenchidos. Confira o WhatsApp e envie.</p>
      </div>
      <div className="vv-participar-form">
        <iframe src={form} title={`Formulário de interesse: ${e.nome}`} loading="lazy" />
      </div>
    </section>
  </div>
}
