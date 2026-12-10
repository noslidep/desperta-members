'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '../../../lib/supabase/admin'
import { isDemo } from '../../../lib/supabase/server'
import { assertAdmin } from '../../../lib/admin-auth'
import { parseStorageUri } from '../../../lib/storage'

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
    status: text(fd, 'status') === 'draft' ? 'draft' : 'published'
  }
  const { error } = await createAdminClient().from('audios').insert(row)
  if (error) voltar({ erro: error.message })
  atualizar(); voltar({ ok: 'publicado' })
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
