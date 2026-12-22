/**
 * Relación con el currículo. Todo lo que aparece aquí se ha leído en una fuente oficial en la fecha indicada; lo que
 * no se ha podido leer no se incluye y se declara como pendiente. Aquí no se escribe ningún código ni redacción de memoria.
 */
import type { EtapaId } from '../etapas'
import type { ReferenciaCurricular } from './tipos'

export interface Norma {
  id: string
  ambito: 'estatal' | 'canarias'
  titulo: string
  publicacion: string
  url: string
  /** Portal oficial con el currículo por áreas o materias. */
  portal?: string
  etapas: EtapaId[]
  /** Si se ha podido leer el texto de Educación Física en la fuente oficial. */
  leida: boolean
  consultado: string
}

const PRIMARIA: EtapaId[] = ['ciclo2', 'ciclo3']
const ESO: EtapaId[] = ['eso1', 'eso2']

export const NORMAS: Norma[] = [
  {
    id: 'primaria-canarias', ambito: 'canarias', etapas: PRIMARIA, leida: false, consultado: '2026-12-22',
    titulo: 'Decreto 211/2022, de 10 de noviembre, por el que se establece la ordenación y el currículo de la Educación Primaria en la Comunidad Autónoma de Canarias',
    publicacion: 'BOC n.º 231, de 23 de noviembre de 2022', url: 'https://www.gobiernodecanarias.org/boc/2022/231/001.html',
    portal: 'https://www.gobiernodecanarias.org/educacion/web/primaria/informacion/contenidos/curriculos/index.html',
  },
  {
    id: 'eso-canarias', ambito: 'canarias', etapas: ESO, leida: false, consultado: '2026-12-22',
    titulo: 'Decreto 30/2023, de 16 de marzo, por el que se establece la ordenación y el currículo de la Educación Secundaria Obligatoria y del Bachillerato en la Comunidad Autónoma de Canarias',
    publicacion: 'BOC n.º 58, de 23 de marzo de 2023', url: 'https://www.gobiernodecanarias.org/boc/2023/058/001.html',
    portal: 'https://www.gobiernodecanarias.org/educacion/web/secundaria/informacion/ordenacion-curriculo/curriculos-de-la-educacion-secundaria-obligatoria-eso/',
  },
  {
    id: 'primaria-estatal', ambito: 'estatal', etapas: PRIMARIA, leida: true, consultado: '2026-12-22',
    titulo: 'Real Decreto 157/2022, de 1 de marzo, por el que se establecen la ordenación y las enseñanzas mínimas de la Educación Primaria',
    publicacion: 'BOE de 2 de marzo de 2022', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-3296',
  },
  {
    id: 'eso-estatal', ambito: 'estatal', etapas: ESO, leida: false, consultado: '2026-12-22',
    titulo: 'Real Decreto 217/2022, de 29 de marzo, por el que se establece la ordenación y las enseñanzas mínimas de la Educación Secundaria Obligatoria',
    publicacion: 'BOE de 30 de marzo de 2022', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-4975',
  },
]
export const NORMA: ReadonlyMap<string, Norma> = new Map(NORMAS.map((n) => [n.id, n]))

/** Solo lo que las tareas de la aplicación ponen en juego de verdad. Texto literal del anexo II del Real Decreto 157/2022. */
export const REFERENCIAS: ReferenciaCurricular[] = [
  {
    id: 'rd157-ciclo2-2-1', norma: 'primaria-estatal', etapa: 'ciclo2', tipo: 'criterio', codigo: '2.1', estado: 'verificada',
    textoLiteral: 'Llevar a cabo proyectos motores de carácter individual, cooperativo o colaborativo, empleando estrategias de monitorización y seguimiento que permitan analizar los resultados obtenidos.',
    evidencia: 'Diseñan el circuito en equipo, lo dirigen y anotan al terminar qué funcionó y qué cambiarían.',
  },
  {
    id: 'rd157-ciclo2-1-2', norma: 'primaria-estatal', etapa: 'ciclo2', tipo: 'criterio', codigo: '1.2', estado: 'verificada',
    textoLiteral: 'Aplicar medidas de educación postural, alimentación saludable, higiene corporal y preparación de la práctica motriz, asumiendo responsabilidades y generando hábitos y rutinas en situaciones cotidianas.',
    evidencia: 'Estudian las claves posturales de cada ejercicio y preparan la práctica con un calentamiento. La alimentación y la higiene quedan fuera de la aplicación.',
  },
  {
    id: 'rd157-ciclo2-capacidades', norma: 'primaria-estatal', etapa: 'ciclo2', tipo: 'saber', codigo: 'C. Resolución de problemas en situaciones motrices', estado: 'verificada',
    textoLiteral: 'Capacidades condicionales: capacidades físicas básicas.',
    evidencia: 'Exploran las capacidades y eligen cuáles va a trabajar su circuito.',
  },
  {
    id: 'rd157-ciclo2-planificacion', norma: 'primaria-estatal', etapa: 'ciclo2', tipo: 'saber', codigo: 'B. Organización y gestión de la actividad física', estado: 'verificada',
    textoLiteral: 'Planificación y autorregulación de proyectos motores: mecanismos básicos para ejecutar lo planificado.',
    evidencia: 'Siguen los pasos diseñar, colocar, revisar y presentar.',
  },
  {
    id: 'rd157-ciclo2-cuidado', norma: 'primaria-estatal', etapa: 'ciclo2', tipo: 'saber', codigo: 'B. Organización y gestión de la actividad física', estado: 'verificada',
    textoLiteral: 'Cuidado y preparación del material según la actividad a desarrollar.',
    evidencia: 'Consultan la lista de material de su circuito y montan las estaciones según el plano.',
  },
  {
    id: 'rd157-ciclo3-2-1', norma: 'primaria-estatal', etapa: 'ciclo3', tipo: 'criterio', codigo: '2.1', estado: 'verificada',
    textoLiteral: 'Desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, definiendo metas, secuenciando acciones, introduciendo cambios, si es preciso, durante el proceso, y generando producciones motrices de calidad, valorando el grado de ajuste al proceso seguido y al resultado obtenido.',
    evidencia: 'Definen un objetivo, ordenan las estaciones, cambian lo que la revisión les hace ver y valoran el resultado después de dirigir la sesión.',
  },
  {
    id: 'rd157-ciclo3-1-2', norma: 'primaria-estatal', etapa: 'ciclo3', tipo: 'criterio', codigo: '1.2', estado: 'verificada',
    textoLiteral: 'Integrar los procesos de activación corporal, dosificación del esfuerzo, relajación e higiene en la práctica de actividades motrices, interiorizando las rutinas propias de una práctica motriz saludable y responsable.',
    evidencia: 'Ajustan los tiempos de trabajo y descanso, el calentamiento y la vuelta a la calma, y comprueban el esfuerzo contando pulsaciones.',
  },
  {
    id: 'rd157-ciclo3-1-3', norma: 'primaria-estatal', etapa: 'ciclo3', tipo: 'criterio', codigo: '1.3', estado: 'verificada',
    textoLiteral: 'Adoptar medidas de seguridad antes, durante y después de la práctica de actividad física, reconociendo los contextos de riesgo y actuando con precaución ante ellos.',
    evidencia: 'Aplican las indicaciones de seguridad de cada ejercicio, separan las estaciones en el plano y completan la comprobación previa a la sesión.',
  },
  {
    id: 'rd157-ciclo3-capacidades', norma: 'primaria-estatal', etapa: 'ciclo3', tipo: 'saber', codigo: 'C. Resolución de problemas en situaciones motrices', estado: 'verificada',
    textoLiteral: 'Capacidades condicionales: capacidades físicas básicas y resultantes (coordinación, equilibrio y agilidad).',
    evidencia: 'Son las capacidades con las que se organiza la biblioteca y se analiza cada circuito.',
  },
  {
    id: 'rd157-ciclo3-planificacion', norma: 'primaria-estatal', etapa: 'ciclo3', tipo: 'saber', codigo: 'B. Organización y gestión de la actividad física', estado: 'verificada',
    textoLiteral: 'Planificación y autorregulación de proyectos motores: seguimiento y valoración durante el proceso y del resultado.',
    evidencia: 'Justifican sus decisiones en la revisión y vuelven sobre ellas después de la práctica.',
  },
  {
    id: 'rd157-ciclo3-prevencion', norma: 'primaria-estatal', etapa: 'ciclo3', tipo: 'saber', codigo: 'B. Organización y gestión de la actividad física', estado: 'verificada',
    textoLiteral: 'Prevención de accidentes en las prácticas motrices: calentamiento general y vuelta a la calma. Importancia de respetar las normas de seguridad. Compromiso de responsabilidad hacia la seguridad propia y de los demás.',
    evidencia: 'Cada sesión incluye calentamiento, vuelta a la calma y comprobaciones de seguridad.',
  },
]
