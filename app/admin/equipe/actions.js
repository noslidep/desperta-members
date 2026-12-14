'use server'

// V1.40 — Equipe: cadastrar, promover e tirar administradoras pelo painel (14/12/2026).
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '../../../lib/supabase/admin'
import { isDemo } from '../../../lib/supabase/server'
import { assertAdmin } from '../../../lib/admin-auth'

function voltar(params = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v) q.set(k, String(v)) })
  redirect(`/admin/equipe${q.size ? `?${q}` : ''}`)
}

async function contarAdmins(admin) {
  const { count } = await admin.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin')
  return count || 0
}

// Promove uma conta que já existe (aluna) a administradora.
export async function promoverConta(formData) {
  if (isDemo()) return
  await assertAdmin()
  const id = String(formData.get('profile_id') || '')
  if (!id) voltar({ erro: 'Escolha uma pessoa da lista.' })
  const admin = createAdminClient()
  const { data: p, error } = await admin.from('profiles').select('id,full_name,email,role').eq('id', id).maybeSingle()
  if (error || !p) voltar({ erro: 'Conta não encontrada.' })
  if (p.role === 'admin') voltar({ erro: `${p.full_name || p.email} já é administradora.` })
  const { error: e2 } = await admin.from('profiles').update({ role: 'admin', updated_at: new Date().toISOString() }).eq('id', id)
  if (e2) voltar({ erro: e2.message })
  revalidatePath('/admin/equipe'); revalidatePath('/admin/alunas')
  voltar({ ok: `${p.full_name || p.email} agora é administradora. No próximo acesso ela já vê o painel.` })
}

// Cadastra pelo e-mail: se a conta existe, promove; se não existe, envia convite já como administradora.
export async function convidarAdmin(formData) {
  if (isDemo()) return
  await assertAdmin()
  const email = String(formData.get('email') || '').trim().toLowerCase()
  const nome = String(formData.get('full_name') || '').trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) voltar({ erro: 'Informe um e-mail válido.' })
  const admin = createAdminClient()
  const { data: existe } = await admin.from('profiles').select('id,full_name,role').eq('email', email).maybeSingle()
  if (existe) {
    if (existe.role === 'admin') voltar({ erro: 'Esse e-mail já é de uma administradora.' })
    const mudar = { role: 'admin', updated_at: new Date().toISOString() }
    if (nome && !existe.full_name) mudar.full_name = nome
    const { error } = await admin.from('profiles').update(mudar).eq('id', existe.id)
    if (error) voltar({ erro: error.message })
    revalidatePath('/admin/equipe'); revalidatePath('/admin/alunas')
    voltar({ ok: `A conta ${email} já existia e agora é administradora (mesmo login e senha).` })
  }
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '')
  const redirectTo = appUrl ? `${appUrl}/definir-senha` : undefined
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { full_name: nome }, redirectTo })
  if (error) voltar({ erro: error.message })
  if (data?.user) {
    const { error: pe } = await admin.from('profiles').upsert({ id: data.user.id, email, full_name: nome, role: 'admin' })
    if (pe) voltar({ erro: pe.message })
  }
  revalidatePath('/admin/equipe')
  voltar({ ok: `Convite enviado para ${email}. Ela cria a senha pelo link do e-mail e já entra como administradora.` })
}

export async function renomearAdmin(formData) {
  if (isDemo()) return
  await assertAdmin()
  const id = String(formData.get('profile_id') || '')
  const nome = String(formData.get('full_name') || '').trim().slice(0, 120)
  if (!id || !nome) voltar({ erro: 'Informe o nome.' })
  const admin = createAdminClient()
  const { error } = await admin.from('profiles').update({ full_name: nome, updated_at: new Date().toISOString() }).eq('id', id).eq('role', 'admin')
  if (error) voltar({ erro: error.message })
  await admin.auth.admin.updateUserById(id, { user_metadata: { full_name: nome } }).catch(() => {})
  revalidatePath('/admin/equipe')
  voltar({ ok: 'Nome atualizado.' })
}

// Tira o acesso ao painel: a conta volta a ser de aluna (não apaga nada).
export async function tirarAdmin(formData) {
  if (isDemo()) return
  const eu = await assertAdmin()
  const id = String(formData.get('profile_id') || '')
  if (!id) return
  if (id === eu.id) voltar({ erro: 'Você não pode tirar o seu próprio acesso. Peça a outra administradora.' })
  const admin = createAdminClient()
  if (await contarAdmins(admin) <= 1) voltar({ erro: 'A área precisa de pelo menos uma administradora.' })
  const { error } = await admin.from('profiles').update({ role: 'student', updated_at: new Date().toISOString() }).eq('id', id).eq('role', 'admin')
  if (error) voltar({ erro: error.message })
  revalidatePath('/admin/equipe'); revalidatePath('/admin/alunas')
  voltar({ ok: 'Acesso ao painel retirado. A conta agora aparece em Alunas, sem programas liberados até você liberar.' })
}
