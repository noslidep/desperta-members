import Link from 'next/link'
import { SUPORTE_WHATSAPP, linkWhatsApp } from '../../lib/contato'
import TelaErro from '../../components/TelaErro'

export default function NaoEncontrada() {
  return <TelaErro titulo="Essa página não está aqui." texto="Pode ser um link antigo ou um endereço com um errinho. Seus programas continuam no mesmo lugar.">
    <Link prefetch={false} className="btn btn-primary" href="/programas">Ver meus programas</Link>
    <Link prefetch={false} className="btn btn-secondary" href="/dashboard">Ir para o início</Link>
    {SUPORTE_WHATSAPP && <a className="btn btn-secondary" href={linkWhatsApp('Oi! Tentei abrir uma página da área de membros e ela não apareceu.')} target="_blank" rel="noopener noreferrer">Falar com a equipe</a>}
    </TelaErro>
}
