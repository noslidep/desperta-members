import Link from 'next/link'
import ImportarGestor from '../../../../components/ImportarGestor'

export default function ImportarDoGestor() {
  return <div className="page">
    <div className="section-head"><div><Link prefetch={false} href="/admin/alunas" className="badge">← Voltar para alunas</Link>
      <h3 style={{ fontSize: 30, marginTop: 12 }}>Importar do Gestor</h3>
      <p>Cadastra e libera as clientes que compraram direto com a Vanessa. Trimestre da Virada: todos os programas. Sala de Comando: todos, exceto o Trimestre. Retiro: todos, exceto Trimestre e Sala de Comando. Validade de 1 ano a partir da compra.</p></div></div>
    <ImportarGestor />
  </div>
}
