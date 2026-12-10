'use client'

import Link from 'next/link'
import TelaErro from '../../components/TelaErro'

export default function Erro({ reset }) {
  return <TelaErro titulo="Algo saiu do caminho." texto="Não foi você: tivemos um problema ao abrir esta página. Tente de novo. Se continuar, fale com a equipe.">
    <button type="button" className="btn btn-primary" onClick={() => reset()}>Tentar de novo</button>
    <Link prefetch={false} className="btn btn-secondary" href="/suporte">Falar com o suporte</Link>
  </TelaErro>
}
