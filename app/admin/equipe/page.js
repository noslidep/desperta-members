import { promoverConta, convidarAdmin, renomearAdmin, tirarAdmin } from './actions'
import { createAdminClient } from '../../../lib/supabase/admin'
import { getSessionUser, isDemo } from '../../../lib/supabase/server'

export const metadata = { title: 'Equipe' }

async function carregar() {
  if (isDemo()) return { admins: [{ id: 'demo-user', full_name: 'Edilson Pereira', email: 'demo@desperta.com.br', created_at: new Date().toISOString() }], alunas: [{ id: '2', full_name: 'Ana Souza', email: 'ana@exemplo.com' }], euId: 'demo-user' }
  const { user } = await getSessionUser()
  const admin = createAdminClient()
  const { data } = await admin.from('profiles').select('id,full_name,email,role,created_at').order('full_name')
  const todos = data || []
  return { admins: todos.filter(p => p.role === 'admin'), alunas: todos.filter(p => p.role !== 'admin'), euId: user?.id }
}

export default async function Equipe({ searchParams }) {
  const q = await searchParams
  const { admins, alunas, euId } = await carregar()
  return <div className="page">
    <div className="section-head"><div><span className="eyebrow">Equipe</span><h3 style={{ fontSize: 30 }}>Administradoras</h3><p>Quem pode entrar no painel para cadastrar alunas, liberar acessos, publicar aulas e áudios. Administradoras veem todos os programas.</p></div></div>
    {q?.ok && <div className="alert alert-success">{q.ok}</div>}
    {q?.erro && <div className="alert alert-error">{q.erro}</div>}

    <div className="grid grid-2 admin-access-top">
      <form action={promoverConta} className="card form-card">
        <h3 style={{ color: '#071b3e' }}>Tornar uma aluna administradora</h3>
        <div className="field"><label>Conta existente</label>
          <select name="profile_id" required defaultValue=""><option value="" disabled>Selecione...</option>{alunas.map(a => <option key={a.id} value={a.id}>{a.full_name || 'Sem nome'} · {a.email}</option>)}</select></div>
        <button className="btn btn-primary">Tornar administradora</button>
        <p className="footer-note">Ela continua com o mesmo login e senha. Sai da lista de Alunas e dos Relatórios.</p>
      </form>
      <form action={convidarAdmin} className="card form-card">
        <h3 style={{ color: '#071b3e' }}>Cadastrar pelo e-mail</h3>
        <div className="field"><label>Nome</label><input name="full_name" placeholder="Nome completo" /></div>
        <div className="field"><label>E-mail</label><input name="email" type="email" placeholder="pessoa@email.com" required /></div>
        <button className="btn btn-primary">Cadastrar administradora</button>
        <p className="footer-note">Se o e-mail ainda não tem conta, ela recebe um convite para criar a senha.</p>
      </form>
    </div>

    <section className="section">
      <div className="section-head"><div><h3>Equipe atual</h3><p>{admins.length} administradora(s).</p></div></div>
      <div className="card table-wrap">
        <table className="table"><thead><tr><th>Nome</th><th>E-mail</th><th>Desde</th><th></th></tr></thead><tbody>
          {admins.map(a => <tr key={a.id}>
            <td><form action={renomearAdmin} style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="hidden" name="profile_id" value={a.id} /><input name="full_name" defaultValue={a.full_name || ''} placeholder="Nome" aria-label="Nome" style={{ minWidth: 180 }} /><button className="btn btn-secondary btn-small">Salvar</button></form></td>
            <td>{a.email}{a.id === euId && <div className="table-sub">Você</div>}</td>
            <td>{a.created_at ? new Date(a.created_at).toLocaleDateString('pt-BR') : '—'}</td>
            <td>{a.id !== euId && admins.length > 1 && <form action={tirarAdmin}><input type="hidden" name="profile_id" value={a.id} /><button className="btn btn-secondary btn-small">Tirar do painel</button></form>}</td>
          </tr>)}
        </tbody></table>
      </div>
    </section>
  </div>
}
