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
      <h2>Vamos recuperar <span className="texto-ouro">seu acesso.</span></h2>
      <p>Informe o e-mail cadastrado. Você recebe um link seguro para criar ou redefinir sua senha. Vale também para quem recebeu o convite e ainda não criou a senha.</p>
      <ResetPasswordRequestForm />
      <div className="login-links"><Link href="/login">← Voltar para o login</Link></div>
    </section>
  </main>
}
