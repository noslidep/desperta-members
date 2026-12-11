'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '../../../lib/supabase/admin'
import { isDemo } from '../../../lib/supabase/server'
import { assertAdmin } from '../../../lib/admin-auth'
import { parseStorageUri } from '../../../lib/storage'
import { analisarAudio } from '../../../lib/gemini'

function text(fd, k) { return String(fd.get(k) || '').trim() }
function voltar(params) { const q = new URLSearchParams(params); redirect(`/admin/audios?${q}`) }
function atualizar() { revalidatePath('/admin/audios'); revalidatePath('/audios'); revalidatePath('/dashboard') }

export async function createAudio(fd) {
  if (isDemo()) voltar({ ok: 'demo' })
  await assertAdmin()
  const title = text(fd, 'title'), file_url = text(fd, 'file_url')
  if (!title) voltar({ erro: 'Informe o título do áudio.' })
  if (!file_url) voltar({ erro: 'Envie o arquivo de áudio antes de publicar.' })
  const dur = Number.parseInt(text(fd, 'duration_seconds'), 10)
  const row = {
    title, file_url,
    description: text(fd, 'description') || null,
    published_on: text(fd, 'published_on') || undefined,
    duration_seconds: Number.isFinite(dur) && dur > 0 ? dur : null,
    status: text(fd, 'status') === 'draft' ? 'draft' : 'published',
    tasks: [0, 1, 2].map(i => text(fd, `task_${i}`)).filter(Boolean),
    transcript: text(fd, 'transcript') || null
  }
  const { error } = await createAdminClient().from('audios').insert(row)
  if (error) voltar({ erro: error.message })
  atualizar(); voltar({ ok: 'publicado' })
}

export async function updateAudio(fd) {
  if (isDemo()) voltar({ ok: 'demo' })
  await assertAdmin()
  const id = text(fd, 'id'), title = text(fd, 'title'), file_url = text(fd, 'file_url')
  if (!id) voltar({ erro: 'Áudio não encontrado.' })
  if (!title) voltar({ erro: 'Informe o título do áudio.', editar: id })
  if (!file_url) voltar({ erro: 'O áudio está sem arquivo.', editar: id })
  const db = createAdminClient()
  const { data: antes } = await db.from('audios').select('file_url').eq('id', id).maybeSingle()
  const dur = Number.parseInt(text(fd, 'duration_seconds'), 10)
  const row = {
    title, file_url,
    description: text(fd, 'description') || null,
    published_on: text(fd, 'published_on') || undefined,
    duration_seconds: Number.isFinite(dur) && dur > 0 ? dur : null,
    status: text(fd, 'status') === 'draft' ? 'draft' : 'published',
    tasks: [0, 1, 2].map(i => text(fd, `task_${i}`)).filter(Boolean),
    transcript: text(fd, 'transcript') || null
  }
  const { error } = await db.from('audios').update(row).eq('id', id)
  if (error) voltar({ erro: error.message, editar: id })
  // Trocou o arquivo: apaga o antigo da pasta.
  if (antes?.file_url && antes.file_url !== file_url) { const ref = parseStorageUri(antes.file_url); if (ref) await db.storage.from(ref.bucket).remove([ref.path]) }
  atualizar(); voltar({ ok: 'salvo' })
}

export async function setAudioStatus(fd) {
  if (isDemo()) voltar({ ok: 'demo' })
  await assertAdmin()
  const status = text(fd, 'status') === 'draft' ? 'draft' : 'published'
  const { error } = await createAdminClient().from('audios').update({ status }).eq('id', text(fd, 'id'))
  if (error) voltar({ erro: error.message })
  atualizar(); voltar({ ok: status === 'draft' ? 'oculto' : 'publicado' })
}

export async function deleteAudio(fd) {
  if (isDemo()) voltar({ ok: 'demo' })
  await assertAdmin()
  const db = createAdminClient()
  const { data } = await db.from('audios').select('file_url').eq('id', text(fd, 'id')).maybeSingle()
  const { error } = await db.from('audios').delete().eq('id', text(fd, 'id'))
  if (error) voltar({ erro: error.message })
  const ref = parseStorageUri(data?.file_url)
  if (ref) await db.storage.from(ref.bucket).remove([ref.path])
  atualizar(); voltar({ ok: 'apagado' })
}

// V1.29 — Gemini ouve o áudio já enviado e sugere título, resumo, 3 tarefas e transcrição.
// Devolve { ok, dados } ou { ok:false, erro } para o formulário preencher os campos.
const EXEMPLO = {
  titulo: 'Você não pode construir uma nova vida com a mesma postura',
  descricao: 'Estar ocupada não é o mesmo que estar em movimento. Hoje você escolhe uma atitude que não vai mais repetir.',
  tarefas: [
    'Anote três coisas que ocuparam o seu dia ontem e marque quais aproximaram você da mulher que quer ser.',
    'Escolha uma atitude, conversa ou decisão que você vem adiando e defina quando vai fazer.',
    'Escreva em uma frase a postura que você decide deixar para trás a partir de hoje.'
  ],
  transcricao: 'Você não pode construir uma nova vida com a mesma postura. Bom dia, mulher extraordinária! (exemplo do modo demonstração)'
}

export async function gerarComIA(fileUrl) {
  try {
    if (isDemo()) { await new Promise(r => setTimeout(r, 1200)); return { ok: true, dados: EXEMPLO } }
    await assertAdmin()
    const ref = parseStorageUri(fileUrl)
    if (!ref) return { ok: false, erro: 'Envie o áudio antes de pedir para a IA.' }
    const { data, error } = await createAdminClient().storage.from(ref.bucket).download(ref.path)
    if (error || !data) return { ok: false, erro: 'Não consegui ler o áudio enviado. Tente enviar de novo.' }
    if (data.size > 18 * 1024 * 1024) return { ok: false, erro: 'Áudio grande demais para a IA (máx. 18 MB). Preencha à mão.' }
    const dados = await analisarAudio(await data.arrayBuffer(), data.type || 'audio/mpeg')
    return { ok: true, dados }
  } catch (e) {
    return { ok: false, erro: e?.message || 'A IA não respondeu. Preencha à mão ou tente de novo.' }
  }
}
