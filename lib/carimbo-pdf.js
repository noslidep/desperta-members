import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

// V1.34: carimba cada página do PDF com o nome e o e-mail da aluna.
// Não impede o compartilhamento, mas identifica quem baixou: quem vaza sabe que aparece.

// A fonte padrão (Helvetica/WinAnsi) só tem o alfabeto latino; o resto vira "?" para não quebrar.
function textoSeguro(font, texto) {
  return Array.from(String(texto || '')).map(ch => {
    try { font.encodeText(ch); return ch } catch { return '?' }
  }).join('')
}

export async function carimbarPdf(bytes, { nome, email }) {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const quem = [nome, email].filter(Boolean).join(' · ')
  const linha = textoSeguro(font, `Uso pessoal e intransferível de ${quem} · Área de Membros Vanessa Vieira`)

  for (const page of pdf.getPages()) {
    const { width } = page.getSize()
    const { x: x0, y: y0 } = page.getCropBox ? page.getCropBox() : { x: 0, y: 0 }
    let size = Math.max(6, Math.min(8, width / 95))
    while (size > 5 && font.widthOfTextAtSize(linha, size) > width - 24) size -= 0.5
    const largura = font.widthOfTextAtSize(linha, size)
    const altura = size + 6
    const x = x0 + (width - largura) / 2
    const y = y0 + 6
    // faixa escura translúcida: o texto fica legível tanto em página clara quanto em capa escura
    page.drawRectangle({ x: x - 8, y, width: largura + 16, height: altura, color: rgb(0.03, 0.11, 0.24), opacity: 0.55 })
    page.drawText(linha, { x, y: y + 4, size, font, color: rgb(1, 1, 1), opacity: 0.92 })
  }

  pdf.setSubject(textoSeguro(font, `Licenciado para ${quem}`))
  pdf.setKeywords([textoSeguro(font, email || ''), 'membros.eusouvanessavieira.com.br'])
  return pdf.save({ useObjectStreams: true })
}
