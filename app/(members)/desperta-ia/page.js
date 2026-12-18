import DespertaIA from '../../../components/DespertaIA'
import AcessoPausado from '../../../components/AcessoPausado'
import { getCurrentProfile, getAcessoPausado } from '../../../lib/data'

export const metadata = { title: 'Desperta IA' }

// V1.41 — Desperta IA: assistentes que preparam o pedido da aluna para a IA que ela usa.
export default async function Page() {
  const [profile, pausada] = await Promise.all([getCurrentProfile(), getAcessoPausado()])
  if (pausada) return <div className="page"><AcessoPausado /></div>
  const nome = (profile?.full_name || '').trim().split(/\s+/)[0] || ''
  return <DespertaIA nome={nome} />
}
