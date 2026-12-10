// V1.26 — Enquanto a página carrega, um esqueleto no formato dela (título + cartões),
// no lugar da tela parada.
export default function Carregando() {
  return <div className="page vv-esqueleto" aria-busy="true" aria-label="Carregando">
    <div className="vv-esq vv-esq-titulo" />
    <div className="vv-esq vv-esq-linha" />
    <div className="vv-esq-grade">
      <div className="vv-esq vv-esq-cartao" />
      <div className="vv-esq vv-esq-cartao" />
    </div>
    <div className="vv-esq vv-esq-faixa" />
  </div>
}
