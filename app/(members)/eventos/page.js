import Link from 'next/link'
import Image from 'next/image'
import { eventos } from '../../../lib/eventos'

export const metadata = { title: 'Eventos presenciais' }

export default function Eventos() {
  return <div className="page vv-eventos">
    <div className="section-head"><div>
      <span className="eyebrow">Presencial</span>
      <h3 style={{ fontSize: 30 }}>Eventos</h3>
      <p>Tem coisa que só acontece olho no olho. Conheça os encontros presenciais e garanta o seu lugar na próxima edição.</p>
    </div></div>

    <div className="vv-eventos-grid">
      {eventos.map(e => <Link prefetch={false} key={e.slug} href={`/eventos/${e.slug}`} className="card vv-evento-card">
        <div className={`vv-evento-card-capa${e.capa ? '' : ' so-logo'}`}>
          {e.capa
            ? <Image src={e.capa} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" />
            : <Image src={e.logo} alt="" width={420} height={240} className="vv-evento-card-logo" />}
        </div>
        <div className="vv-evento-card-info">
          <span className="eyebrow">{e.formato}</span>
          <h4>{e.nome}</h4>
          <p>{e.chamada}</p>
          <span className={`vv-evento-data${e.proxima ? '' : ' em-breve'}`}>
            {e.proxima ? `${e.proxima.texto} · ${e.proxima.local}` : 'Próxima edição em breve'}
          </span>
          <span className="vv-evento-card-link">Conhecer o evento ›</span>
        </div>
      </Link>)}
    </div>
  </div>
}
