import { createAdminClient } from './supabase/admin'
import { isDemo } from './supabase/server'

// V1.36 — Relatórios por aluna (só o painel do admin usa; lê tudo com a chave de serviço).
const DIA = 24 * 60 * 60 * 1000

export function situacao(ultima) {
  if (!ultima) return { chave: 'nunca', rotulo: 'Nunca entrou', classe: 'access-none' }
  const dias = Math.floor((Date.now() - new Date(ultima).getTime()) / DIA)
  if (dias <= 7) return { chave: 'ativas', rotulo: 'Ativa', classe: 'access-active' }
  if (dias <= 30) return { chave: 'esfriando', rotulo: 'Esfriando', classe: 'access-paused' }
  return { chave: 'sumidas', rotulo: 'Sumida', classe: 'access-cancelled' }
}

function maisRecente(...datas) {
  const v = datas.filter(Boolean).map(d => new Date(d).getTime()).filter(n => !Number.isNaN(n))
  return v.length ? new Date(Math.max(...v)).toISOString() : null
}

function vigente(e) {
  return ['active', 'completed'].includes(e.status) && (!e.expires_at || new Date(e.expires_at).getTime() > Date.now())
}

async function todosUsuariosAuth(admin) {
  const lista = []
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error || !data?.users?.length) break
    lista.push(...data.users)
    if (data.users.length < 1000) break
  }
  return lista
}

export async function getRelatorioAlunas() {
  if (isDemo()) return { alunas: [], resumo: { total: 0, ativas: 0, esfriando: 0, sumidas: 0, nunca: 0, aulas30: 0 } }
  const admin = createAdminClient()
  const desde30 = new Date(Date.now() - 30 * DIA).toISOString()

  const [
    { data: perfis }, { data: matriculas }, { data: aulas }, { data: progresso },
    { data: programas }, { data: tarefas }, { data: financeiro }, usuarios
  ] = await Promise.all([
    admin.from('profiles').select('*').eq('role', 'student'),
    admin.from('enrollments').select('user_id,program_id,status,expires_at'),
    admin.from('lessons').select('id,title,program_id,status').eq('status', 'published'),
    admin.from('lesson_progress').select('user_id,lesson_id,program_id,completed,completed_at,last_viewed_at'),
    admin.from('programs').select('id,title,position').order('position'),
    admin.from('audio_task_checks').select('user_id,created_at').gte('created_at', desde30),
    admin.from('acesso_financeiro').select('user_id,pausado,atraso_dias'),
    todosUsuariosAuth(admin)
  ])

  const authPorId = new Map(usuarios.map(u => [u.id, u]))
  const programaPorId = new Map((programas || []).map(p => [p.id, p]))
  const aulaPorId = new Map((aulas || []).map(a => [a.id, a]))
  const totalAulas = new Map()
  for (const a of aulas || []) totalAulas.set(a.program_id, (totalAulas.get(a.program_id) || 0) + 1)
  const finPorId = new Map((financeiro || []).map(f => [f.user_id, f]))

  const agrupar = (lista) => {
    const m = new Map()
    for (const x of lista || []) { if (!m.has(x.user_id)) m.set(x.user_id, []); m.get(x.user_id).push(x) }
    return m
  }
  const matPorAluna = agrupar(matriculas), progPorAluna = agrupar(progresso), tarefasPorAluna = agrupar(tarefas)

  let aulas30 = 0
  const alunas = (perfis || []).map(p => {
    const auth = authPorId.get(p.id)
    const prog = (progPorAluna.get(p.id) || []).filter(x => aulaPorId.has(x.lesson_id))
    const concluidas = prog.filter(x => x.completed)
    const ultimaConcluida = concluidas.filter(x => x.completed_at).sort((a, b) => b.completed_at.localeCompare(a.completed_at))[0]
    const ultimaVista = prog.filter(x => x.last_viewed_at).sort((a, b) => b.last_viewed_at.localeCompare(a.last_viewed_at))[0]
    const concluidas30 = concluidas.filter(x => x.completed_at && x.completed_at >= desde30).length
    aulas30 += concluidas30

    // progresso por programa: só os programas com aulas e acesso vigente
    const programasAluna = (matPorAluna.get(p.id) || []).filter(vigente)
      .map(e => {
        const total = totalAulas.get(e.program_id) || 0
        if (!total) return null
        const feitas = concluidas.filter(x => x.program_id === e.program_id).length
        return { id: e.program_id, titulo: programaPorId.get(e.program_id)?.title || 'Programa', feitas, total, pct: Math.round(feitas / total * 100), posicao: programaPorId.get(e.program_id)?.position ?? 99 }
      })
      .filter(Boolean).sort((a, b) => a.posicao - b.posicao)
    const feitasTotal = programasAluna.reduce((n, x) => n + x.feitas, 0)
    const aulasTotal = programasAluna.reduce((n, x) => n + x.total, 0)

    const ultimaAtividade = maisRecente(p.last_seen_at, auth?.last_sign_in_at, ultimaVista?.last_viewed_at, ultimaConcluida?.completed_at)
    return {
      id: p.id, nome: p.full_name || '', email: p.email || auth?.email || '', telefone: p.phone || '',
      cadastro: p.created_at, ultimaAtividade, situacao: situacao(ultimaAtividade),
      feitasTotal, aulasTotal, pctGeral: aulasTotal ? Math.round(feitasTotal / aulasTotal * 100) : 0,
      concluidas30, tarefas30: (tarefasPorAluna.get(p.id) || []).length,
      ultimaAula: ultimaConcluida ? { titulo: aulaPorId.get(ultimaConcluida.lesson_id)?.title || 'Aula', quando: ultimaConcluida.completed_at } : null,
      programas: programasAluna, financeiro: finPorId.get(p.id) || null
    }
  }).sort((a, b) => (b.ultimaAtividade || '').localeCompare(a.ultimaAtividade || ''))

  const conta = (chave) => alunas.filter(a => a.situacao.chave === chave).length
  return {
    alunas,
    resumo: { total: alunas.length, ativas: conta('ativas'), esfriando: conta('esfriando'), sumidas: conta('sumidas'), nunca: conta('nunca'), aulas30 }
  }
}
