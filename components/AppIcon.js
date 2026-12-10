// V1.24 — Ícones próprios da área (caminho C, "angular, da águia"): cantos vivos e o "V"
// da asa da águia do logo. Um traço só (1,8) em todos; o ativo fica dourado pelo CSS.
export default function AppIcon({ name, size = 22, strokeWidth = 1.8, className = '', 'aria-hidden': ariaHidden = true }) {
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth, strokeLinecap: 'square', strokeLinejoin: 'miter', className, 'aria-hidden': ariaHidden
  }

  const pino = <><path d="M12 21.5 5.6 11.8a7.4 7.4 0 1 1 12.8 0Z" /><path d="m9.2 8.6 2.8 2.4 2.8-2.4" /></>
  const balao = <><path d="M4 4.5h16v11.5H10.5L6 20v-4H4z" /><path d="M8 9h8M8 12h5" /></>

  const paths = {
    // Menu
    home: <><path d="M3 11 12 4l9 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-3.5l2-1.6 2 1.6V20" /></>,
    play: <><path d="M4 6.5l8 5 8-5" /><path d="M4 11.5l8 5 8-5" /><path d="M4 16.5l8 5 8-5" opacity=".55" /></>,
    headphones: <><path d="M4.5 15v-4a7.5 7.5 0 0 1 15 0v4" /><path d="M3.5 14h4v7h-4zM16.5 14h4v7h-4z" /></>,
    eventos: pino,
    sparkles: pino,
    calendar: <><path d="M3.5 5.5h17v15h-17zM3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h2M14 14h2M8 17h2" /></>,
    materials: <><path d="M3 5.5 12 7l9-1.5v13.5L12 20.5 3 19z" /><path d="M12 7v13.5" /></>,
    award: <><path d="M12 3l7 3v5.2c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V6z" /><path d="m8.8 10.3 3.2 2.7 3.2-2.7" /></>,
    support: balao,
    chat: balao,
    user: <><path d="M12 4l4 4-4 4-4-4z" /><path d="M4.5 21l3-6h9l3 6" /></>,
    more: <><path d="m5.5 10.6 1.4 1.4-1.4 1.4L4.1 12zM12 10.6l1.4 1.4-1.4 1.4-1.4-1.4zM18.5 10.6l1.4 1.4-1.4 1.4-1.4-1.4z" /></>,
    logout: <><path d="M10 4H4v16h6" /><path d="m15 8 4 4-4 4" /><path d="M19 12H9" /></>,
    settings: <><path d="M12 2.8 19.9 7.4v9.2L12 21.2l-7.9-4.6V7.4z" /><path d="M12 9l2.6 1.5v3L12 15l-2.6-1.5v-3z" /></>,
    // Ações e estados
    check: <><path d="m4.5 12.5 5 5L19.5 7" /></>,
    arrow: <><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></>,
    chevronRight: <><path d="m9 5 7 7-7 7" /></>,
    chevronLeft: <><path d="m15 5-7 7 7 7" /></>,
    close: <><path d="M6 6l12 12M18 6 6 18" /></>,
    download: <><path d="M12 3.5v12" /><path d="m6.5 10.5 5.5 5.5 5.5-5.5" /><path d="M4 20.5h16" /></>,
    calendarPlus: <><path d="M3.5 5.5h17v15h-17zM3.5 10h17M8 3v4M16 3v4" /><path d="M12 12.5v5M9.5 15h5" /></>,
    help: <><path d="M12 3l9 9-9 9-9-9z" /><path d="M10 10a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.5" /><path d="M12 16.2v.1" /></>,
    video: <><path d="M3 6h13v12H3z" /><path d="m16 10 5-3v10l-5-3" /></>,
    file: <><path d="M6 2.5h8.5l4 4v15H6z" /><path d="M14.5 2.5V7h4" /><path d="M9 13h6M9 17h6" /></>,
    lock: <><path d="M5 10.5h14v10H5z" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>,
    // Player
    playFill: <><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" strokeLinejoin="round" /></>,
    pause: <><path d="M8 5.5v13M16 5.5v13" strokeWidth="3" strokeLinecap="butt" /></>,
    back15: <><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 3.8v3.5H8" /><text x="12" y="15.2" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">15</text></>,
    fwd15: <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 3.8v3.5H16" /><text x="12" y="15.2" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none" fontWeight="700">15</text></>
  }

  return <svg {...common}>{paths[name] || paths.eventos}</svg>
}
