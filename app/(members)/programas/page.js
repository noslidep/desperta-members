import ProgramCard from '../../../components/ProgramCard'
import { getMyPrograms, getCurrentProfile } from '../../../lib/data'

export default async function Programs() {
  const [contents, profile] = await Promise.all([getMyPrograms(), getCurrentProfile()])
  const mine = contents.filter(item => item.enrolled)
  const locked = contents.filter(item => !item.enrolled)

  return (
    <div className="page">
      <div className="section-head">
        <div>
          
          <h1 className="vv-titulo-pagina">Meus programas</h1>
          <p>Tudo o que já é seu. Sem pressa, mas sem parar: constância vale mais que velocidade.</p>
        </div>
      </div>

      <section className="section section-first">
        <div className="section-head">
          <div>
            <h3>Seus acessos</h3>
            <p>Cursos, mentorias e experiências que já estão liberados para você.</p>
          </div>
        </div>
        {mine.length ? (
          <div className="grid grid-3">{mine.map(item => <ProgramCard key={item.id} program={item} />)}</div>
        ) : (
          <div className="card empty">Você ainda não tem programas liberados. Se já se inscreveu, fale com o suporte.</div>
        )}
      </section>

      {locked.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h3>Próximos passos da sua jornada</h3>
              <p>Quando sentir que é hora de ir além, eles estão aqui. Toque em “Quero saber mais” e a equipe fala com você.</p>
            </div>
          </div>
          <div className="grid grid-3">{locked.map(item => <ProgramCard key={item.id} program={item} profile={profile} />)}</div>
        </section>
      )}
    </div>
  )
}
