import { createClient,isDemo,getSessionUser } from './supabase/server'
import { cache } from 'react'
import { demoProfile,demoPrograms,demoModules,demoEvents,demoMaterials,demoCertificates,demoAnnouncements,demoAudios } from './demo'
import {createAdminClient} from './supabase/admin'
import {parseStorageUri,publicStorageUrl} from './storage'

function enrollmentIsCurrent(row){
 if(!row || !['active','completed'].includes(row.status)) return false
 if(!row.expires_at) return true
 return new Date(row.expires_at).getTime() > Date.now()
}

function withResolvedCover(supabase,program){return program?{...program,cover_url:publicStorageUrl(supabase,program.cover_url),logo_url:publicStorageUrl(supabase,program.logo_url)}:program}

// V1.20: perfil lido uma vez por página e reaproveitado (papel da usuária + dados do perfil).
const getProfileRow=cache(async(userId)=>{const{supabase}=await getSessionUser();const{data}=await supabase.from('profiles').select('*').eq('id',userId).maybeSingle();return data})
// V1.31: pausa por pendência financeira (vinda do Gestor). Login continua; aulas e áudios não.
const getPausaRow=cache(async(userId)=>{const{supabase}=await getSessionUser();const{data}=await supabase.from('acesso_financeiro').select('pausado,atraso_dias').eq('user_id',userId).maybeSingle();return data})
export async function getAcessoPausado(){
 if(isDemo())return false
 const{user}=await getSessionUser();if(!user)return false
 const role=await getUserRole(null,user.id);if(role==='admin')return false
 return !!(await getPausaRow(user.id))?.pausado
}
async function getUserRole(_supabase,userId){
 const data=await getProfileRow(userId)
 return data?.role||'student'
}

export async function getCurrentProfile(){
 if(isDemo()) return demoProfile
 const {supabase,user}=await getSessionUser(); if(!user)return null
 const data=await getProfileRow(user.id); return data||{id:user.id,email:user.email,full_name:user.user_metadata?.full_name||user.email}
}

export async function getMyPrograms(){
 if(isDemo()) return demoPrograms
 const {supabase,user}=await getSessionUser(); if(!user)return[]
 const role=await getUserRole(supabase,user.id); const isAdmin=role==='admin'
 let programsQuery=supabase.from('programs').select('*').order('position')
 if(!isAdmin) programsQuery=programsQuery.in('status',['published','coming_soon'])
 const [{data:programs},{data:enrollments}]=await Promise.all([
  programsQuery,
  supabase.from('enrollments').select('program_id,status,expires_at').eq('user_id',user.id)
 ])
 const byProgram=new Map((enrollments||[]).map(e=>[e.program_id,e]))
 const pausada=!isAdmin && !!(await getPausaRow(user.id))?.pausado
 const rows=(programs||[]).map(p=>{
  const enrollment=byProgram.get(p.id)
  const current=enrollmentIsCurrent(enrollment)
  const canAccess=isAdmin || (current && p.status==='published' && !pausada)
  let access_state=isAdmin?'active':'locked'
  if(!isAdmin){
   if(p.status==='coming_soon') access_state='coming_soon'
   else if(canAccess) access_state='active'
   else if(pausada && current) access_state='paused'
   else if(enrollment?.status==='paused') access_state='paused'
   else if(enrollment?.status==='cancelled') access_state='cancelled'
   else if(enrollment && ['active','completed'].includes(enrollment.status) && enrollment.expires_at && new Date(enrollment.expires_at).getTime()<=Date.now()) access_state='expired'
  }
  return {p,enrollment,canAccess,access_state}
 })
 // V1.20: em vez de 3 consultas por programa, uma em fila da outra, busca tudo de uma vez e conta aqui.
 const ids=rows.filter(r=>r.canAccess).map(r=>r.p.id)
 const [{data:lessonRows},{data:doneRows}]=ids.length?await Promise.all([
  supabase.from('lessons').select('program_id,status').in('program_id',ids).in('status',['published','coming_soon']),
  supabase.from('lesson_progress').select('program_id').eq('user_id',user.id).in('program_id',ids).eq('completed',true)
 ]):[{data:[]},{data:[]}]
 const tally=(list,fn)=>{const m=new Map();for(const x of (list||[])){if(fn(x))m.set(x.program_id,(m.get(x.program_id)||0)+1)}return m}
 const totalBy=tally(lessonRows,x=>x.status==='published'),plannedBy=tally(lessonRows,()=>true),doneBy=tally(doneRows,()=>true)
 const results=[]
 for(const {p,enrollment,canAccess,access_state} of rows){
  if(!canAccess){
   results.push({...withResolvedCover(supabase,p),enrolled:false,access_state,access_expires_at:enrollment?.expires_at||null,total_lessons:0,completed_lessons:0,progress:0})
   continue
  }
  const total=totalBy.get(p.id)||0,planned=plannedBy.get(p.id)||0,done=doneBy.get(p.id)||0
  // V1.33: programa publicado sem nenhuma aula (ex.: Bônus, só ebooks) não vira cartão; os arquivos aparecem em Materiais.
  if(!planned && p.status==='published')continue
  results.push({...withResolvedCover(supabase,p),enrolled:true,access_state:'active',admin_access:isAdmin,access_expires_at:isAdmin?null:enrollment?.expires_at||null,total_lessons:total,available_lessons:total,planned_lessons:planned||total,completed_lessons:done,progress:total?Math.round((done/total)*100):0})
 }
 return results
}

export async function getProgramBySlug(slug){
 if(isDemo()){const program=demoPrograms.find(p=>p.slug===slug);return program?.enrolled&&program.status==='published'?{program,modules:demoModules}:null}
 const {supabase,user}=await getSessionUser(); if(!user)return null
 const role=await getUserRole(supabase,user.id); const isAdmin=role==='admin'
 let programQuery=supabase.from('programs').select('*').eq('slug',slug)
 if(!isAdmin) programQuery=programQuery.eq('status','published')
 const {data:program}=await programQuery.maybeSingle(); if(!program)return null
 let enrollment=null
 if(!isAdmin){
  const {data}=await supabase.from('enrollments').select('id,status,expires_at').eq('user_id',user.id).eq('program_id',program.id).in('status',['active','completed']).maybeSingle()
  enrollment=data
  if(!enrollmentIsCurrent(enrollment))return null
  if((await getPausaRow(user.id))?.pausado)return null
 }
 const [{data:modules},{data:progress}]=await Promise.all([
  supabase.from('modules').select('*,lessons(*)').eq('program_id',program.id).order('position').order('position',{referencedTable:'lessons'}),
  supabase.from('lesson_progress').select('lesson_id,completed').eq('user_id',user.id).eq('program_id',program.id)
 ])
 const completed=new Set((progress||[]).filter(x=>x.completed).map(x=>x.lesson_id))
 const mapped=(modules||[]).filter(m=>['published','coming_soon'].includes(m.status)).map(m=>({...m,is_upcoming:m.status==='coming_soon',lessons:(m.lessons||[]).filter(l=>['published','coming_soon'].includes(l.status)).map(l=>({...l,is_available:l.status==='published',is_upcoming:l.status==='coming_soon',is_completed:l.status==='published'&&completed.has(l.id)}))}))
 const available=mapped.reduce((n,m)=>n+m.lessons.filter(l=>l.status==='published').length,0),planned=mapped.reduce((n,m)=>n+m.lessons.length,0),done=mapped.reduce((n,m)=>n+m.lessons.filter(l=>l.is_completed).length,0)
 return {program:{...withResolvedCover(supabase,program),admin_access:isAdmin,access_expires_at:isAdmin?null:enrollment?.expires_at||null,total_lessons:available,available_lessons:available,planned_lessons:planned,completed_lessons:done,progress:available?Math.round(done/available*100):0},modules:mapped}
}

export async function getLesson(id){
 if(isDemo()){
  for(const m of demoModules){const lesson=m.lessons.find(l=>l.id===id);if(lesson)return{lesson:{...lesson,program_id:demoPrograms[0].id,module_id:m.id},program:demoPrograms[0],module:m,modules:demoModules}}
  return null
 }
 const {supabase,user}=await getSessionUser(); if(!user)return null
 const role=await getUserRole(supabase,user.id); const isAdmin=role==='admin'
 const {data:lesson}=await supabase.from('lessons').select('*').eq('id',id).eq('status','published').maybeSingle(); if(!lesson)return null
 let enrollment=null
 if(!isAdmin){
  const {data}=await supabase.from('enrollments').select('id,status,expires_at').eq('user_id',user.id).eq('program_id',lesson.program_id).in('status',['active','completed']).maybeSingle()
  enrollment=data
  if(!enrollmentIsCurrent(enrollment))return null
  if((await getPausaRow(user.id))?.pausado)return null
 }
 const [{data:program},{data:module},{data:modules},{data:progress}]=await Promise.all([
  supabase.from('programs').select('*').eq('id',lesson.program_id).single(),supabase.from('modules').select('*').eq('id',lesson.module_id).single(),supabase.from('modules').select('*,lessons(*)').eq('program_id',lesson.program_id).order('position').order('position',{referencedTable:'lessons'}),supabase.from('lesson_progress').select('lesson_id,completed').eq('user_id',user.id).eq('program_id',lesson.program_id)])
 const completed=new Set((progress||[]).filter(x=>x.completed).map(x=>x.lesson_id)); const mapped=(modules||[]).filter(m=>['published','coming_soon'].includes(m.status)).map(m=>({...m,is_upcoming:m.status==='coming_soon',lessons:(m.lessons||[]).filter(l=>['published','coming_soon'].includes(l.status)).map(l=>({...l,is_available:l.status==='published',is_upcoming:l.status==='coming_soon',is_completed:l.status==='published'&&completed.has(l.id)}))}))
 return {lesson:{...lesson,is_completed:completed.has(lesson.id)},program:{...withResolvedCover(supabase,program),admin_access:isAdmin},module,modules:mapped,access_expires_at:isAdmin?null:enrollment?.expires_at||null}
}

export async function getEvents(){if(isDemo())return demoEvents;const s=await createClient();const{data}=await s.from('events').select('*').eq('status','scheduled').gte('starts_at',new Date().toISOString()).order('starts_at').limit(30);return data||[]}

export async function getMaterials(){
 if(isDemo())return demoMaterials
 const{supabase:s,user}=await getSessionUser();if(!user)return[]
 const role=await getUserRole(s,user.id); const isAdmin=role==='admin'
 let query=s.from('materials').select('*,programs(title)').eq('status','published').order('created_at',{ascending:false})
 if(!isAdmin){
  if(await getAcessoPausado())return[] // V1.34: pausada não vê materiais
  const{data:enroll}=await s.from('enrollments').select('program_id,status,expires_at').eq('user_id',user.id).in('status',['active','completed'])
  const ids=(enroll||[]).filter(enrollmentIsCurrent).map(x=>x.program_id);if(!ids.length)return[]
  query=query.in('program_id',ids)
 }
 const{data}=await query
 const admin=createAdminClient()
 return Promise.all((data||[]).map(async x=>{
  let url=x.file_url
  const ref=parseStorageUri(x.file_url)
  if(ref){const{data:signed}=await admin.storage.from(ref.bucket).createSignedUrl(ref.path,900);url=signed?.signedUrl||'#'}
  return {...x,file_url:url,program_title:x.programs?.title||''}
 }))
}

export async function getCertificates(){if(isDemo())return demoCertificates;const{supabase:s,user}=await getSessionUser();if(!user)return[];const{data}=await s.from('certificates').select('*,programs(title)').eq('user_id',user.id).order('created_at',{ascending:false});return(data||[]).map(x=>({...x,program_title:x.programs?.title||''}))}
export async function getAnnouncements(){if(isDemo())return demoAnnouncements;const s=await createClient();const{data}=await s.from('announcements').select('*').eq('status','published').order('published_at',{ascending:false}).limit(5);return data||[]}
export async function getAllProgramsAdmin(){if(isDemo())return demoPrograms;const s=await createClient();const{data}=await s.from('programs').select('*').order('position');return data||[]}

export async function getProgramAdminById(id){
 if(isDemo()){const program=demoPrograms.find(p=>p.id===id)||demoPrograms[0];return program?{program,modules:demoModules,lessons:demoModules.flatMap(m=>(m.lessons||[]).map(l=>({...l,module_id:m.id,program_id:program.id}))),materials:demoMaterials,enrollment_count:0}:null}
 const s=await createClient()
 const [{data:program},{data:modules},{data:lessons},{data:materials},{count:enrollment_count}]=await Promise.all([
  s.from('programs').select('*').eq('id',id).maybeSingle(),
  s.from('modules').select('*').eq('program_id',id).order('position'),
  s.from('lessons').select('*').eq('program_id',id).order('position'),
  s.from('materials').select('*').eq('program_id',id).order('created_at',{ascending:false}),
  s.from('enrollments').select('id',{count:'exact',head:true}).eq('program_id',id)
 ])
 if(!program)return null
 return {program,modules:modules||[],lessons:lessons||[],materials:materials||[],enrollment_count:enrollment_count||0}
}

export async function getAdminStats(){
 if(isDemo())return{students:128,programs:5,enrollments:173,completion:61}
 const s=await createClient();const [{count:students},{count:programs},{data:enrollments}]=await Promise.all([
  s.from('profiles').select('id',{count:'exact',head:true}).eq('role','student'),
  s.from('programs').select('id',{count:'exact',head:true}),
  s.from('enrollments').select('status,expires_at').in('status',['active','completed'])])
 const active=(enrollments||[]).filter(enrollmentIsCurrent).length
 return{students:students||0,programs:programs||0,enrollments:active,completion:0}
}

export async function getStudentsAdmin(){
 if(isDemo())return [demoProfile,{id:'2',full_name:'Ana Souza',email:'ana@exemplo.com',role:'student',phone:'',created_at:new Date().toISOString(),accesses:[]}]
 const s=await createClient()
 const [{data:profiles},{data:enrollments}]=await Promise.all([
  s.from('profiles').select('id,full_name,email,phone,role,created_at').eq('role','student').order('created_at',{ascending:false}).limit(250),
  s.from('enrollments').select('id,user_id,program_id,status,expires_at,programs(id,title,slug)').order('enrolled_at',{ascending:false})
 ])
 const{data:fin}=await s.from('acesso_financeiro').select('user_id,pausado,atraso_dias')
 const finBy=new Map((fin||[]).map(f=>[f.user_id,f]))
 const byUser=new Map()
 for(const e of enrollments||[]){if(!byUser.has(e.user_id))byUser.set(e.user_id,[]);byUser.get(e.user_id).push(e)}
 return (profiles||[]).map(p=>({...p,accesses:byUser.get(p.id)||[],financeiro:finBy.get(p.id)||null}))
}

export async function getStudentAccessAdmin(id){
 if(isDemo())return {student:demoProfile,programs:demoPrograms,enrollments:[]}
 const s=await createClient()
 const [{data:student},{data:programs},{data:enrollments}]=await Promise.all([
  s.from('profiles').select('id,full_name,email,phone,role,created_at').eq('id',id).maybeSingle(),
  s.from('programs').select('id,title,slug,status,position,content_type,catalog_visible').order('position'),
  s.from('enrollments').select('id,user_id,program_id,status,expires_at,source,enrolled_at').eq('user_id',id)
 ])
 if(!student)return null
 const{data:financeiro}=await s.from('acesso_financeiro').select('*').eq('user_id',id).maybeSingle()
 return {student,programs:programs||[],enrollments:enrollments||[],financeiro:financeiro||null}
}

// V1.22 — Áudios diários. Pasta privada: cada áudio ganha um link assinado de 6 h para tocar.
export async function getAudios(limit=60){
 if(isDemo())return demoAudios.slice(0,limit)
 const{supabase:s,user}=await getSessionUser();if(!user)return[]
 if(await getAcessoPausado())return[]
 const{data}=await s.from('audios').select('*').eq('status','published').order('published_on',{ascending:false}).order('created_at',{ascending:false}).limit(limit)
 if(!data?.length)return[]
 const admin=createAdminClient()
 return Promise.all(data.map(async a=>{
  const ref=parseStorageUri(a.file_url)
  if(!ref)return{...a,src:a.file_url}
  const{data:signed}=await admin.storage.from(ref.bucket).createSignedUrl(ref.path,6*3600)
  return{...a,src:signed?.signedUrl||null}
 })).then(async lista=>{
  // V1.29 — quais tarefas do áudio esta aluna já marcou.
  const comTarefas=lista.filter(a=>Array.isArray(a.tasks)&&a.tasks.length)
  if(!comTarefas.length)return lista
  const{data:checks}=await s.from('audio_task_checks').select('audio_id,task_index').eq('user_id',user.id).in('audio_id',comTarefas.map(a=>a.id))
  return lista.map(a=>({...a,feitas:(checks||[]).filter(c=>c.audio_id===a.id).map(c=>c.task_index)}))
 })
}
export async function getAudiosAdmin(){
 if(isDemo())return demoAudios
 const s=await createClient()
 const{data}=await s.from('audios').select('*').order('published_on',{ascending:false}).order('created_at',{ascending:false}).limit(200)
 return data||[]
}
