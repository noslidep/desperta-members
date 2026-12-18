'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// No computador fica escondida (o menu lateral já mostra a marca); no celular é o cabeçalho
// e diz em que parte da área a aluna está.
const titulos = [
  ['/dashboard', 'Início'], ['/programas', 'Meus programas'], ['/aulas', 'Aula'], ['/audios', 'Pílula Desperta'], ['/desperta-ia', 'Desperta IA'], ['/eventos', 'Eventos'],
  ['/agenda', 'Agenda'], ['/materiais', 'Materiais'], ['/certificados', 'Certificados'],
  ['/suporte', 'Suporte'], ['/minha-conta', 'Minha conta']
]

export default function Topbar({ title }) {
  const pathname = usePathname() || ''
  const nome = title || titulos.find(([rota]) => pathname === rota || pathname.startsWith(`${rota}/`))?.[1] || 'Área de Membros'
  return <header className="topbar">
    <div className="topbar-marca">
      <Link prefetch={false} href="/dashboard" aria-label="Ir para o início"><Image src="/icone-vanessa.png" width={240} height={123} alt="Vanessa Vieira" /></Link>
      <p className="topbar-titulo">{nome}</p>
    </div>
  </header>
}
