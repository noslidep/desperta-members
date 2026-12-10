// V1.27 — Programas que a aluna ainda não tem viram convite.
// Formulário WeSales "[Programas Área] Interesse em Programas - Área de Membros Vanessa":
// o campo oculto "Programa de interesse" (chave programa_de_interesse) chega preenchido
// pela URL, junto com nome, e-mail e WhatsApp da aluna.
export const FORM_PROGRAMAS = 'https://api.leadconnectorhq.com/widget/form/ZOiAm9BNMAvoChdMUp06'

export function linkConvite(program, profile) {
  const p = new URLSearchParams({ programa_de_interesse: program.title })
  if (profile?.full_name) p.set('full_name', profile.full_name)
  if (profile?.email) p.set('email', profile.email)
  if (profile?.phone) p.set('phone', profile.phone)
  return `${FORM_PROGRAMAS}?${p.toString()}`
}
