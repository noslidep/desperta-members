// V1.29 — Gemini ouve o áudio do dia e devolve título, resumo, 3 tarefas e a transcrição.
// Só roda no servidor: a chave GEMINI_API_KEY nunca vai para o navegador.
// V1.38 — quando o modelo principal está sobrecarregado ("high demand"), tenta de novo
// e depois passa para os modelos reserva. GEMINI_MODELOS_RESERVA (separados por vírgula) troca a lista.
const MODELO = process.env.GEMINI_MODEL || 'gemini-3.6-flash'
const RESERVA = (process.env.GEMINI_MODELOS_RESERVA || 'gemini-flash-latest,gemini-flash-lite-latest')
  .split(',').map(m => m.trim()).filter(Boolean)
const MODELOS = [...new Set([MODELO, ...RESERVA])]
const TENTATIVAS_POR_MODELO = 2
const PRAZO_MS = 240000 // a página tem maxDuration 300 s
const espera = ms => new Promise(r => setTimeout(r, ms))
// 503/500/504 = sobrecarga passageira; 429 = limite do modelo (outro modelo tem cota própria)
const passageiro = status => status === 429 || status === 500 || status === 502 || status === 503 || status === 504

const INSTRUCOES = `Você vai ouvir um áudio diário gravado por Vanessa Vieira, mentora de vendas e comportamento para mulheres empreendedoras. As alunas são mulheres empreendedoras cansadas, com pouco tempo, que querem vender com direção, estrutura e constância.

Devolva, em português do Brasil:

1. "transcricao": a fala completa, fiel ao que ela disse. Corrija só pontuação e erros óbvios de reconhecimento. Separe em parágrafos.
2. "titulo": a frase-chave do áudio, com as palavras da própria Vanessa (de preferência a frase que abre ou resume a ideia central). Até 70 caracteres. Sem aspas, sem emoji, sem ponto final.
3. "descricao": 1 ou 2 frases curtas (até 220 caracteres) que contam para a aluna o que ela vai ouvir, falando com ela em "você", no tom da Vanessa: firme, acolhedor e direto. Não comece com "Neste áudio".
4. "tarefas": exatamente 3 tarefas práticas para a aluna fazer hoje a partir do que a Vanessa ensinou. Cada uma:
   - começa com um verbo no imperativo ("Escreva", "Escolha", "Anote", "Faça"...);
   - cabe em 5 a 15 minutos no dia de uma mulher ocupada;
   - é concreta e específica deste áudio, não um conselho genérico;
   - tem até 120 caracteres;
   - nunca transforma em tarefa algo que a Vanessa criticou no áudio (se ela critica "acordar cedo e correr o dia inteiro", isso NÃO é tarefa);
   - nunca promete resultado, dinheiro ou faturamento.

Evite as palavras: fórmula, segredo, hack, atalho, escala, funil, lead, high ticket, mindset (use "mentalidade"), coach.`

const ESQUEMA = {
  type: 'object',
  properties: {
    transcricao: { type: 'string' },
    titulo: { type: 'string' },
    descricao: { type: 'string' },
    tarefas: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 }
  },
  required: ['transcricao', 'titulo', 'descricao', 'tarefas']
}

export function geminiConfigurado() { return Boolean(process.env.GEMINI_API_KEY) }

export async function analisarAudio(bytes, mimeType) {
  const chave = process.env.GEMINI_API_KEY
  if (!chave) throw new Error('Falta configurar a chave do Gemini (GEMINI_API_KEY) na Vercel.')
  const corpo = {
    contents: [{ role: 'user', parts: [
      { text: INSTRUCOES },
      { inline_data: { mime_type: mimeType || 'audio/mpeg', data: Buffer.from(bytes).toString('base64') } }
    ] }],
    generationConfig: { responseMimeType: 'application/json', responseJsonSchema: ESQUEMA }
  }
  const inicio = Date.now()
  let json = null
  let ultimoErro = null
  let teveLimite = false
  fora: for (const modelo of MODELOS) {
    for (let t = 1; t <= TENTATIVAS_POR_MODELO; t++) {
      if (Date.now() - inicio > PRAZO_MS) break fora
      let r
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
          body: JSON.stringify(corpo),
          cache: 'no-store'
        })
      } catch (e) {
        ultimoErro = `falha de conexão (${e.message})`
        await espera(1500 * t)
        continue
      }
      const resposta = await r.json().catch(() => ({}))
      if (r.ok) { json = resposta; break fora }
      ultimoErro = resposta?.error?.message || `erro ${r.status}`
      console.warn(`[gemini] ${modelo} tentativa ${t}: ${r.status} ${ultimoErro}`)
      if (r.status === 429) teveLimite = true
      if (r.status === 404 || (r.status === 400 && /model/i.test(ultimoErro))) continue fora // modelo não existe: próximo
      if (!passageiro(r.status)) throw new Error(`O Gemini não conseguiu analisar o áudio: ${ultimoErro}`)
      if (r.status === 429) continue fora // limite é por modelo: vai direto ao próximo
      if (t < TENTATIVAS_POR_MODELO) await espera(2500 * t)
    }
  }
  if (!json) {
    if (teveLimite) throw new Error('O Gemini atingiu o limite gratuito em todos os modelos por agora. Tente de novo em alguns minutos.')
    throw new Error(`O Gemini está sobrecarregado agora (tentei ${MODELOS.length} modelos). Espere uns minutos e clique em Tentar de novo. Detalhe: ${ultimoErro}`)
  }
  const texto = (json?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim()
  let dados
  try { dados = JSON.parse(texto.replace(/^```(?:json)?\s*|\s*```$/g, '')) }
  catch { throw new Error('O Gemini respondeu num formato inesperado. Tente de novo.') }
  const limpa = s => String(s || '').trim()
  return {
    titulo: limpa(dados.titulo).replace(/^["“]|["”]$/g, '').replace(/\.$/, ''),
    descricao: limpa(dados.descricao),
    tarefas: (Array.isArray(dados.tarefas) ? dados.tarefas : []).map(limpa).filter(Boolean).slice(0, 3),
    transcricao: limpa(dados.transcricao)
  }
}
