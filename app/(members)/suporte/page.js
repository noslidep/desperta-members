import Link from 'next/link'
import AppIcon from '../../../components/AppIcon'
import { getCurrentProfile } from '../../../lib/data'
import { linkWhatsApp } from '../../../lib/contato'

// V1.21: os botões abrem o WhatsApp do suporte com a mensagem já escrita (nome e e-mail da aluna).
const perguntas = [
  ['Meu programa não aparece. O que faço?', <>Confira se você entrou com o mesmo e-mail usado na compra. Se for o mesmo e mesmo assim não aparecer, chame a equipe no WhatsApp: a gente libera para você.</>],
  ['Esqueci minha senha.', <>Na tela de entrada, toque em <Link href="/recuperar-senha">Esqueci minha senha</Link>. Chega um e-mail com o link para criar uma nova. Olhe também a caixa de spam.</>],
  ['O vídeo da aula não carrega.', <>Atualize a página e confira a internet. Os vídeos tocam pelo YouTube: em redes que bloqueiam o YouTube (algumas empresas), eles não abrem. Use o navegador atualizado (Chrome ou Safari).</>],
  ['Como marco uma aula como concluída?', <>Embaixo do vídeo tem o botão <strong>Marcar como concluída</strong>. O seu progresso aparece em Meus programas.</>],
  ['Como recebo meu certificado?', <>Conclua as aulas do programa. O certificado aparece sozinho em <Link href="/certificados">Certificados</Link>.</>],
  ['Posso assistir pelo celular?', <>Pode. É só abrir esta área no navegador do celular e entrar com o mesmo e-mail e senha.</>],
  ['Como participo dos eventos presenciais?', <>Em <Link href="/eventos">Eventos</Link>, escolha o evento e toque em <strong>Quero participar</strong>. A equipe chama você no WhatsApp com os detalhes.</>],
  ['Quero trocar o e-mail da minha conta.', <>Por segurança, essa troca é feita pela equipe. Chame no WhatsApp informando o e-mail atual e o novo.</>]
]

function BotaoWhats({ texto, rotulo, primario }) {
  const href = linkWhatsApp(texto)
  const classe = `btn ${primario ? 'btn-primary' : 'btn-secondary'}`
  if (!href) return <span className={`${classe} is-disabled`} aria-disabled="true">{rotulo}</span>
  return <a className={classe} href={href} target="_blank" rel="noopener noreferrer"><AppIcon name="chat" size={18} />{rotulo}</a>
}

export default async function Support() {
  const profile = await getCurrentProfile()
  const quem = [profile?.full_name, profile?.email && `(${profile.email})`].filter(Boolean).join(' ')
  const ola = quem ? `Olá! Sou ${quem}, aluna da Área de Membros.` : 'Olá! Sou aluna da Área de Membros.'
  const semNumero = !linkWhatsApp('')

  return <div className="page">
    <div className="section-head"><div><span className="eyebrow">Estamos com você</span><h3 style={{ fontSize: 30 }}>Suporte</h3><p>Travou em alguma coisa? Fala com a gente. Ninguém aqui caminha sozinha.</p></div></div>

    <div className="grid grid-3 vv-suporte-canais">
      <div className="card card-pad"><span className="badge">Mais rápido</span><h3>WhatsApp da equipe</h3><p className="muted">Acesso, pagamento ou não achou um conteúdo? Fale direto com a gente.</p>
        <BotaoWhats primario rotulo="Abrir conversa" texto={`${ola} Preciso de ajuda com: `} /></div>
      <div className="card card-pad"><h3>Dúvida sobre uma aula</h3><p className="muted">Diga o programa e a aula, e o que ficou em aberto para você.</p>
        <BotaoWhats rotulo="Enviar dúvida" texto={`${ola} Tenho uma dúvida sobre uma aula.\nPrograma: \nAula: \nMinha dúvida: `} /></div>
      <div className="card card-pad"><h3>Problema técnico</h3><p className="muted">Conte o que aconteceu e se você está no celular ou no computador.</p>
        <BotaoWhats rotulo="Contar o problema" texto={`${ola} Estou com um problema técnico.\nO que aconteceu: \nEstou usando (celular ou computador): `} /></div>
    </div>
    {semNumero && <p className="vv-suporte-aviso">O WhatsApp do suporte está sendo configurado. Enquanto isso, as respostas abaixo resolvem as dúvidas mais comuns.</p>}

    <section className="section">
      <h3 className="vv-faq-titulo">Perguntas frequentes</h3>
      <div className="vv-faq">
        {perguntas.map(([p, r]) => <details key={p}><summary>{p}<AppIcon name="chevronRight" size={18} className="vv-faq-seta" /></summary><div className="vv-faq-resposta">{r}</div></details>)}
      </div>
    </section>
  </div>
}
