import Image from 'next/image'

// No computador fica escondida (o menu lateral já mostra a marca); no celular é o cabeçalho.
export default function Topbar({ title = 'Área de Membros' }) {
  return <header className="topbar">
    <div className="topbar-marca">
      <Image src="/icone-vanessa.png" width={240} height={123} alt="Vanessa Vieira" />
      <h1>{title}</h1>
    </div>
  </header>
}
