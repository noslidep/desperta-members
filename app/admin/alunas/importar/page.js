import Link from 'next/link'
import ImportarGestor from '../../../../components/ImportarGestor'

export default function ImportarDoGestor() {
  return <div className="page">
    <div className="section-head"><div><Link prefetch={false} href="/admin/alunas" className="badge">← Voltar para alunas</Link>
      <h3 style={{ fontSize: 30, marginTop: 12 }}>Importar do Gestor</h3>
      <p>Cadastra e libera as clientes que compraram direto com a Vanessa. Sala de Comando: todos os programas. Trimestre da Virada: todos, exceto a Sala de Comando. Retiro: todos, exceto Sala de Comando e Trimestre. Validade de 1 ano a partir da compra.</p></div></div>
    <ImportarGestor />
  </div>
}
