import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import './tema-vanessa.css'

// Texto corrido. (Articulat CF, do brand book, só com kit web do Adobe Fonts.)
const inter = Inter({ subsets: ['latin'], variable: '--font-texto', display: 'swap' })
// Reserva da Passenger Display: usada enquanto a Passenger não tiver licença web.
const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'], weight: ['400', '600'], variable: '--font-titulo-reserva', display: 'swap' })

export const metadata = {
  title: 'Área de Membros Vanessa Vieira',
  description: 'Área de Membros Vanessa Vieira: programas, encontros e materiais da sua jornada.',
  icons: { icon: '/icone-vanessa.png' },
  robots: { index: false, follow: false }
}

export default function RootLayout({ children }) {
  return <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${playfair.variable}`}><body>{children}</body></html>
}
