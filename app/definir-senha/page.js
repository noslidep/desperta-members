import Image from 'next/image'
import SetPasswordForm from '../../components/SetPasswordForm'
import LoginStage from '../../components/LoginStage'

// Esta página precisa ser pública: links de convite/recuperação podem chegar com a sessão
// no hash da URL, que só o navegador consegue concluir antes de definir a senha.
export default function DefinirSenha() {
  return <main className="login-page">
    <LoginStage />
    <section className="login-panel">
      <Image className="login-logo" src="/logo-vanessa.png" width={640} height={333} alt="Vanessa Vieira" priority />
      <span className="eyebrow">Ativação de acesso</span>
      <h2>Seu acesso <span className="texto-ouro">começa aqui.</span></h2>
      <p>Crie sua senha pessoal. Ela será usada nos próximos acessos à Área de Membros Vanessa Vieira.</p>
      <SetPasswordForm />
    </section>
  </main>
}
