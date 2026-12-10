import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { cache } from 'react'
export async function createClient(){
 const cookieStore=await cookies()
 return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{
  cookies:{getAll(){return cookieStore.getAll()},setAll(cookiesToSet,_headers){try{cookiesToSet.forEach(({name,value,options})=>cookieStore.set(name,value,options))}catch{}}}
 })
}
export function isDemo(){return process.env.NEXT_PUBLIC_DEMO_MODE==='true'||!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}

// V1.20: confere o login uma vez só por página (antes cada função ia ao Supabase Auth de novo).
export const getSessionUser=cache(async()=>{const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();return{supabase,user}})
