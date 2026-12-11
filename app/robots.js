// V1.28 — Área de membros não deve aparecer no Google: quem procura a Vanessa
// cai no site institucional; aqui só entra quem já é aluna.
export default function robots() {
  return { rules: [{ userAgent: '*', disallow: '/' }] }
}
