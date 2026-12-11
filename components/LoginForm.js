'use client'

import { useState } from 'react'
import { createClient } from '../lib/supabase/client'

// Traduz os erros do Supabase/navegador para algo que a aluna entenda.
function mensagemAmigavel(msg) {
  const m = String(msg || '')
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(m)) return 'Não conseguimos falar com o servidor. Confira sua internet e tente de novo. Se usar bloqueador de anúncios ou VPN, desative para este site.'
  if (/invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos. Se é seu primeiro acesso, use "Primeiro acesso ou esqueci a senha".'
  if (/email not confirmed/i.test(m)) return 'Seu e-mail ainda não foi confirmado. Use "Primeiro acesso ou esqueci a senha" para receber um novo link.'
  if (/rate limit|too many/i.test(m)) return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'
  return m || 'Não foi possível entrar agora.'
}

export default function LoginForm({ demo = false, initialError = '' }) {
  const [verSenha, setVerSenha] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(initialError || '')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (demo) {
      window.location.replace('/dashboard')
      return
    }

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')

    setLoading(true)
    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) {
        setError(mensagemAmigavel(signInError.message))
        return
      }

      // Confirma que a sessão já foi persistida no navegador antes de navegar.
      const { data } = await supabase.auth.getSession()
      if (!data?.session) {
        setError('Não foi possível persistir a sessão. Tente entrar novamente.')
        return
      }

      // Full navigation guarantees the next server request sees the auth cookies.
      window.location.replace('/dashboard')
    } catch (err) {
      setError(mensagemAmigavel(err?.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>E-mail</label>
          <input name="email" type="email" placeholder="seu@email.com" required={!demo} autoComplete="email" />
        </div>
        <div className="field">
          <label>Senha</label>
          <div className="vv-senha"><input name="password" type={verSenha ? 'text' : 'password'} placeholder="••••••••" required={!demo} autoComplete="current-password" /><button type="button" className="vv-senha-ver" onClick={() => setVerSenha(v => !v)} aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={verSenha}>{verSenha ? 'Esconder' : 'Mostrar'}</button></div>
        </div>
        <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Entrando…' : demo ? 'Entrar no protótipo' : 'Entrar'}
        </button>
      </form>
    </>
  )
}
