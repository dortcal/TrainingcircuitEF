/** Material escolar disponible en las estaciones. */
export type MaterialId =
  | 'banco' | 'balon-medicinal' | 'balon' | 'peto' | 'cuerda' | 'comba' | 'espaldera' | 'aro' | 'cono' | 'pica' | 'colchoneta' | 'valla' | 'escalera' | 'pared'

export interface Material {
  id: MaterialId
  nombre: string
  plural: string
  /** Se puede llevar de un sitio a otro. */
  portatil: boolean
  seguridad: string
  /** Qué usar si no hay. */
  alternativa: string
}

export const MATERIALES: Material[] = [
  { id: 'cono', nombre: 'Cono', plural: 'Conos', portatil: true, seguridad: 'Usa conos flexibles y déjalos fuera de la zona de frenada.', alternativa: 'Petos doblados o marcas de tiza.' },
  { id: 'aro', nombre: 'Aro', plural: 'Aros', portatil: true, seguridad: 'Colócalos planos; si resbalan, sustitúyelos por marcas en el suelo.', alternativa: 'Círculos de tiza o cinta.' },
  { id: 'comba', nombre: 'Comba', plural: 'Combas', portatil: true, seguridad: 'Deja dos metros libres alrededor. Al pisar el centro, los mangos llegan a las axilas.', alternativa: 'Saltar sin cuerda, girando las muñecas.' },
  { id: 'colchoneta', nombre: 'Colchoneta', plural: 'Colchonetas', portatil: true, seguridad: 'Transpórtala entre dos y comprueba que no deslice.', alternativa: 'Esterilla o césped limpio.' },
  { id: 'balon', nombre: 'Balón', plural: 'Balones', portatil: true, seguridad: 'Los balones que no se usan, recogidos: un balón suelto provoca caídas.', alternativa: 'Pelota de espuma.' },
  { id: 'balon-medicinal', nombre: 'Balón medicinal', plural: 'Balones medicinales', portatil: true, seguridad: 'Orientación: 1 kg en Primaria y 2 kg en ESO. Si la técnica se estropea, pesa demasiado.', alternativa: 'Un balón convencional.' },
  { id: 'escalera', nombre: 'Escalera de coordinación', plural: 'Escaleras de coordinación', portatil: true, seguridad: 'Extiéndela tensa y plana; si se arruga, para y colócala.', alternativa: 'Cuadros dibujados con tiza.' },
  { id: 'banco', nombre: 'Banco sueco', plural: 'Bancos suecos', portatil: true, seguridad: 'Muévelo entre dos personas, comprueba que no baila y usa los topes.', alternativa: 'Un escalón estable o una grada baja.' },
  { id: 'pica', nombre: 'Pica', plural: 'Picas', portatil: true, seguridad: 'Se transporta en vertical y no se deja rodando por el suelo.', alternativa: 'Una cuerda tensada entre las manos.' },
  { id: 'cuerda', nombre: 'Cuerda', plural: 'Cuerdas', portatil: true, seguridad: 'No se enrolla en las manos ni en ninguna parte del cuerpo.', alternativa: 'Dos petos anudados.' },
  { id: 'peto', nombre: 'Peto', plural: 'Petos', portatil: true, seguridad: 'Se sujeta en la goma del pantalón, sin nudos.', alternativa: 'Un pañuelo.' },
  { id: 'valla', nombre: 'Valla baja', plural: 'Vallas bajas', portatil: true, seguridad: 'Altura de 15 a 30 cm y vallas que caigan al tocarlas.', alternativa: 'Conos con una pica apoyada.' },
  { id: 'espaldera', nombre: 'Espaldera', plural: 'Espalderas', portatil: false, seguridad: 'Revisa que las barras estén firmes y pon una colchoneta debajo.', alternativa: 'Una barra baja del patio en buen estado.' },
  { id: 'pared', nombre: 'Pared libre', plural: 'Pared libre', portatil: false, seguridad: 'Lisa, sin ventanas, salientes ni enchufes.', alternativa: 'La espalda de una compañera o un compañero, si el ejercicio lo permite.' },
]
export const MAT = Object.fromEntries(MATERIALES.map((m) => [m.id, m])) as Record<MaterialId, Material>
/** La pared forma parte del espacio: no cuenta como material a la hora de filtrar «sin material». */
export const esMaterial = (id: MaterialId) => id !== 'pared'
