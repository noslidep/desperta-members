'use client'

// V1.41 — Desperta IA: monta o pedido para a IA da aluna no próprio navegador dela.
// V1.42 — texto neutro: "Copiar pedido" serve para qualquer IA; atalhos abrem ChatGPT/Claude com o texto pronto.
// Nada é enviado à área de membros; o cadastro do negócio fica só neste aparelho (opcional).
import { useEffect, useRef, useState } from 'react'
import AppIcon from './AppIcon'
import { ASSISTENTES, ATIVIDADES, CAMPOS_NEGOCIO, EXEMPLO_NEGOCIO, IAS, montarComando } from '../lib/desperta-ia'

const CHAVE = 'vanessa.despertaIA.v3'
const LIMITE_LINK = 6000 // acima disso o comando vai só pela cópia

function lerCadastro() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE))
    if (Array.isArray(d) && d.length === CAMPOS_NEGOCIO.length && d.every(x => typeof x === 'string')) return d
  } catch {}
  return null
}
const textoCadastro = c => (c || []).map((v, i) => v ? `${CAMPOS_NEGOCIO[i]}: ${v}` : '').filter(Boolean).join('\n')

async function copiar(texto, campo) {
  try { await navigator.clipboard.writeText(texto); return true } catch {}
  try { campo?.focus(); campo?.select(); return document.execCommand('copy') } catch { return false }
}

export default function DespertaIA({ nome }) {
  const [slug, setSlug] = useState(null) // null = escolher assistente
  const [cadastro, setCadastro] = useState([])
  const [salvo, setSalvo] = useState(false)
  const [negocio, setNegocio] = useState('')
  const [rascunhos, setRascunhos] = useState({})
  const [exemplo, setExemplo] = useState(null) // { slug, negocioAntes }
  const [status, setStatus] = useState(null) // { ok, texto }
  const [mostrarTexto, setMostrarTexto] = useState(false)
  const [aviso, setAviso] = useState('')
  const dialogo = useRef(null)
  const titulo = useRef(null)
  const resultado = useRef(null)

  // Cadastro salvo neste aparelho + endereço #atividade (botão voltar do celular funciona).
  useEffect(() => {
    const c = lerCadastro()
    if (c) { setCadastro(c); setSalvo(true); setNegocio(textoCadastro(c)) }
    const lerHash = () => {
      const s = decodeURIComponent(location.hash.slice(1))
      setSlug(ATIVIDADES.some(a => a.slug === s) ? s : null)
      setStatus(null); setMostrarTexto(false)
    }
    lerHash()
    window.addEventListener('hashchange', lerHash)
    return () => window.removeEventListener('hashchange', lerHash)
  }, [])

  const atividade = ATIVIDADES.find(a => a.slug === slug)
  const assistente = atividade && ASSISTENTES.find(a => a.nome === atividade.assistente)
  const contexto = (atividade && rascunhos[atividade.slug]) || ''
  const comando = atividade ? montarComando(atividade, negocio, contexto) : ''
  const emExemplo = exemplo && exemplo.slug === slug

  // Ao trocar de atividade, o exemplo sai e o "Meu negócio" volta ao que era.
  useEffect(() => {
    if (exemplo && exemplo.slug !== slug) {
      setNegocio(exemplo.negocioAntes)
      setRascunhos(r => ({ ...r, [exemplo.slug]: '' }))
      setExemplo(null)
    }
    if (slug) requestAnimationFrame(() => { window.scrollTo(0, 0); titulo.current?.focus() })
  }, [slug]) // eslint-disable-line react-hooks/exhaustive-deps

  const mudou = () => { setStatus(null); setMostrarTexto(false) }

  function alternarExemplo() {
    if (emExemplo) {
      setNegocio(exemplo.negocioAntes); setRascunhos(r => ({ ...r, [slug]: '' })); setExemplo(null)
    } else {
      setExemplo({ slug, negocioAntes: negocio }); setNegocio(EXEMPLO_NEGOCIO); setRascunhos(r => ({ ...r, [slug]: atividade.exemplo }))
    }
    mudou()
  }

  // ia = null: só copia (serve para qualquer IA). ia = item de IAS: copia e abre essa IA com o pedido escrito.
  async function enviar(ia, e) {
    const form = e.currentTarget.form
    if (!negocio.trim() || !contexto.trim()) { form.reportValidity(); return }
    // A cópia começa e a aba abre antes de qualquer espera:
    // o iPhone bloqueia janelas abertas depois de um await, e o Chrome só copia com a página em foco.
    const copia = copiar(comando, resultado.current)
    let aba = null
    if (ia) {
      const url = ia.link + encodeURIComponent(comando)
      aba = window.open(url.length <= LIMITE_LINK ? url : ia.inicio, '_blank')
      if (aba) aba.opener = null
    }
    const ok = await copia
    setMostrarTexto(!ok)
    if (!ok) requestAnimationFrame(() => { resultado.current?.focus(); resultado.current?.select() })
    setStatus({
      ok,
      texto: ok
        ? (ia ? `Pedido copiado e ${ia.nome} aberto. Se o texto não aparecer lá, cole na conversa e envie.` : 'Pedido copiado. Cole na conversa da IA que você usa e envie.')
        : 'Não consegui copiar sozinha. Copie o texto selecionado abaixo e cole na sua IA.',
      ia: ia && !aba ? ia : null
    })
  }

  function abrirCadastro() { setAviso(''); dialogo.current?.showModal() }
  function salvarCadastro(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = CAMPOS_NEGOCIO.map((_, i) => String(f.get('c' + i) || '').trim())
    const lembrar = f.get('lembrar') === 'on'
    try { if (lembrar) localStorage.setItem(CHAVE, JSON.stringify(v)); else localStorage.removeItem(CHAVE) }
    catch { setAviso('O navegador bloqueou o armazenamento. Desmarque “Lembrar neste aparelho” para usar só agora.'); return }
    setCadastro(v); setSalvo(lembrar); setNegocio(textoCadastro(v)); setExemplo(null); mudou()
    dialogo.current.close()
  }
  function apagarCadastro() {
    if (!confirm('Apagar os dados do negócio e os rascunhos desta página neste aparelho?')) return
    try { localStorage.removeItem(CHAVE) } catch {}
    setCadastro([]); setSalvo(false); setNegocio(''); setRascunhos({}); setExemplo(null); mudou()
    dialogo.current.close()
  }

  const temCadastro = cadastro.some(Boolean)

  return <div className="page vv-dia">
    {!atividade ? <>
      <div className="section-head"><div>
        <h1 className="vv-titulo-pagina">Desperta <span className="texto-ouro">IA</span></h1>
        <p>{nome ? `${nome}, qual` : 'Qual'} é o seu foco hoje? Escolha uma assistente e ela prepara o seu pedido para a IA que você usa.</p>
      </div>
        <button type="button" className="btn btn-secondary" onClick={abrirCadastro}><AppIcon name="user" size={18} />{temCadastro ? 'Editar meu negócio' : 'Cadastrar meu negócio'}</button>
      </div>

      {ASSISTENTES.map(a => <section key={a.nome} className="vv-dia-grupo">
        <div className="vv-dia-grupo-topo">
          <img src={a.emblema} alt="" width="72" height="72" />
          <div><h2>{a.nome}</h2><p>{a.desc}</p></div>
        </div>
        <div className="vv-dia-atividades">
          {ATIVIDADES.filter(t => t.assistente === a.nome).map(t => <a key={t.slug} href={`#${t.slug}`} className="vv-dia-atividade">
            <strong>{t.nome}</strong><span>{t.entrega}</span><AppIcon name="chevronRight" size={18} className="vv-dia-seta" />
          </a>)}
        </div>
      </section>)}

      <details className="vv-dia-como card">
        <summary>Como usar<AppIcon name="chevronRight" size={18} className="vv-faq-seta" /></summary>
        <ol>
          <li>Escolha uma atividade. Se cadastrar seu negócio, ele já vem preenchido em todas.</li>
          <li>Conte a situação sem identificar a cliente: nada de nomes ou telefones.</li>
          <li>Toque em <strong>Copiar pedido</strong> e cole na conversa da sua IA. Funciona no ChatGPT, Gemini, Claude ou na IA que você já usa. Se ainda não usa nenhuma, comece pelo ChatGPT, que é gratuito.</li>
          <li>Usa ChatGPT ou Claude? Toque no atalho com o nome dela: a conversa já abre com o pedido escrito.</li>
          <li>Revise a resposta e adapte à sua realidade. Você pode continuar a conversa com a IA.</li>
        </ol>
        <p className="muted">O pedido é montado aqui no seu aparelho. Você decide o que enviar à sua IA.</p>
      </details>
    </> : <>
      <button type="button" className="vv-voltar" onClick={() => { location.hash = '' }}><AppIcon name="chevronLeft" size={16} />Todas as assistentes</button>

      <div className="vv-dia-layout">
        <aside className="vv-dia-lado">
          <div className="vv-dia-grupo-topo">
            <img src={assistente.emblema} alt="" width="56" height="56" />
            <div><span className="eyebrow">Assistente</span><h2>{assistente.nome}</h2></div>
          </div>
          <nav className="vv-dia-menu" aria-label={`Atividades da ${assistente.nome}`}>
            {ATIVIDADES.filter(t => t.assistente === assistente.nome).map(t => <a key={t.slug} href={`#${t.slug}`} aria-current={t.slug === slug ? 'page' : undefined}>{t.nome}</a>)}
          </nav>
        </aside>

        <form className="card card-pad vv-dia-form" onSubmit={e => e.preventDefault()}>
          <h1 className="vv-titulo-pagina" ref={titulo} tabIndex={-1}>{atividade.nome}</h1>
          <p className="muted">{atividade.entrega}</p>

          {(!negocio && !contexto) || emExemplo
            ? <button type="button" className="vv-dia-exemplo" onClick={alternarExemplo}>{emExemplo ? 'Limpar exemplo' : 'Testar com um exemplo de perfumaria'}</button>
            : null}

          <div className="field">
            <label htmlFor="dia-negocio">O que você vende e para quem?</label>
            <textarea id="dia-negocio" rows={3} required value={negocio} placeholder={EXEMPLO_NEGOCIO}
              onChange={e => { setNegocio(e.target.value); if (emExemplo) setExemplo(null); mudou() }} />
            {!temCadastro && <button type="button" className="vv-dia-link" onClick={abrirCadastro}>Cadastrar meu negócio para não digitar de novo</button>}
          </div>

          <div className="field">
            <label htmlFor="dia-contexto">{atividade.pergunta}</label>
            <textarea id="dia-contexto" rows={4} required value={contexto} placeholder={atividade.exemplo}
              onChange={e => { const v = e.target.value; setRascunhos(r => ({ ...r, [slug]: v })); if (emExemplo) setExemplo(null); mudou() }} />
            <small className="vv-dia-dica">Retire nomes, telefones e outros dados das clientes.</small>
          </div>

          <div className={`field ${mostrarTexto ? '' : 'vv-dia-oculto'}`}>
            <label htmlFor="dia-resultado">Seu pedido pronto</label>
            <textarea id="dia-resultado" ref={resultado} readOnly rows={7} value={comando} />
          </div>

          <div className="actions vv-dia-acoes">
            <button type="button" className="btn btn-primary" onClick={e => enviar(null, e)}>Copiar pedido</button>
            <button type="button" className="vv-dia-link" onClick={() => setMostrarTexto(v => !v)}>{mostrarTexto ? 'Esconder o pedido' : 'Ver o pedido'}</button>
          </div>
          <div className="vv-dia-atalhos">
            <span>Ou abra já com o pedido escrito:</span>
            {IAS.map(ia => <button key={ia.nome} type="button" className="btn btn-secondary" onClick={e => enviar(ia, e)}>{ia.nome}<AppIcon name="arrow" size={16} /></button>)}
          </div>

          <p role="status" className={`vv-dia-status ${status && !status.ok ? 'erro' : ''}`}>
            {status?.texto}
            {status?.ia && <> <a href={status.ia.inicio} target="_blank" rel="noopener noreferrer">Abrir o {status.ia.nome}</a></>}
          </p>
        </form>
      </div>
    </>}

    <dialog ref={dialogo} className="vv-dia-dialogo" aria-labelledby="dia-cadastro-titulo">
      <form onSubmit={salvarCadastro} key={cadastro.join('|') + salvo}>
        <div className="vv-dia-dialogo-topo">
          <h2 id="dia-cadastro-titulo">Meu negócio</h2>
          <button type="button" className="vv-mais-fechar" aria-label="Fechar" onClick={() => dialogo.current.close()}><AppIcon name="close" size={20} /></button>
        </div>
        <p className="muted">Esses dados entram no campo “O que você vende e para quem?” de todas as atividades.</p>
        {CAMPOS_NEGOCIO.map((c, i) => <div className="field" key={c}>
          <label htmlFor={`dia-c${i}`}>{c}</label>
          <input id={`dia-c${i}`} name={`c${i}`} maxLength={250} autoComplete="off" defaultValue={cadastro[i] || ''} />
        </div>)}
        <label className="vv-dia-check"><input type="checkbox" name="lembrar" defaultChecked={salvo || !temCadastro} /> Lembrar neste aparelho</label>
        <small className="vv-dia-dica">Em aparelho compartilhado, deixe desmarcado. Em outro celular ou computador, cadastre de novo.</small>
        {aviso && <p role="status" className="vv-dia-status erro">{aviso}</p>}
        <div className="actions">
          <button className="btn btn-primary">Usar estes dados</button>
          {temCadastro && <button type="button" className="btn btn-secondary" onClick={apagarCadastro}>Apagar cadastro</button>}
        </div>
      </form>
    </dialog>
  </div>
}
