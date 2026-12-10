// V1.21 — WhatsApp do suporte às alunas.
// PREENCHER: só números, com 55 + DDD + número (ex.: '5547999999999').
// Enquanto estiver vazio, os botões de WhatsApp aparecem desativados com o aviso "em configuração".
export const SUPORTE_WHATSAPP = ''

export function linkWhatsApp(texto) {
  if (!SUPORTE_WHATSAPP) return null
  return `https://wa.me/${SUPORTE_WHATSAPP}?text=${encodeURIComponent(texto)}`
}
