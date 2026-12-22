import { useMemo } from 'react'
import type { PropsPagina } from '../../App'
import { CAP, type CapacidadId, SUB, type SubId } from '../../dominio/capacidades'
import { type Ejercicio, EJERCICIOS, type Espacio, ESPACIOS, type Filtro } from '../../dominio/ejercicios'
import { ETAPA, type EtapaId } from '../../dominio/etapas'
import { MAT, type MaterialId } from '../../dominio/materiales'
import { MUS, type MusculoId } from '../../dominio/musculos'
import { a, consulta } from '../../nucleo/ruta'
import { Explorador, PieFigura } from '../Explorador'
import { Figura } from '../Figura'
import { Pie } from '../marco'

/** Los filtros viven en la dirección: al volver de una ficha, o al compartir el enlace, la búsqueda sigue ahí. */
function deConsulta(q: URLSearchParams): Filtro {
  const uno = <T extends string>(k: string, tabla: object) => { const v = q.get(k); return v && Object.hasOwn(tabla, v) ? (v as T) : undefined }
  const n = (k: string, max: number) => { const v = Number(q.get(k)); return v >= 1 && v <= max ? v : undefined }
  const disponible = q.get('disponible')
  return {
    texto: q.get('texto') || undefined,
    capacidad: uno<CapacidadId>('capacidad', CAP), sub: uno<SubId>('sub', SUB), musculo: uno<MusculoId>('musculo', MUS),
    disponible: disponible === null ? undefined : (disponible.split(',').filter((x) => Object.hasOwn(MAT, x)) as MaterialId[]),
    nivel: n('nivel', 3) as 1 | 2 | 3 | undefined, etapa: uno<EtapaId>('etapa', ETAPA), espacio: uno<Espacio>('espacio', ESPACIOS), personas: n('personas', 2) as 1 | 2 | undefined,
  }
}
const CLAVES = ['texto', 'capacidad', 'sub', 'musculo', 'disponible', 'nivel', 'etapa', 'espacio', 'personas'] as const

export default function Biblioteca({ ruta }: PropsPagina) {
  const filtro = useMemo(() => deConsulta(ruta.consulta), [ruta])
  const cambia = (f: Filtro) => consulta(Object.fromEntries(CLAVES.map((k) => {
    const v = f[k]
    return [k, v === undefined ? undefined : Array.isArray(v) ? v.join(',') || 'nada' : String(v)]
  })))
  return (
    <>
      <div className="pagina">
        <Explorador
          filtro={filtro} alCambiar={cambia} tarjeta={(e) => <Tarjeta e={e} />}
          cabecera={<div><h1>Biblioteca</h1><p>{EJERCICIOS.length} ejercicios en movimiento. Abre uno para aprender la técnica, ver qué músculos trabajan y adaptarlo.</p></div>}
        />
      </div>
      <Pie />
    </>
  )
}

const Tarjeta = ({ e }: { e: Ejercicio }) => (
  <a className="tarjeta" href={a('ejercicio', e.id)} style={{ '--c': CAP[e.capacidad].tinta } as React.CSSProperties}>
    <Figura e={e} />
    <b>{e.nombre}</b>
    <PieFigura e={e} />
  </a>
)
