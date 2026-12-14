// V1.31 — Regras da importação do Gestor Financeiro (decididas em 11/12/2026; hierarquia corrigida em 14/12/2026).
// Quem comprou a Sala de Comando: todos os programas.
// Trimestre da Virada: todos, exceto a Sala de Comando.
// Somente o Retiro: todos, exceto a Sala de Comando e o Trimestre.
// Validade: 1 ano a partir da compra (vem pronta do Gestor, campo "ate").
// Atraso: 1 a 30 dias = só aviso; acima de 30 dias = pausa (login sim, aulas e áudios não).

export const PAUSA_ACIMA_DE_DIAS = 30

const ehTrimestre = p => /trimestre/i.test(p.slug) || /trimestre/i.test(p.title || '')
const ehSala = p => p.slug === 'sala-de-comando'

export const PLANOS = {
  sala: { nome: 'Sala de Comando', nivel: 3, exclui: () => false },
  trimestre: { nome: 'Trimestre da Virada', nivel: 2, exclui: p => ehSala(p) },
  retiro: { nome: 'Retiro', nivel: 1, exclui: p => ehSala(p) || ehTrimestre(p) },
}

// Programas que contam como "todos": os que não estão arquivados.
export function programasDoPlano(plano, programas) {
  const regra = PLANOS[plano]
  if (!regra) return []
  return programas.filter(p => p.status !== 'archived' && !regra.exclui(p))
}

// Para cada programa, a maior validade entre as compras que liberam esse programa.
export function acessosDaAluna(aluna, programas) {
  const porPrograma = new Map()
  for (const a of aluna.acessos || []) {
    for (const p of programasDoPlano(a.plano, programas)) {
      const atual = porPrograma.get(p.id)
      if (!atual || a.ate > atual.ate) porPrograma.set(p.id, { programa: p, ate: a.ate })
    }
  }
  return [...porPrograma.values()].sort((x, y) => (x.programa.position || 0) - (y.programa.position || 0))
}

export const fimDoDiaSP = data => `${data}T23:59:59-03:00`
export const soDigitos = s => String(s || '').replace(/\D/g, '')
export const fone10 = s => soDigitos(s).slice(-10)

// Confere o arquivo gerado pelo Gestor. Devolve { alunas } ou { erro }.
export function lerArquivoGestor(texto) {
  let o
  try { o = JSON.parse(texto) } catch { return { erro: 'O arquivo não é um JSON válido. Gere de novo no Gestor (Clientes → Enviar para a Área de Membros).' } }
  if (o?.tipo !== 'noslidep-gestor/area-membros' || o?.versao !== 1 || !Array.isArray(o.alunas)) return { erro: 'Este arquivo não veio do Gestor Financeiro.' }
  if (o.alunas.length > 500) return { erro: 'Arquivo grande demais (máximo 500 alunas por vez).' }
  const data = /^\d{4}-\d{2}-\d{2}$/
  const alunas = o.alunas.map(a => ({
    ref: String(a.ref || '').slice(0, 40),
    nome: String(a.nome || '').trim().slice(0, 120),
    email: String(a.email || '').trim().toLowerCase().slice(0, 160),
    telefone: soDigitos(a.telefone).slice(0, 15),
    atrasoDias: Math.max(0, Math.min(9999, parseInt(a.atrasoDias, 10) || 0)),
    acessos: (Array.isArray(a.acessos) ? a.acessos : [])
      .filter(x => PLANOS[x?.plano] && data.test(x?.ate || ''))
      .map(x => ({ plano: x.plano, produto: String(x.produto || '').slice(0, 120), desde: data.test(x.desde || '') ? x.desde : null, ate: x.ate })),
  }))
  return { alunas, geradoEm: o.geradoEm || null }
}
