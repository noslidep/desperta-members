// V1.21 — WhatsApp do suporte às alunas. V1.22: número (47) 98816-9582, o mesmo do site institucional.
// PREENCHER: só números, com 55 + DDD + número (ex.: '5547999999999').
// Enquanto estiver vazio, os botões de WhatsApp aparecem desativados com o aviso "em configuração".
export const SUPORTE_WHATSAPP = '5547988169582'

export function linkWhatsApp(texto) {
  if (!SUPORTE_WHATSAPP) return null
  return `https://wa.me/${SUPORTE_WHATSAPP}?text=${encodeURIComponent(texto)}`
}

// V1.32 — Mensagem de boas-vindas para mandar à aluna pelo WhatsApp (painel → copiar).
export const AREA_ENDERECO = 'membros.eusouvanessavieira.com.br'

export function mensagemBoasVindas({ nome, email }) {
  const primeiro = String(nome || '').trim().split(/\s+/)[0] || ''
  return `Oi${primeiro ? `, ${primeiro}` : ''}! Seu acesso à Área de Membros da Vanessa já está liberado. 💛

1. Entre em https://${AREA_ENDERECO}
2. Toque em "Primeiro acesso ou esqueci a senha"
3. Digite o e-mail ${email}
4. Abra o e-mail que chegar e crie a sua senha

Se não encontrar o e-mail, olhe no spam ou nas promoções. Qualquer dúvida, é só me chamar aqui.`
}

// Telefone brasileiro em formato wa.me (55 + DDD + número). Devolve '' se não der para montar.
export function foneWhatsApp(telefone) {
  let d = String(telefone || '').replace(/\D/g, '')
  if (d.length === 10 || d.length === 11) d = '55' + d
  return d.length >= 12 && d.length <= 13 ? d : ''
}
