// V1.24 — Ícones próprios da área (caminho B): contorno fino arredondado (1,6) e,
// nos ícones do menu, um detalhe em dourado do brand book (a porta da casa, o play,
// o centro do pino…). Ícones de ação (setas, check, play) ficam só no traço,
// para não sumirem dentro dos botões dourados. O item ativo fica todo dourado pelo CSS.
const OURO = { fill: 'var(--vv-ouro, #E4B863)', stroke: 'none' }

export default function AppIcon({ name, size = 22, strokeWidth = 1.6, className = '', 'aria-hidden': ariaHidden = true }) {
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', className, 'aria-hidden': ariaHidden
  }

  const pino = <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.8" {...OURO} /></>
  const balao = <><path d="M20 11.5a8 8 0 0 1-11.6 7.2L4 20l1.3-4.2A8 8 0 1 1 20 11.5Z" /><circle cx="8.5" cy="11.5" r="1.2" {...OURO} /><circle cx="12" cy="11.5" r="1.2" {...OURO} /><circle cx="15.5" cy="11.5" r="1.2" {...OURO} /></>

  const paths = {
    // Menu (com detalhe dourado)
    home: <><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9v11.5h13V9" /><rect x="10" y="14.5" width="4" height="6" rx=".6" {...OURO} /></>,
    play: <><rect x="3" y="4.5" width="18" height="12" rx="2.5" /><path d="m10.3 8 4.6 2.5-4.6 2.5Z" {...OURO} /><path d="M8 20h8" /></>,
    headphones: <><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4.5" height="7" rx="1.8" {...OURO} /><rect x="16.5" y="14" width="4.5" height="7" rx="1.8" {...OURO} /></>,
    eventos: pino,
    sparkles: pino,
    calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /><rect x="13" y="13" width="4" height="4" rx=".8" {...OURO} /></>,
    materials: <><path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5V19c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5Z" /><path d="M12 6v13.5" stroke="var(--vv-ouro, #E4B863)" strokeWidth="2.2" /></>,
    award: <><circle cx="12" cy="9" r="5.5" /><circle cx="12" cy="9" r="2.6" {...OURO} /><path d="M8.6 13.4 7.5 21l4.5-2.5 4.5 2.5-1.1-7.6" /></>,
    support: balao,
    chat: balao,
    // V1.41 Desperta IA: brilho de quatro pontas + estrela pequena dourada
    ia: <><path d="M10 3.5c.6 3.9 2.4 5.7 6.3 6.3-3.9.6-5.7 2.4-6.3 6.3-.6-3.9-2.4-5.7-6.3-6.3 3.9-.6 5.7-2.4 6.3-6.3Z" /><path d="M17.5 14.5c.3 1.8 1.1 2.6 2.9 2.9-1.8.3-2.6 1.1-2.9 2.9-.3-1.8-1.1-2.6-2.9-2.9 1.8-.3 2.6-1.1 2.9-2.9Z" {...OURO} /></>,
    // Pílula Desperta: cápsula inclinada, metade dourada
    pilula: <><path d="M7.4 20.1a4.5 4.5 0 0 1-3.5-7.6l8.6-8.6a4.5 4.5 0 0 1 6.4 6.4l-8.6 8.6a4.5 4.5 0 0 1-2.9 1.2Z" /><path d="M12.6 12.6 8.2 8.2 3.9 12.5a4.5 4.5 0 0 0 6.4 6.4Z" {...OURO} /></>,
    user: <><circle cx="12" cy="8" r="4" {...OURO} /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
    more: <><circle cx="5.5" cy="12" r="1.5" {...OURO} /><circle cx="12" cy="12" r="1.5" /><circle cx="18.5" cy="12" r="1.5" /></>,
    logout: <><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" /><path d="m15 8 4 4-4 4" /><path d="M19 12H9" /></>,
    settings: <><circle cx="12" cy="12" r="3" {...OURO} /><path d="M12 2.8 19.9 7.4v9.2L12 21.2l-7.9-4.6V7.4z" /></>,
    // Ações e estados (só traço)
    check: <><path d="m5 12.5 4.5 4.5L19 7.5" /></>,
    arrow: <><path d="M4.5 12h15" /><path d="m13.5 6 6 6-6 6" /></>,
    chevronRight: <><path d="m9 5.5 6.5 6.5L9 18.5" /></>,
    chevronLeft: <><path d="M15 5.5 8.5 12l6.5 6.5" /></>,
    close: <><path d="M6 6l12 12M18 6 6 18" /></>,
    download: <><path d="M12 3.5v12" /><path d="m6.5 10.5 5.5 5.5 5.5-5.5" /><path d="M4 20.5h16" /></>,
    calendarPlus: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /><path d="M12 12.5v5M9.5 15h5" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7" /><path d="M12 17.3h.01" /></>,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
    file: <><path d="M6 2.5h8.5l4 4V20a1.5 1.5 0 0 1-1.5 1.5H7.5A1.5 1.5 0 0 1 6 20z" /><path d="M14.5 2.5V7h4" /><path d="M9 13h6M9 17h6" /></>,
    lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>,
    // Player
    playFill: <><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" /></>,
    pause: <><path d="M8 5.5v13M16 5.5v13" strokeWidth="3" /></>,
    back15: <><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 3.8v3.5H8" /><text x="12" y="15.2" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">15</text></>,
    fwd15: <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 3.8v3.5H16" /><text x="12" y="15.2" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">15</text></>
  }

  return <svg {...common}>{paths[name] || paths.eventos}</svg>
}
