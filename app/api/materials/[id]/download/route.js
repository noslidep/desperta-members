import { NextResponse } from 'next/server'
import { createClient } from '../../../../../lib/supabase/server'
import { createAdminClient } from '../../../../../lib/supabase/admin'
import { parseStorageUri } from '../../../../../lib/storage'
import { carimbarPdf } from '../../../../../lib/carimbo-pdf'
import { createHash } from 'crypto'

export const maxDuration = 60

function enrollmentIsCurrent(row) {
  if (!row || !['active', 'completed'].includes(row.status)) return false
  if (!row.expires_at) return true
  return new Date(row.expires_at).getTime() > Date.now()
}

function safeExternalUrl(value, requestUrl) {
  const raw = String(value || '').trim()
  if (!raw) return null

  if (raw.startsWith('/')) return new URL(raw, requestUrl)

  try {
    const url = new URL(raw)
    if (!['http:', 'https:'].includes(url.protocol)) return null
    return url
  } catch {
    return null
  }
}

export async function GET(request, { params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const { data: material } = await supabase
    .from('materials')
    .select('id,program_id,file_url,status')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle()

  if (!material) {
    return new NextResponse('Material não encontrado.', { status: 404 })
  }

  const { data: profile } = await supabase.from('profiles').select('role,full_name,email').eq('id', user.id).maybeSingle()
  const isAdmin = profile?.role === 'admin'

  if (!isAdmin) {
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('status,expires_at')
      .eq('user_id', user.id)
      .eq('program_id', material.program_id)
      .in('status', ['active', 'completed'])
      .maybeSingle()

    if (!enrollmentIsCurrent(enrollment)) {
      return new NextResponse('Acesso não autorizado.', { status: 403 })
    }

    // V1.34: aluna com acesso pausado (atraso > 30 dias) também não baixa materiais.
    const { data: pausada } = await supabase.rpc('acesso_pausado')
    if (pausada) {
      return NextResponse.redirect(new URL('/suporte', request.url))
    }
  }

  const storageRef = parseStorageUri(material.file_url)
  if (storageRef) {
    const admin = createAdminClient()
    let alvo = storageRef

    // V1.34: PDF da aluna sai carimbado com nome e e-mail. A cópia fica guardada e é reaproveitada
    // (o nome do arquivo muda se o material for trocado no painel).
    if (!isAdmin && /\.pdf$/i.test(storageRef.path)) {
      const versao = createHash('sha1').update(material.file_url).digest('hex').slice(0, 10)
      const copia = { bucket: storageRef.bucket, path: `carimbados/${user.id}/${material.id}-${versao}.pdf` }
      const { data: existe } = await admin.storage.from(copia.bucket).createSignedUrl(copia.path, 60)
      if (!existe?.signedUrl) {
        const { data: original, error: erroOriginal } = await admin.storage.from(storageRef.bucket).download(storageRef.path)
        if (erroOriginal || !original) {
          console.error('Falha ao ler material', erroOriginal)
          return new NextResponse('Não foi possível abrir este material.', { status: 502 })
        }
        try {
          const bytes = await carimbarPdf(new Uint8Array(await original.arrayBuffer()), {
            nome: profile?.full_name || '',
            email: profile?.email || user.email || ''
          })
          const { error: erroUpload } = await admin.storage.from(copia.bucket)
            .upload(copia.path, bytes, { contentType: 'application/pdf', upsert: true })
          if (erroUpload) throw erroUpload
          alvo = copia
        } catch (erro) {
          // se o PDF não aceitar carimbo, a aluna não fica sem o material
          console.error('Falha ao carimbar material', erro)
        }
      } else {
        alvo = copia
      }
    }

    const nomeArquivo = storageRef.path.split('/').pop().replace(/^[0-9a-f-]{36}-/i, '')
    const { data, error } = await admin.storage
      .from(alvo.bucket)
      .createSignedUrl(alvo.path, 300, { download: nomeArquivo || true })

    if (error || !data?.signedUrl) {
      console.error('Falha ao assinar material', error)
      return new NextResponse('Não foi possível abrir este material.', { status: 502 })
    }

    return NextResponse.redirect(data.signedUrl)
  }

  const externalUrl = safeExternalUrl(material.file_url, request.url)
  if (!externalUrl) {
    return new NextResponse('Endereço do material inválido.', { status: 422 })
  }

  return NextResponse.redirect(externalUrl)
}
