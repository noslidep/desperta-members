'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import AppIcon from './AppIcon'

// [rota, ícone, nome no menu lateral, nome curto na barra do celular]
const items = [
  ['/dashboard', 'home', 'Início', 'Início'],
  ['/programas', 'play', 'Meus programas', 'Programas'],
  ['/audios', 'headphones', 'Pílula Desperta', 'Pílula'],
  ['/desperta-ia', 'ia', 'Desperta IA', 'Desperta IA'],
  ['/eventos', 'sparkles', 'Eventos', 'Eventos'],
  ['/agenda', 'calendar', 'Agenda'],
  ['/materiais', 'materials', 'Materiais'],
  ['/certificados', 'award', 'Certificados'],
  ['/suporte', 'support', 'Suporte'],
  ['/minha-conta', 'user', 'Minha conta']
]
// No celular cabem 4 abas + "Mais"; o resto abre numa gaveta.
const abasCelular = items.slice(0, 4)
const itensMais = items.slice(4)

function isActive(pathname, href) {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname?.startsWith(`${href}/`)
}

export default function Sidebar({ profile }) {
  const pathname = usePathname()
  const firstName = profile?.full_name || 'Aluna'
  const [maisAberto, setMaisAberto] = useState(false)
  const gavetaRef = useRef(null)
  const maisAtivo = itensMais.some(([href]) => isActive(pathname, href)) || pathname?.startsWith('/admin')

  // Fecha a gaveta ao trocar de página.
  useEffect(() => { setMaisAberto(false) }, [pathname])

  // Esc fecha; ao abrir, o foco vai para o primeiro item.
  useEffect(() => {
    if (!maisAberto) return
    gavetaRef.current?.querySelector('a,button')?.focus()
    const onKey = e => { if (e.key === 'Escape') setMaisAberto(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [maisAberto])

  return <>
    <aside className="sidebar sidebar-premium">
      <Link prefetch={false} className="brand" href="/dashboard" aria-label="Ir para o início">
        <Image src="/logo-vanessa.png" width={640} height={333} alt="Vanessa Vieira" priority />
      </Link>

      <div className="member-mini member-mini-premium">
        <div className="avatar">{firstName[0]}</div>
        <div className="member-mini-copy"><strong>{firstName}</strong><small>Minha jornada</small></div>
      </div>

      <nav className="nav nav-premium" aria-label="Navegação principal">
        {items.map(([href, icon, label]) => {
          const active = isActive(pathname, href)
          return <Link prefetch={false} key={href} href={href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
            <span className="ico"><AppIcon name={icon} size={22} /></span>
            <span className="label">{label}</span>
            <span className="nav-arrow" aria-hidden="true"><AppIcon name="chevronRight" size={16} /></span>
          </Link>
        })}
      </nav>

      <div className="sidebar-bottom">
        <Link prefetch={false} className="nav-bottom-link" href="/logout"><span className="ico"><AppIcon name="logout" size={21} /></span><span className="label">Sair</span></Link>
        {profile?.role === 'admin' && <Link prefetch={false} className={`nav-bottom-link ${pathname?.startsWith('/admin') ? 'active' : ''}`} href="/admin"><span className="ico"><AppIcon name="settings" size={21} /></span><span className="label">Administração</span></Link>}
      </div>
    </aside>

    <nav className="mobile-nav mobile-nav-premium" aria-label="Navegação móvel">
      {abasCelular.map(([href, icon, , curto]) => {
        const active = isActive(pathname, href)
        return <Link prefetch={false} key={href} href={href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}><span><AppIcon name={icon} size={21} /></span>{curto}</Link>
      })}
      <button type="button" className={`mobile-nav-mais ${maisAtivo || maisAberto ? 'active' : ''}`} aria-expanded={maisAberto} aria-controls="vv-mais" onClick={() => setMaisAberto(v => !v)}>
        <span><AppIcon name="more" size={21} /></span>Mais
      </button>
    </nav>

    <div className={`vv-mais-fundo ${maisAberto ? 'aberta' : ''}`} onClick={() => setMaisAberto(false)} aria-hidden="true" />
    <div id="vv-mais" ref={gavetaRef} className={`vv-mais ${maisAberto ? 'aberta' : ''}`} role="dialog" aria-modal="true" aria-label="Mais opções" inert={!maisAberto}>
      <div className="vv-mais-topo">
        <div className="vv-mais-quem"><div className="avatar">{firstName[0]}</div><strong>{firstName}</strong></div>
        <button type="button" className="vv-mais-fechar" onClick={() => setMaisAberto(false)} aria-label="Fechar"><AppIcon name="close" size={20} /></button>
      </div>
      <nav aria-label="Mais opções">
        {itensMais.map(([href, icon, label]) => {
          const active = isActive(pathname, href)
          return <Link prefetch={false} key={href} href={href} className={`vv-mais-item ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
            <span className="vv-mais-ico"><AppIcon name={icon} size={21} /></span>{label}<AppIcon name="chevronRight" size={18} className="vv-mais-seta" />
          </Link>
        })}
        {profile?.role === 'admin' && <Link prefetch={false} href="/admin" className="vv-mais-item"><span className="vv-mais-ico"><AppIcon name="settings" size={21} /></span>Administração<AppIcon name="chevronRight" size={18} className="vv-mais-seta" /></Link>}
        <Link prefetch={false} href="/logout" className="vv-mais-item vv-mais-sair"><span className="vv-mais-ico"><AppIcon name="logout" size={21} /></span>Sair</Link>
      </nav>
    </div>
  </>
}
