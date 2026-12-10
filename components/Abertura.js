// V1.23 — Abertura animada da área de membros (como app de celular).
// Aparece só na primeira vez que a aluna abre a área em cada visita (sessionStorage) e
// nunca para quem pediu menos movimento no aparelho. Toque na tela pula a abertura.
// Feita só com CSS; os dois scripts curtos rodam antes da primeira pintura, então não pisca.
const DECIDE = `try{var d=document.documentElement;if(sessionStorage.getItem('vv-abertura')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('vv-sem-abertura')}else{sessionStorage.setItem('vv-abertura','1');d.classList.add('vv-com-abertura')}}catch(e){}`
const PULAR = `(function(){var a=document.getElementById('vv-abertura');if(a)a.addEventListener('click',function(){document.documentElement.classList.add('vv-abertura-pulou')})})()`

export default function Abertura() {
  return <>
    <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
    <div className="vv-abertura" id="vv-abertura" aria-hidden="true">
      <div className="vv-abertura-aguia">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icone-vanessa.png" alt="" width={240} height={123} />
        <span className="vv-abertura-brilho" />
      </div>
      <div className="vv-abertura-nome" />
      <span className="vv-abertura-linha" />
      <p className="vv-abertura-frase">Venda não é dom. É comportamento e rota.</p>
    </div>
    <script dangerouslySetInnerHTML={{ __html: PULAR }} />
  </>
}
