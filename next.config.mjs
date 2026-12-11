/** @type {import('next').NextConfig} */

// V1.28 — Cabeçalhos de segurança em todas as páginas:
// ninguém pode abrir a área "dentro" de outro site (golpe de clique), o navegador não
// adivinha tipo de arquivo, links externos não levam o endereço completo da página,
// câmera/microfone/localização ficam desligados e o Google não indexa nada.
const seguranca = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' }
]

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ]
  },
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: seguranca }]
  }
}
export default nextConfig
