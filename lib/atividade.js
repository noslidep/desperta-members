import { createAdminClient } from './supabase/admin'
import { getSessionUser } from './supabase/server'

// V1.36: marca a última atividade da aluna (no máximo 1 gravação a cada 10 min).
// Nunca derruba a página: se a coluna não existir ou o banco falhar, só segue.
export async function registrarVisita(userId) {
  if (!userId) return
  try {
    const limite = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    await createAdminClient().from('profiles')
      .update({ last_seen_at: new Date().toISOString() })
      .eq('id', userId).eq('role', 'student')
      .or(`last_seen_at.is.null,last_seen_at.lt.${limite}`)
  } catch {}
}

// V1.36: aula aberta conta como "vista" (antes só a conclusão ficava registrada).
export async function registrarAulaVista(lessonId, programId) {
  try {
    const { supabase, user } = await getSessionUser()
    if (!user || !lessonId || !programId) return
    await supabase.from('lesson_progress')
      .upsert({ user_id: user.id, lesson_id: lessonId, program_id: programId, last_viewed_at: new Date().toISOString() }, { onConflict: 'user_id,lesson_id' })
  } catch {}
}
