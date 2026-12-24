import type { Ejercicio } from './tipos'

/**
 * Segundos que ocupa una repetición completa, por cada lado si el ejercicio va por lados. En las carreras y
 * recorridos incluye la vuelta caminando, que es parte del descanso.
 */
const SEGUNDOS: Record<string, number> = {
  sentadilla: 3.5, 'sentadilla-balon': 3.5, 'sentadilla-salto': 3.5, 'zancada-atras': 3.2, 'zancada-lateral': 3.2, 'elevacion-gemelos': 3,
  'puente-gluteos': 4, 'puente-una-pierna': 4, flexiones: 3, 'flexiones-rodillas': 3, 'flexiones-inclinadas': 3, superman: 4.2,
  'perro-pajaro': 3.5, 'bicho-muerto': 3, encogimiento: 3.4, 'traccion-espaldera': 3.4, 'salto-horizontal': 8, 'pase-pecho-medicinal': 3,
  'lanzamiento-cenital': 12, 'giro-balon': 1.8, 'bisagra-balon': 3.6, 'press-balon': 3, 'sentadilla-pareja': 3.8, 'burpee-adaptado': 5.4,
  'salida-aceleracion': 18, 'salida-espaldas': 18, 'carrera-lanzada': 45, 'reaccion-colores': 4, 'ida-vuelta': 18, 'zigzag-conos': 15,
  'escalera-dos-apoyos': 12, 'caida-balon': 7, 'rayuela-aros': 12, 'escalera-dentro-fuera': 15, 'escalera-lateral': 15, 'paso-cruzado': 12,
  'lanza-palmada': 2.8, 'cuadrado-esquinas': 20, 'vallas-frontal': 14, 'vallas-rodilla-alta': 12, patinador: 1.5, 'carrera-aros': 12,
  avion: 4.1, estrella: 5, 'banco-invertido': 15, 'linea-talon-punta': 14, 'salto-recepcion': 6, 'avion-pareja': 4.4,
  'gato-vaca': 4.8, 'rotacion-toracica': 4.7, 'rotaciones-tronco': 1.6, 'circulos-brazos': 5.2, 'pica-hombros': 3.9, 'bisagra-pica': 4,
  'balanceo-pierna': 2.9, 'circulos-cadera': 5.2, 'circulos-tobillo': 4.8, 'sentadilla-profunda': 5.8, 'elevacion-activa': 4.2,
  gusano: 6.8, 'zancada-giro': 4.2,
  // Segunda colección
  'puntas-pared': 2.6, 'banco-una-pierna': 4.2, 'balon-rodillas': 3.6, 'caida-rodillas': 5, 'puente-caminante': 4.7, 'grua-balon': 2.4,
  'mesa-invertida': 5, 'cangrejo-toque': 1.6, 'remo-pica': 4, 'espalda-con-espalda': 4.2, rana: 3, 'pase-giro': 3, trueno: 3.5,
  'escalar-espaldera': 14, 'rodillas-espaldera': 3.6, 'flexion-montana': 3, 'letras-espalda': 6, almeja: 3, lenador: 3, 'orbita-balon': 3.2,
  'manos-rapidas': 3.2, 'atrapa-pica': 6, 'carrera-espaldas': 15, 'carrera-curva': 10, 'zancadas-gacela': 18, 'carrera-freno': 18,
  'cambio-pared': 1.5, 'aro-rodado': 15, 'cadera-9090': 2.2, 'angeles-pared': 4, 'libro-abierto': 4.6, 'tobillo-pared': 3, 'abre-puerta': 2.8,
  persiana: 7, escapulas: 3, hidrante: 2.6, mecedora: 2.4, 'traje-aro': 5, 'bota-gira': 3.5, 'aro-volador': 3, 'aro-bumeran': 5,
  'conejo-banco': 2.4, 'cambia-pica': 5, 'mono-lateral': 1.8, 'saltos-cruz': 4, 'levanta-sin-manos': 4.5, croqueta: 6, 'sobre-bajo': 10,
  'oso-cangrejo': 3, 'salto-medio-giro': 4, 'patada-pasante': 1.6, 'dibuja-numeros': 4, 'gato-banco': 15, 'media-luna': 7,
  'balanza-pareja': 5.2, 'piedras-rio': 12, trono: 6, 'caida-banco': 8,
  // Pliometría: incluye volver a colocarse, porque cada salto debe salir fresco
  pogos: 1.2, 'termometro-saltos': 6, 'rebote-pared': 2.4, 'salto-estrella': 4, 'choque-palmas': 4, 'toca-marca': 5, 'salto-sentado': 5, 'salto-rodillas': 5,
  'zancada-salto': 2.5, charcos: 12, 'zigzag-cuerda': 9, 'valla-lateral': 1.6, 'pata-coja-aros': 10, 'batida-valla': 10, 'triple-salto': 14, 'empuje-banco': 1.6,
  'lateral-banco': 1.8, 'salto-banco': 6, 'salto-profundidad': 10, 'caida-largo': 12, 'flexion-despegue': 3.2, 'burpee-salto': 5, 'comba-doble': 3,
}

export const segundosPorRepeticion = (e: Ejercicio) => (SEGUNDOS[e.id] ?? 3.5) * (e.dosis.porLado ? 2 : 1)

/** Dosis orientativa en segundos, para comparar cualquier ejercicio en un circuito por tiempo. */
export function dosisEnSegundos(e: Ejercicio, etapa: 'primaria' | 'eso'): [number, number] {
  const [a, b] = e.dosis[etapa]
  const f = e.dosis.por === 'repeticiones' ? segundosPorRepeticion(e) : e.dosis.porLado ? 2 : 1
  return [Math.round(a * f), Math.round(b * f)]
}
/** Repeticiones que caben en un tiempo dado. */
export const repeticionesEn = (e: Ejercicio, segundos: number) => Math.max(1, Math.round(segundos / segundosPorRepeticion(e)))

/** «8 a 12 repeticiones por lado». */
export function textoDosis(e: Ejercicio, et: 'primaria' | 'eso'): string {
  const [a, b] = e.dosis[et]
  return `${a === b ? a : `${a} a ${b}`} ${e.dosis.por === 'tiempo' ? 's' : 'repeticiones'}${e.dosis.porLado ? ' por lado' : ''}`
}
