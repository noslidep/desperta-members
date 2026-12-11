import Image from 'next/image'

// V1.21: página de erro / não encontrada na cara da marca e na voz da Vanessa.
export default function TelaErro({ titulo, texto, children }) {
  return <div className="page vv-erro">
    <Image src="/icone-vanessa.png" width={240} height={123} alt="" className="vv-erro-marca" />
    <h1>{titulo}</h1>
    <p>{texto}</p>
    <div className="actions">{children}</div>
  </div>
}
