import AudioPlayer from '../../../components/AudioPlayer'
import TarefasDoAudio from '../../../components/TarefasDoAudio'
import { getAudios, getAcessoPausado } from '../../../lib/data'
import AcessoPausado from '../../../components/AcessoPausado'

const FUSO = 'America/Sao_Paulo'
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(new Date())
const dataLonga = d => { const t = new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1) }

export default async function Audios() {
  const [audios, pausada] = await Promise.all([getAudios(), getAcessoPausado()])
  const [ultimo, ...anteriores] = audios
  const ehHoje = ultimo?.published_on === hojeSP()

  return <div className="page vv-audios">
    <div className="section-head vv-pilula-topo"><img src="/pilula-desperta.webp" alt="" width="88" height="88" className="vv-pilula-img" /><div><h1 className="vv-titulo-pagina">Pílula Desperta</h1><p>Alguns minutos com a Vanessa para começar o dia com direção. Ouça no seu ritmo.</p></div></div>

    {pausada ? <AcessoPausado compacto /> : ultimo ? <article className="card vv-audio-hoje">
      <span className="vv-audio-quando">{ehHoje ? 'Hoje' : dataLonga(ultimo.published_on)}</span>
      <h2>{ultimo.title}</h2>
      {ultimo.description && <p>{ultimo.description}</p>}
      <AudioPlayer audio={ultimo} destaque />
      <TarefasDoAudio audio={ultimo} deHoje={ehHoje} />
    </article> : <div className="card empty">A primeira pílula chega em breve. Assim que estiver no ar, aparece aqui.</div>}

    {anteriores.length > 0 && <section className="section">
      <h3 className="vv-faq-titulo">Anteriores</h3>
      <div className="vv-audio-lista">
        {anteriores.map(a => <article className="vv-audio-item" key={a.id}>
          <div className="vv-audio-item-txt"><span className="vv-audio-quando">{dataLonga(a.published_on)}</span><strong>{a.title}</strong>{a.description && <p>{a.description}</p>}</div>
          <AudioPlayer audio={a} />
        </article>)}
      </div>
    </section>}
  </div>
}
