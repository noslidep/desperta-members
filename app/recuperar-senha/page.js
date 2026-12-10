import AppIcon from '../../components/AppIcon'
import Image from 'next/image'
import Link from 'next/link'
import ResetPasswordRequestForm from '../../components/ResetPasswordRequestForm'
import LoginStage from '../../components/LoginStage'

export default function RecuperarSenha() {
  return <main className="login-page">
    <LoginStage />
    <section className="login-panel">
      <Image className="login-logo" src="/logo-vanessa.png" width={640} height={333} alt="Vanessa Vieira" priority />
      <span className="eyebrow">Acesso</span>
      <h2>Esqueceu a senha? Acontece, <span className="texto-ouro">mulher.</span></h2>
      <p>Coloque o e-mail da sua compra. Você recebe um link para criar uma senha nova. Vale também para o primeiro acesso.</p>
      <ResetPasswordRequestForm />
      <div className="login-links"><Link href="/login" className="vv-link-icone"><AppIcon name="chevronLeft" size={15} />Voltar para o login</Link></div>
    </section>
  </main>
}
