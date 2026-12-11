import Link from 'next/link'
import { SUPORTE_WHATSAPP, linkWhatsApp } from '../lib/contato'
import TelaErro from '../components/TelaErro'

// Endereço que não existe em lugar nenhum da área (fora do menu da aluna).
export default function NaoEncontrada() {
  return <div className="app-shell vv-erro-solta">
    <TelaErro titulo="Essa página não está aqui." texto="Pode ser um link antigo ou um endereço com um errinho. Entre na sua área para continuar de onde parou.">
      <Link prefetch={false} className="btn btn-primary" href="/dashboard">Ir para a minha área</Link>
      {SUPORTE_WHATSAPP && <a className="btn btn-secondary" href={linkWhatsApp('Oi! Tentei abrir uma página da área de membros e ela não apareceu.')} target="_blank" rel="noopener noreferrer">Falar com a equipe</a>}
    </TelaErro>
  </div>
}
