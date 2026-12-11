'use server'

import { revalidatePath } from 'next/cache'
import { createClient, isDemo } from '../../../lib/supabase/server'

// V1.29 — A aluna marca/desmarca uma das 3 tarefas do áudio do dia.
export async function marcarTarefa(audioId, indice, feita) {
  if (isDemo()) return { ok: true }
  const i = Number(indice)
  if (!audioId || !Number.isInteger(i) || i < 0 || i > 9) return { ok: false }
  const s = await createClient()
  const { data: { user } } = await s.auth.getUser()
  if (!user) return { ok: false }
  const { error } = feita
    ? await s.from('audio_task_checks').upsert({ user_id: user.id, audio_id: audioId, task_index: i }, { onConflict: 'user_id,audio_id,task_index', ignoreDuplicates: true })
    : await s.from('audio_task_checks').delete().eq('user_id', user.id).eq('audio_id', audioId).eq('task_index', i)
  if (error) return { ok: false }
  revalidatePath('/dashboard'); revalidatePath('/audios')
  return { ok: true }
}
