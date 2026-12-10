export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation';import MemberLayout from '../../components/MemberLayout';import { getCurrentProfile } from '../../lib/data';import { isDemo,getSessionUser } from '../../lib/supabase/server'
export default async function Layout({children}){if(!isDemo()){const{user}=await getSessionUser();if(!user)redirect('/login')}const profile=await getCurrentProfile();return <MemberLayout profile={profile}>{children}</MemberLayout>}
