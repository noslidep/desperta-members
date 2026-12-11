import AppIcon from './AppIcon'
import { linkWhatsApp } from '../lib/contato'

// V1.31 — Aviso para a aluna com acesso pausado por pendência financeira (atraso acima de 30 dias no Gestor).
// O login continua; aulas e áudios ficam bloqueados até regularizar.
export default function AcessoPausado({ compacto = false }) {
  const wa = linkWhatsApp('Olá! Meu acesso às aulas da Área de Membros está pausado. Quero regularizar.')
  return <section className={`card vv-pausado${compacto ? ' vv-pausado-compacto' : ''}`} role="status">
    <span className="vv-pausado-icone"><AppIcon name="lock" size={22} /></span>
    <div>
      <h3>Seu acesso às aulas está pausado</h3>
      <p>Existe uma pendência no seu pagamento. Assim que ela for resolvida, as aulas e os áudios voltam a abrir para você, com todo o seu progresso salvo.</p>
      {wa && <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">Falar com o suporte</a>}
    </div>
  </section>
}
