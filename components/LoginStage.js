import Image from 'next/image'

// Lado esquerdo das telas de acesso: Vanessa no palco, águia ao fundo e frase dela.
// O texto fica ao lado da foto, nunca sobre o rosto.
export default function LoginStage({ frase = 'Venda não é dom. É comportamento e rota.' }) {
  return <section className="login-art login-stage" aria-hidden="true">
    <div className="login-stage-eagle" />
    <Image className="login-person" src="/vanessa-login.png" width={641} height={1400} alt="" priority />
    <div className="login-stage-floor" />
    <div className="login-stage-quote">
      <p className="texto-ouro">{frase}</p>
      <small>Vanessa Vieira</small>
    </div>
  </section>
}
