/** Cuatro decisiones antes de elegir ejercicios. Todas tienen un valor de partida y se pueden cambiar después. */
import '../../estilos/comienzo.css'
import { type CSSProperties, useState } from 'react'
import { CAP, CAPACIDADES, type CapacidadId } from '../../dominio/capacidades'
import { FORMATO, FORMATOS } from '../../dominio/circuitos/formatos'
import type { FormatoId } from '../../dominio/circuitos/tipos'
import { LIMITES } from '../../dominio/circuitos/operaciones'
import { EJ } from '../../dominio/ejercicios'
import { ETAPAS, type EtapaId } from '../../dominio/etapas'
import { MAT, type MaterialId } from '../../dominio/materiales'
import { crea, estado } from '../../estado/circuitos'
import { lista as enLista } from '../../nucleo/formato'
import { a, ve } from '../../nucleo/ruta'
import { Contador, Opcion, Segmento } from '../controles'
import { EligeMaterial } from '../Explorador'
import { Icono, Marca } from '../iconos'
import { Visor } from '../Visor'
import { Volver } from '../Volver'
import { Patron } from './Patron'

const MUESTRA: Record<CapacidadId, string> = {
  velocidad: 'skipping', resistencia: 'saltos-tijera', fuerza: 'sentadilla-balon', flexibilidad: 'estiramiento-pareja',
  movilidad: 'rotaciones-tronco', coordinacion: 'escalera-dentro-fuera', agilidad: 'patinador', equilibrio: 'estrella',
}

export function Comienzo({ consulta }: { consulta: URLSearchParams }) {
  // Quien ya ha diseñado un circuito en este equipo suele repetir curso, grupo y material.
  const ultimo = estado.lee().lista[0]
  const [capacidades, setCapacidades] = useState<CapacidadId[]>(() => (consulta.get('capacidades') ?? '').split(',').filter((x): x is CapacidadId => Object.hasOwn(CAP, x)))
  const [formato, setFormato] = useState<FormatoId>(() => (Object.hasOwn(FORMATO, consulta.get('formato') ?? '') ? (consulta.get('formato') as FormatoId) : 'estaciones'))
  const [etapa, setEtapa] = useState<EtapaId>(ultimo?.etapa ?? 'ciclo3')
  const [participantes, setParticipantes] = useState(ultimo?.participantes ?? 24)
  const [disponible, setDisponible] = useState(ultimo?.disponible ?? 40)
  const [material, setMaterial] = useState<MaterialId[] | null>(ultimo?.material ?? null)
  const f = FORMATO[formato]
  const ultima = capacidades.at(-1)
  const muestra = MUESTRA[ultima ?? 'fuerza']

  const empieza = () => {
    const c = crea({
      capacidades, formato, etapa, participantes, disponible, material, equipo: ultimo?.equipo ?? '',
      organizacion: f.organizacion, rondas: f.rondas, descansoRonda: f.descansoRonda, ...(ultimo ? { pista: ultimo.pista } : {}),
    })
    ve(a('laboratorio', c.id), { reemplaza: true })
  }

  return (
    <main id="contenido" tabIndex={-1} className="comienzo">
      <header className="lab-barra sobre-azul">
        <Volver soloIcono />
        <a className="lab-inicio" href="#/" aria-label="Ir al inicio" title="Ir al inicio"><Marca /></a>
        <h1>Nuevo circuito</h1>
        <a className="boton boton-linea boton-pequeno" href={a('ejemplos')}>Partir de un ejemplo</a>
      </header>

      <section className="comienzo-pista sobre-azul" aria-label="Así funciona el formato elegido">
        <Visor clip={muestra} ajustes={{ modo: 'pista', margen: 1.12, linea: CAP[EJ.get(muestra)!.capacidad].pintura, tapado: [70, 0, 214, 0] }} />
        <div>
          <h2>{f.nombre}</h2>
          <p>{f.como}</p>
          <Patron f={f} etapa={etapa} />
          <p className="menor">{f.cuando}</p>
        </div>
      </section>

      <form className="comienzo-datos" onSubmit={(e) => { e.preventDefault(); empieza() }}>
        <fieldset>
          <legend>¿Qué quieren trabajar?</legend>
          <p>Una capacidad o varias. Será el objetivo con el que se revise el circuito.</p>
          <div className="opciones">
            {CAPACIDADES.map((c) => (
              <Opcion key={c.id} marcada={capacidades.includes(c.id)} alCambiar={(v) => setCapacidades(v ? [...capacidades, c.id] : capacidades.filter((x) => x !== c.id))} style={{ '--c': c.tinta } as CSSProperties}>
                <i className="linea-capacidad" />{c.nombre}
              </Opcion>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>¿Cómo se organiza?</legend>
          <div className="formatos">
            {FORMATOS.map((x) => (
              <label key={x.id}>
                <input type="radio" name="formato" checked={formato === x.id} onChange={() => setFormato(x.id)} />
                <span><b>{x.nombre}</b>{x.resumen}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>¿Quiénes lo harán?</legend>
          <Segmento etiqueta="Etapa" valor={etapa} opciones={ETAPAS.map((x) => ({ id: x.id, nombre: x.corto }))} alCambiar={setEtapa} />
          <div className="comienzo-cantidades">
            <div className="campo"><span>Participantes</span><Contador etiqueta="Participantes" valor={participantes} min={LIMITES.participantes[0]} max={LIMITES.participantes[1]} alCambiar={setParticipantes} /></div>
            <div className="campo"><span>Tiempo de práctica</span><Contador etiqueta="Tiempo de práctica" valor={disponible} min={10} max={LIMITES.disponible[1]} paso={5} alCambiar={setDisponible} texto={(v) => `${v} min`} /></div>
          </div>
        </fieldset>

        <fieldset>
          <legend>¿Con qué material cuentan?</legend>
          <p>{material === null ? 'Si no lo indican, verán todos los ejercicios.' : material.length ? `Verán ejercicios sin material y con ${enLista(material.map((m) => MAT[m].plural.toLowerCase()))}.` : 'Solo verán ejercicios que no necesitan nada.'}</p>
          <EligeMaterial valor={material} alCambiar={setMaterial} />
          {material !== null && <button type="button" className="enlace" onClick={() => setMaterial(null)}>No indicarlo</button>}
        </fieldset>

        <div className="comienzo-pie">
          <button type="submit" className="boton boton-principal"><Icono nombre="crear" tamano={22} />Elegir los ejercicios</button>
        </div>
      </form>
    </main>
  )
}
