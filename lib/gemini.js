// V1.29 — Gemini ouve o áudio do dia e devolve título, resumo, 3 tarefas e a transcrição.
// Só roda no servidor: a chave GEMINI_API_KEY nunca vai para o navegador.
const MODELO = process.env.GEMINI_MODEL || 'gemini-3.6-flash'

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
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
    body: JSON.stringify(corpo),
    cache: 'no-store'
  })
  const json = await r.json().catch(() => ({}))
  if (!r.ok) {
    const msg = json?.error?.message || `erro ${r.status}`
    if (r.status === 429) throw new Error('O Gemini atingiu o limite gratuito por agora. Tente de novo em alguns minutos.')
    throw new Error(`O Gemini não conseguiu analisar o áudio: ${msg}`)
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
