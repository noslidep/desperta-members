'use client'

import { useRef, useState } from 'react'
import { createClient } from '../lib/supabase/client'
import { precisaConverter, converterParaMp3 } from '../lib/converter-audio'

// V1.29 — Novo áudio do dia: escolhe o arquivo (ogg do WhatsApp, MP3 ou M4A), a área converte,
// envia, o Gemini ouve e preenche título, resumo e 3 tarefas. Tudo fica editável antes de publicar.
const LINK_AREA = 'https://membros.eusouvanessavieira.com.br/audios'

function nomeSeguro(n) {
  return String(n || 'audio').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'audio'
}
function lerDuracao(file) {
  return new Promise(res => {
    const url = URL.createObjectURL(file), el = document.createElement('audio')
    el.preload = 'metadata'
    el.onloadedmetadata = () => { URL.revokeObjectURL(url); res(Number.isFinite(el.duration) ? Math.round(el.duration) : null) }
    el.onerror = () => { URL.revokeObjectURL(url); res(null) }
    el.src = url
  })
}

export function mensagemWhatsApp({ titulo, descricao, tarefas }) {
  const t = tarefas.filter(Boolean)
  return [
    '*Pílula Desperta* 🦅', '',
    titulo ? `*${titulo}*` : '',
    descricao ? `\n${descricao}` : '',
    t.length ? `\n*Para hoje:*\n${t.map((x, i) => `${i + 1}. ${x}`).join('\n')}` : '',
    `\nOuça na área de membros:\n${LINK_AREA}`
  ].filter(Boolean).join('\n')
}

export default function AudioDoDiaForm({ action, gerar, hoje, demo = false, inicial = null, cancelarHref = '/admin/audios' }) {
  const editando = Boolean(inicial?.id)
  const [titulo, setTitulo] = useState(inicial?.title || '')
  const [descricao, setDescricao] = useState(inicial?.description || '')
  const [tarefas, setTarefas] = useState([0, 1, 2].map(i => inicial?.tasks?.[i] || ''))
  const [transcricao, setTranscricao] = useState(inicial?.transcript || '')
  const [arquivo, setArquivo] = useState({ url: inicial?.file_url || '', duracao: inicial?.duration_seconds ? String(inicial.duration_seconds) : '', nome: editando ? 'áudio atual' : '' })
  const [etapa, setEtapa] = useState({ ocupado: false, texto: '', erro: '', pronto: false })
  const [copiado, setCopiado] = useState(false)
  const inputRef = useRef(null)

  async function pedirIA(url) {
    if (editando && (titulo || tarefas.some(Boolean)) && !window.confirm('A IA vai substituir o título, o resumo e as tarefas atuais. Continuar?')) return
    setEtapa({ ocupado: true, texto: 'A IA está ouvindo o áudio e escrevendo… (leva uns 20 segundos)', erro: '', pronto: false })
    const r = await gerar(url)
    if (!r?.ok) { setEtapa({ ocupado: false, texto: '', erro: r?.erro || 'A IA não respondeu.', pronto: false }); return }
    const d = r.dados
    setTitulo(d.titulo || ''); setDescricao(d.descricao || '')
    setTarefas([0, 1, 2].map(i => d.tarefas?.[i] || '')); setTranscricao(d.transcricao || '')
    setEtapa({ ocupado: false, texto: 'Pronto. Revise o texto abaixo, ajuste o que quiser e publique.', erro: '', pronto: true })
  }

  async function escolher(e) {
    let file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 50 * 1024 * 1024) { setEtapa({ ocupado: false, texto: '', erro: 'Arquivo acima de 50 MB.', pronto: false }); return }
    try {
      let duracao = null
      if (precisaConverter(file)) {
        setEtapa({ ocupado: true, texto: 'Convertendo para MP3…', erro: '', pronto: false })
        const c = await converterParaMp3(file, p => setEtapa(s => ({ ...s, texto: `Convertendo para MP3… ${p}%` })))
        file = c.file; duracao = c.duracao
      } else duracao = await lerDuracao(file)

      let url = 'demo://audio'
      if (!demo) {
        setEtapa({ ocupado: true, texto: 'Enviando o áudio…', erro: '', pronto: false })
        const path = `diarios/${crypto.randomUUID()}-${nomeSeguro(file.name)}`
        const { error } = await createClient().storage.from('audios').upload(path, file, { upsert: false, cacheControl: '3600', contentType: file.type || 'audio/mpeg' })
        if (error) throw error
        url = `storage://audios/${path}`
      }
      setArquivo({ url, duracao: duracao ? String(duracao) : '', nome: file.name })
      await pedirIA(url)
    } catch (err) {
      setEtapa({ ocupado: false, texto: '', erro: err?.message || 'Falha ao preparar o áudio.', pronto: false })
    }
  }

  async function copiar() {
    try { await navigator.clipboard.writeText(mensagemWhatsApp({ titulo, descricao, tarefas })); setCopiado(true); setTimeout(() => setCopiado(false), 2500) } catch {}
  }

  const tarefa = (i, v) => setTarefas(t => t.map((x, j) => j === i ? v : x))

  return <form action={action} className="card admin-editor-form vv-audio-form">
    <h3 style={{ marginTop: 0, color: '#071b3e' }}>{editando ? 'Editar áudio' : 'Novo áudio'}</h3>
    {editando && <input type="hidden" name="id" value={inicial.id} />}

    <div className="vv-audio-passo">
      <div>
        <strong>{editando ? 'Áudio' : '1. Escolha o áudio'}</strong>
        <p>{editando ? 'Mantenha o áudio atual ou troque por outro. A IA pode reescrever título, resumo e tarefas a partir dele.' : 'Pode ser o áudio do WhatsApp (.ogg), MP3 ou M4A. A área converte e a IA preenche o resto.'}</p>
      </div>
      <div className="vv-audio-passo-botoes">
      {editando && <button type="button" className="btn btn-primary" onClick={() => pedirIA(arquivo.url)} disabled={etapa.ocupado || !arquivo.url}>Gerar com IA</button>}
      <label className={`btn ${editando ? 'btn-secondary' : 'btn-primary'} ${etapa.ocupado ? 'is-disabled' : ''}`}>
        {arquivo.url ? 'Trocar áudio' : 'Escolher áudio'}
        <input ref={inputRef} type="file" accept="audio/*,.ogg,.opus" onChange={escolher} disabled={etapa.ocupado} hidden />
      </label>
      </div>
    </div>
    {arquivo.nome && <small className="upload-success">Áudio: {arquivo.nome}{arquivo.duracao ? ` • ${Math.floor(arquivo.duracao / 60)}:${String(arquivo.duracao % 60).padStart(2, '0')}` : ''}</small>}
    {etapa.texto && <div className={`vv-audio-status ${etapa.ocupado ? 'is-busy' : ''}`} role="status">{etapa.texto}</div>}
    {etapa.erro && <div className="alert alert-error">{etapa.erro}{arquivo.url && !etapa.ocupado && <> {' '}<button type="button" className="btn btn-secondary btn-small" onClick={() => pedirIA(arquivo.url)}>Tentar de novo</button></>}</div>}

    <input name="file_url" type="hidden" value={arquivo.url} readOnly />
    <input name="duration_seconds" type="hidden" value={arquivo.duracao} readOnly />
    <input name="transcript" type="hidden" value={transcricao} readOnly />

    <div className="grid grid-2">
      <div className="field"><label htmlFor="au-title">Título</label><input id="au-title" name="title" required value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="A IA sugere a partir do áudio" /></div>
      <div className="field"><label htmlFor="au-date">Data</label><input id="au-date" name="published_on" type="date" defaultValue={inicial?.published_on || hoje} required /></div>
    </div>
    <div className="field"><label htmlFor="au-desc">Resumo para a aluna</label><textarea id="au-desc" name="description" rows={2} value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Uma ou duas frases sobre o que ela vai ouvir." /></div>
    <div className="field">
      <label>3 tarefas para hoje</label>
      <div className="vv-audio-tarefas-edit">
        {[0, 1, 2].map(i => <div key={i} className="vv-audio-tarefa-edit"><span>{i + 1}</span><input name={`task_${i}`} value={tarefas[i]} onChange={e => tarefa(i, e.target.value)} placeholder="Começa com um verbo: Escreva, Escolha, Anote…" aria-label={`Tarefa ${i + 1}`} /></div>)}
      </div>
    </div>
    {transcricao && <details className="vv-audio-transcricao"><summary>Ver transcrição</summary><textarea rows={8} value={transcricao} onChange={e => setTranscricao(e.target.value)} aria-label="Transcrição" /></details>}

    <div className="actions">
      {editando ? <>
        <button className="btn btn-primary" name="status" value={inicial.status === 'draft' ? 'draft' : 'published'} disabled={etapa.ocupado || !arquivo.url}>Salvar alterações</button>
        <a className="btn btn-secondary" href={cancelarHref}>Cancelar</a>
      </> : <>
        <button className="btn btn-primary" name="status" value="published" disabled={etapa.ocupado || !arquivo.url}>Publicar</button>
        <button className="btn btn-secondary" name="status" value="draft" disabled={etapa.ocupado || !arquivo.url}>Salvar sem publicar</button>
      </>}
      <button type="button" className="btn btn-secondary" onClick={copiar} disabled={!titulo}>{copiado ? 'Mensagem copiada' : 'Copiar mensagem para o WhatsApp'}</button>
    </div>
  </form>
}
