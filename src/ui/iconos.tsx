/** Iconos propios, trazados con la misma línea que la pista. */
import type { SVGProps } from 'react'
import type { MaterialId } from '../dominio/materiales'

const TRAZOS = {
  inicio: 'M4 11l8-7 8 7M6.5 9.5V20h11V9.5M10 20v-5h4v5',
  biblioteca: 'M5 4v16M10 4v16M15 5l4 15',
  capacidades: 'M20 5h-9a7 7 0 0 0 0 14h9M20 10h-9a2 2 0 0 0 0 4h9',
  anatomia: 'M12 2.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6.5 15.5l1-6c2.4-1 6.6-1 9 0l1 6M9.6 9.4v6L9 21M14.4 9.4v6L15 21M9.6 15.4h4.8',
  apuntes: 'M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14',
  camara: 'M4 7.5h3.5L9 5h6l1.5 2.5H20a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5zM12 9.5a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z',
  candado: 'M6 10.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19v-7A1.5 1.5 0 0 1 6 10.5zM8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5',
  visible: 'M2.5 12c2.5-4.3 5.7-6.5 9.5-6.5s7 2.2 9.5 6.5c-2.5 4.3-5.7 6.5-9.5 6.5S5 16.3 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  oculto: 'M4.5 8.5C3.8 9.5 3.1 10.7 2.5 12c2.5 4.3 5.7 6.5 9.5 6.5 1.5 0 2.9-.3 4.2-1M9 6c1-.3 2-.5 3-.5 3.8 0 7 2.2 9.5 6.5-.6 1-1.3 2-2 2.7M4 4l16 16',
  luz: 'M13 2.5L5 13.5h6l-1 8 8-11h-6z',
  crear: 'M12 5v14M5 12h14',
  ejemplos: 'M7 4.5H5V21h14V4.5h-2M8.5 3h7v3.5h-7zM8.5 11h4M8.5 15.5h7',
  circuitos: 'M5 3.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM19 9.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM5 15.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM7.5 6H16a3 3 0 0 1 3 3v.6M19 14.4v.6a3 3 0 0 1-3 3H7.5',
  buscar: 'M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.3-4.3',
  filtro: 'M4 7h9.5M18.5 7H20M4 17h1.5M10.5 17H20M16 4.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM8 14.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z',
  cerrar: 'M6 6l12 12M18 6L6 18',
  repetir: 'M4.6 12a7.5 7.5 0 1 0 2.3-5.4M4.5 3.8v4.6h4.6',
  girar: 'M18.6 9.6C20 10.3 21 11.2 21 12c0 2.2-4 4-9 4s-9-1.8-9-4 4-4 9-4c1.7 0 3.3.2 4.6.6M15.5 5l2 3.7-4 1.5',
  izquierda: 'M14.5 5l-7 7 7 7',
  atras: 'M20 12H5M11 5.5L4.5 12l6.5 6.5',
  derecha: 'M9.5 5l7 7-7 7',
  arriba: 'M5 14.5l7-7 7 7',
  abajo: 'M5 9.5l7 7 7-7',
  duplicar: 'M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2',
  borrar: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5',
  reloj: 'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v4.5l2.5 1.5M9.5 2.5h5',
  descanso: 'M3 12c2-4.5 4-4.5 6 0s4 4.5 6 0 4-4.5 6 0',
  repeticiones: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4',
  rondas: 'M12 4a8 8 0 1 0 8 8M20 4v5h-5',
  personas: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5M17 6.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM17 14.5c2.3.1 4 2 4 4.3',
  espacio: 'M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6',
  nivel: 'M5 19v-4M12 19v-9M19 19V5',
  nota: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 9h7',
  documento: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6',
  compartir: 'M18 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM18 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1',
  descargar: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  subir: 'M12 16V5M7 9.5l5-5 5 5M5 20h14',
  sonido: 'M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  mudo: 'M4 9.5v5h4l5 4v-13l-5 4zM17 9.5l4 5M21 9.5l-4 5',
  completa: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  deshacer: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  rehacer: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
  hecho: 'M4.5 12.5l5 5L19.5 7',
  aviso: 'M12 4l9 16H3zM12 10v4.5M12 17.3v.1',
  seguridad: 'M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6zM8.5 12l2.5 2.5 4.5-5',
  idea: 'M9.5 20.5h5M12 3.5a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3.5z',
  lapiz: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5',
  pista: 'M3 5h18v14H3zM12 5v14M12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z',
  revisa: 'M4 4v16h16M7.5 15.5l3.5-4.5 3 2.5 5-7',
  presenta: 'M3 4h18v12H3zM12 16v4M8 20h8M10.3 7.5v5l4-2.5z',
  silbato: 'M3 8.5h11.5L21 6v4.5l-5 1.2a5.6 5.6 0 1 1-10-1.7M10.5 12.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z',
  pulso: 'M3 12h4l2.5-6 4 12 2.5-6h5',
  siguiente: 'M6 5.5v13l9-6.5zM18.5 5.5v13',
  anterior: 'M18 5.5v13L9 12zM5.5 5.5v13',
  docente: 'M12 4L2.5 9l9.5 5 9.5-5zM6.5 11.5V16c1.5 1.7 3.3 2.5 5.5 2.5s4-.8 5.5-2.5v-4.5M21.5 9v5.5',
  conexion: 'M9 15l6-6M10.5 6.5l2-2a4.2 4.2 0 0 1 6 6l-2 2M13.5 17.5l-2 2a4.2 4.2 0 0 1-6-6l2-2',
} as const

const MATERIAL: Record<MaterialId, string> = {
  cono: 'M9.5 4h5l4 14h-13zM4 20h16M7.7 10.5h8.6',
  aro: 'M12 9c5 0 9 2 9 4.5S17 18 12 18s-9-2-9-4.5S7 9 12 9z',
  comba: 'M5 9c0 15 14 15 14 0M5 9V3.5M19 9V3.5',
  colchoneta: 'M3 14l5-6h13l-5 6zM3 14v3h13l5-6V8',
  balon: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5v17M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12',
  'balon-medicinal': 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM4 9.2h16M4 14.8h16',
  escalera: 'M5.5 3L4 21M18.5 3L20 21M5.2 7h13.6M4.8 12h14.4M4.4 17h15.2',
  banco: 'M3 8.5h18V12H3zM6.5 12v6M17.5 12v6M5 18h3M16 18h3',
  pica: 'M4.5 19.5l15-15',
  cuerda: 'M3 9c3-4.5 6 4.5 9 0s6 4.5 9 0M3 16c3-4.5 6 4.5 9 0s6 4.5 9 0',
  peto: 'M8 3v4c0 2-2 2.5-2 5v9h12v-9c0-2.5-2-3-2-5V3M8 3c0 4.5 8 4.5 8 0',
  valla: 'M5 20V7h14v13M5 11.5h14M3 20h4M17 20h4',
  espaldera: 'M5 3v18M19 3v18M5 6h14M5 10h14M5 14h14M5 18h14',
  pared: 'M3 5h18v14H3zM3 12h18M9 5v7M15 12v7',
}

export type NombreIcono = keyof typeof TRAZOS | 'play' | 'pausa' | 'arrastrar' | 'mas'

type Props = Omit<SVGProps<SVGSVGElement>, 'name'> & { nombre: NombreIcono; tamano?: number }

/** Decorativo: el texto o el `aria-label` del botón dice lo que hace. */
export function Icono({ nombre, tamano = 24, ...r }: Props) {
  const comun = { width: tamano, height: tamano, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false, ...r } as const
  if (nombre === 'play') return <svg {...comun} fill="currentColor"><path d="M8 5.2c0-.8.9-1.3 1.6-.9l10 6.8c.6.4.6 1.4 0 1.8l-10 6.8c-.7.4-1.6-.1-1.6-.9z" /></svg>
  if (nombre === 'pausa') return <svg {...comun} fill="currentColor"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" /><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" /></svg>
  if (nombre === 'arrastrar') return <svg {...comun} fill="currentColor">{[6, 12, 18].flatMap((y) => [9, 15].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.7" />))}</svg>
  if (nombre === 'mas') return <svg {...comun} fill="currentColor">{[5, 12, 19].map((x) => <circle key={x} cx={x} cy="12" r="2.2" />)}</svg>
  return (
    <svg {...comun} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={TRAZOS[nombre]} />
    </svg>
  )
}

export function IconoMaterial({ id, tamano = 24 }: { id: MaterialId; tamano?: number }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false}>
      <path d={MATERIAL[id]} />
    </svg>
  )
}

/** Marca: una «E» hecha con las calles de una pista. */
export function Marca({ tamano = 36 }: { tamano?: number }) {
  return (
    <svg className="marca-signo" width={tamano} height={tamano} viewBox="0 0 48 48" fill="none" strokeWidth={7} strokeLinecap="butt" aria-hidden focusable={false}>
      <path d="M43 8.5H23a15.5 15.5 0 0 0 0 31h20" stroke="currentColor" />
      <path d="M16.5 24H41" stroke="var(--senal)" />
    </svg>
  )
}
