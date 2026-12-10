import Image from 'next/image'
import Link from 'next/link'
import LoginForm from '../../components/LoginForm'
import LoginStage from '../../components/LoginStage'
import { isDemo } from '../../lib/supabase/server'

export default async function Login({ searchParams }) {
  const q = await searchParams
  const demo = isDemo()

  return (
    <main className="login-page">
      <LoginStage />
      <section className="login-panel">
        <Image className="login-logo" src="/logo-vanessa.png" width={640} height={333} alt="Vanessa Vieira" priority />
        <span className="eyebrow">Área de Membros</span>
        <h2>Bem-vinda de volta, <span className="texto-ouro">mulher.</span></h2>
        <p>Sua rota continua daqui. Entre com o e-mail da sua compra.</p>
        {demo && <div className="alert alert-info"><strong>Modo demonstração ativo.</strong><br />Você pode entrar sem Supabase configurado.</div>}
        <LoginForm demo={demo} initialError={q?.erro || ''} />
        <div className="login-links">
          {!demo && <Link href="/recuperar-senha">Primeiro acesso ou esqueci a senha</Link>}
        </div>
        <p className="login-nota">O acesso é liberado pela equipe ou na compra de um dos programas da Vanessa Vieira.</p>
      </section>
    </main>
  )
}
