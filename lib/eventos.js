// V1.17 — Vitrine dos eventos presenciais da Vanessa.
// Para trocar texto, data ou fotos, edite só este arquivo.
// Fotos e vídeos ficam em public/eventos/.
// Formulário WeSales "[Eventos Área] Interesse em Eventos" — o campo
// "evento" chega preenchido pela URL e a automação aplica a etiqueta.

export const FORM_EVENTOS = 'https://api.leadconnectorhq.com/widget/form/gdllzFp5z7HNpEWTXYpA'

export const eventos = [
  {
    slug: 'retiro-virada-prospera',
    nome: 'Retiro Virada Próspera',
    valorFormulario: 'Retiro Virada Próspera',
    logo: '/eventos/logo-retiro.png',
    capa: '/eventos/retiro-6121.jpg',
    formato: 'Retiro presencial · 3 dias',
    proxima: { texto: '17 a 19 de abril de 2027', local: 'Camboriú (SC)' },
    chamada: 'Três dias longe da rotina para olhar para dentro e voltar com direção.',
    texto: [
      'Você cuida do negócio, da casa, de todo mundo. E quase nunca de você.',
      'O Retiro Virada Próspera são três dias presenciais, com hospedagem e alimentação, no meio da natureza. Tempo para parar, respirar e decidir a próxima fase. Não é descanso. É virada.'
    ],
    pontos: [
      ['Hospedagem e alimentação', 'Você só se preocupa em estar presente.'],
      ['Método VIRAR', 'Vivido em grupo, com tempo para cada uma.'],
      ['Mulheres na mesma direção', 'Ninguém aqui caminha sozinha.']
    ],
    galeriaTitulo: 'Como foi a última edição',
    galeria: [
      '/eventos/retiro-5996.jpg', '/eventos/retiro-5979.jpg', '/eventos/retiro-5998.jpg',
      '/eventos/retiro-5925.jpg', '/eventos/retiro-5970.jpg', '/eventos/retiro-6024.jpg',
      '/eventos/retiro-5964.jpg', '/eventos/retiro-5937.jpg', '/eventos/retiro-5960.jpg',
      '/eventos/retiro-6093.jpg'
    ],
    video: { src: '/eventos/retiro-recordacoes.mp4', capa: '/eventos/retiro-recordacoes-capa.jpg', titulo: 'Recordações do Retiro' },
    formTitulo: 'Quero ir ao Retiro',
    formTexto: 'Deixe seus dados e a equipe fala com você pelo WhatsApp com todos os detalhes da próxima edição.'
  },
  {
    slug: 'rota-da-venda',
    nome: 'Rota da Venda',
    valorFormulario: 'Rota da Venda',
    logo: '/eventos/logo-rota.png',
    capa: null,
    retrato: '/eventos/vanessa-rota.png',
    formato: 'Imersão presencial · 2 dias',
    proxima: null,
    chamada: 'Venda não é dom. É comportamento e rota.',
    texto: [
      'Para a mulher que tem produto ou serviço e quer vender todos os dias, sem depender da sorte.',
      'Em dois dias você aprende a oferecer com segurança, falar do preço sem pedir desculpa e conduzir a conversa até o fechamento.'
    ],
    pontos: [
      ['Oferecer sem medo', 'Oferecer não é incomodar. É mostrar possibilidades.'],
      ['Falar do preço', 'Com segurança, sem baixar o valor no meio da conversa.'],
      ['Conduzir a venda', 'Do primeiro contato até o sim.']
    ],
    galeriaTitulo: 'Como foi a última edição',
    galeria: [],
    video: null,
    formTitulo: 'Quero saber da próxima edição',
    formTexto: 'Deixe seus dados. Assim que a data sair, a equipe fala com você primeiro.'
  },
  {
    slug: 'mulher-extraordinaria',
    nome: 'Mulher Extraordinária',
    valorFormulario: 'Mulher Extraordinária',
    logo: '/eventos/logo-mulher-extraordinaria.png',
    capa: null,
    retrato: '/eventos/vanessa-mulher-extraordinaria.png',
    formato: 'Imersão presencial · 2 dias',
    proxima: null,
    chamada: 'Dois dias para quebrar o que te segura e ocupar o seu lugar.',
    texto: [
      'Prosperidade, relacionamentos e mentalidade, olho no olho.',
      'Na imersão Mulher Extraordinária você enxerga as crenças que te mantêm no modo sobrevivência e sai com as 21 Leis da Mulher Extraordinária na mão, para viver o que aprendeu.'
    ],
    pontos: [
      ['As 21 Leis', 'O manual da participante para levar para a vida.'],
      ['Prosperidade', 'Uma relação nova com o dinheiro e com o seu valor.'],
      ['Quebra de crenças', 'Em grupo, com coragem e com carinho.']
    ],
    galeriaTitulo: 'Como foi a última edição',
    galeria: [],
    video: null,
    formTitulo: 'Quero saber da próxima edição',
    formTexto: 'Deixe seus dados. Assim que a data sair, a equipe fala com você primeiro.'
  }
]

export function getEvento(slug) {
  return eventos.find(e => e.slug === slug) || null
}

export function linkFormulario(evento, profile) {
  const p = new URLSearchParams({ evento: evento.valorFormulario })
  if (profile?.full_name) p.set('full_name', profile.full_name)
  if (profile?.email) p.set('email', profile.email)
  if (profile?.phone) p.set('phone', profile.phone)
  return `${FORM_EVENTOS}?${p.toString()}`
}
