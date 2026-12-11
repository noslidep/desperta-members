'use server'

import { revalidatePath } from 'next/cache'
import { createAdminClient } from '../../../../lib/supabase/admin'
import { isDemo } from '../../../../lib/supabase/server'
import { assertAdmin } from '../../../../lib/admin-auth'
import { lerArquivoGestor, acessosDaAluna, fimDoDiaSP, fone10, PAUSA_ACIMA_DE_DIAS, PLANOS } from '../../../../lib/gestor-planos'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Lê tudo o que a análise precisa de uma vez (poucas alunas: cabe na memória).
async function carregarBase(admin) {
  const [{ data: programas, error: e1 }, { data: perfis, error: e2 }, { data: fin, error: e3 }] = await Promise.all([
    admin.from('programs').select('id,slug,title,status,position').order('position'),
    admin.from('profiles').select('id,full_name,email,phone,role'),
    admin.from('acesso_financeiro').select('user_id,pausado,atraso_dias'),
  ])
  const erro = e1 || e2 || e3
  if (erro) throw new Error(erro.message)
  return { programas: programas || [], perfis: perfis || [], fin: new Map((fin || []).map(f => [f.user_id, f])) }
}

function analisar(alunas, base) {
  const porEmail = new Map(base.perfis.filter(p => p.email).map(p => [p.email.toLowerCase(), p]))
  const porFone = new Map()
  for (const p of base.perfis) { const f = fone10(p.phone); if (f.length === 10) porFone.set(f, p) }
  const vistos = new Set()
  return alunas.map(a => {
    const avisos = []
    let perfil = porEmail.get(a.email) || null, achadaPor = perfil ? 'e-mail' : null
    if (!perfil && fone10(a.telefone).length === 10 && porFone.get(fone10(a.telefone))) {
      perfil = porFone.get(fone10(a.telefone)); achadaPor = 'WhatsApp'
      avisos.push(`Achada pelo WhatsApp. O e-mail de login continua ${perfil.email}.`)
    }
    let situacao = perfil ? 'existente' : 'nova'
    if (!EMAIL_OK.test(a.email)) { situacao = 'invalida'; avisos.push('E-mail inválido. Corrija no Gestor.') }
    if (perfil && perfil.role !== 'student') { situacao = 'invalida'; avisos.push('Este e-mail é de uma conta da equipe, não de aluna.') }
    const chave = perfil?.id || a.email
    if (vistos.has(chave)) { situacao = 'invalida'; avisos.push('Repetida no arquivo.') }
    vistos.add(chave)
    const acessos = acessosDaAluna(a, base.programas)
    if (!acessos.length && situacao !== 'invalida') { situacao = 'invalida'; avisos.push('Nenhum programa para liberar.') }
    const melhor = (a.acessos || []).map(x => x.plano).sort((x, y) => PLANOS[y].nivel - PLANOS[x].nivel)[0]
    const pausar = a.atrasoDias > PAUSA_ACIMA_DE_DIAS
    const antes = perfil ? base.fin.get(perfil.id) : null
    return {
      ref: a.ref, nome: a.nome, email: a.email, telefone: a.telefone, situacao, achadaPor, avisos,
      perfilId: perfil?.id || null, perfilNome: perfil?.full_name || null,
      plano: melhor ? PLANOS[melhor].nome : '—',
      programas: acessos.map(x => ({ id: x.programa.id, titulo: x.programa.title, ate: x.ate })),
      atrasoDias: a.atrasoDias,
      financeiro: pausar ? 'pausa' : a.atrasoDias > 0 ? 'aviso' : 'ok',
      jaPausada: !!antes?.pausado,
    }
  })
}

export async function analisarImportacao(texto) {
  if (isDemo()) return { erro: 'Modo demonstração: a importação só funciona no site publicado.' }
  try {
    await assertAdmin()
    const lido = lerArquivoGestor(String(texto || ''))
    if (lido.erro) return { erro: lido.erro }
    const base = await carregarBase(createAdminClient())
    return { linhas: analisar(lido.alunas, base), geradoEm: lido.geradoEm }
  } catch (e) { return { erro: e.message || 'Não consegui analisar o arquivo.' } }
}

export async function aplicarImportacao(texto, refs, enviarConvite) {
  if (isDemo()) return { erro: 'Modo demonstração: a importação só funciona no site publicado.' }
  try {
    await assertAdmin()
    const lido = lerArquivoGestor(String(texto || ''))
    if (lido.erro) return { erro: lido.erro }
    const admin = createAdminClient()
    const base = await carregarBase(admin)
    const escolhidas = new Set(Array.isArray(refs) ? refs.map(String) : [])
    const linhas = analisar(lido.alunas, base).filter(l => escolhidas.has(l.ref) && l.situacao !== 'invalida')
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '')
    const redirectTo = appUrl ? `${appUrl}/definir-senha` : undefined
    const resultado = []

    for (const l of linhas) {
      const r = { ref: l.ref, nome: l.nome, email: l.email, telefone: l.telefone, ok: true, conta: l.situacao, convite: null, erro: null, programas: 0, pausa: l.financeiro === 'pausa' }
      try {
        let userId = l.perfilId
        if (!userId) {
          // Cria a conta sem senha. A aluna define a senha pelo link do e-mail.
          const { data, error } = await admin.auth.admin.createUser({ email: l.email, email_confirm: true, user_metadata: { full_name: l.nome } })
          if (error) throw new Error(error.message)
          userId = data.user.id
          const { error: pe } = await admin.from('profiles').upsert({ id: userId, email: l.email, full_name: l.nome, phone: l.telefone || null, role: 'student' })
          if (pe) throw new Error(pe.message)
          if (enviarConvite) {
            const { error: ce } = await admin.auth.resetPasswordForEmail(l.email, { redirectTo })
            r.convite = ce ? `Não enviado (${ce.message}). Use "Enviar link" na página da aluna.` : 'enviado'
          } else r.convite = 'não enviado (escolha sua)'
        } else {
          // Completa nome e telefone só se estiverem vazios na área.
          const muda = {}
          const atual = base.perfis.find(p => p.id === userId)
          if (!atual?.full_name && l.nome) muda.full_name = l.nome
          if (!atual?.phone && l.telefone) muda.phone = l.telefone
          if (Object.keys(muda).length) await admin.from('profiles').update({ ...muda, updated_at: new Date().toISOString() }).eq('id', userId)
        }

        // Matrículas: cria as que faltam; nas que já existem, só estende a validade (nunca encurta,
        // nunca mexe em acesso vitalício nem no status que você definiu à mão).
        const { data: atuais, error: ee } = await admin.from('enrollments').select('program_id,status,expires_at,source').eq('user_id', userId)
        if (ee) throw new Error(ee.message)
        const porPrograma = new Map((atuais || []).map(e => [e.program_id, e]))
        for (const p of l.programas) {
          const ate = fimDoDiaSP(p.ate)
          const e = porPrograma.get(p.id)
          if (!e) {
            const { error } = await admin.from('enrollments').insert({ user_id: userId, program_id: p.id, status: 'active', expires_at: ate, source: 'gestor' })
            if (error) throw new Error(error.message)
            r.programas++
          } else if (e.expires_at && new Date(e.expires_at).getTime() < new Date(ate).getTime()) {
            const { error } = await admin.from('enrollments').update({ expires_at: ate }).eq('user_id', userId).eq('program_id', p.id)
            if (error) throw new Error(error.message)
            r.programas++
          }
        }

        // Situação financeira: o Gestor manda. Pausa acima de 30 dias; abaixo disso, só registra o atraso.
        const pausar = l.financeiro === 'pausa'
        const antes = base.fin.get(userId)
        const { error: fe } = await admin.from('acesso_financeiro').upsert({
          user_id: userId, pausado: pausar, atraso_dias: l.atrasoDias, origem: 'gestor', gestor_ref: l.ref,
          pausado_desde: pausar ? (antes?.pausado ? undefined : new Date().toISOString()) : null,
          atualizado_em: new Date().toISOString(),
        }, { onConflict: 'user_id' })
        if (fe) throw new Error(fe.message)
      } catch (e) { r.ok = false; r.erro = e.message }
      resultado.push(r)
    }
    revalidatePath('/admin/alunas')
    return { resultado }
  } catch (e) { return { erro: e.message || 'Não consegui importar.' } }
}

// Pausar / retomar à mão (exceções). A próxima importação do Gestor recalcula.
export async function definirPausaManual(formData) {
  if (isDemo()) return
  await assertAdmin()
  const userId = String(formData.get('student_id') || '')
  const pausar = String(formData.get('pausar') || '') === '1'
  if (!userId) return
  const admin = createAdminClient()
  await admin.from('acesso_financeiro').upsert({ user_id: userId, pausado: pausar, origem: 'manual', pausado_desde: pausar ? new Date().toISOString() : null, atualizado_em: new Date().toISOString() }, { onConflict: 'user_id' })
  revalidatePath(`/admin/alunas/${userId}`); revalidatePath('/admin/alunas')
}
