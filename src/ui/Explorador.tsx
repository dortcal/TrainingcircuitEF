/** Biblioteca con sus filtros. La usan la pantalla de biblioteca y el laboratorio, cada una con su acción. */
import '../estilos/explorador.css'
import { type CSSProperties, type ReactNode, useDeferredValue, useMemo, useState } from 'react'
import { CAP, CAPACIDADES, type CapacidadId, type SubId } from '../dominio/capacidades'
import { type Ejercicio, EJERCICIOS, type Espacio, ESPACIOS, type Filtro, filtra, materialDe, NIVELES } from '../dominio/ejercicios'
import { ETAPA, ETAPAS, type EtapaId } from '../dominio/etapas'
import { esMaterial, MAT, MATERIALES, type MaterialId } from '../dominio/materiales'
import { MUSCULOS, type MusculoId, REGIONES } from '../dominio/musculos'
import { plural } from '../nucleo/formato'
import { clase, Dialogo, Opcion } from './controles'
import { Icono, IconoMaterial } from './iconos'

export function Explorador({ filtro: f, alCambiar, tarjeta, compacto, cabecera }: {
  filtro: Filtro
  alCambiar: (f: Filtro) => void
  tarjeta: (e: Ejercicio) => ReactNode
  compacto?: boolean
  cabecera?: ReactNode
}) {
  const [material, setMaterial] = useState(false)
  const pone = (cambio: Partial<Filtro>) => alCambiar({ ...f, ...cambio })
  const tardio = useDeferredValue(f)
  const l = useMemo(() => filtra(tardio), [tardio])
  const activos = Object.entries(f).filter(([k, v]) => v !== undefined && v !== '' && !(k === 'sub' && !f.capacidad)).length
  // Al elegir capacidad se ordena por la que cada ejercicio trabaja sobre todo.
  const ordenados = useMemo(() => (tardio.capacidad ? [...l].sort((a, b) => Number(b.capacidad === tardio.capacidad) - Number(a.capacidad === tardio.capacidad)) : l), [l])
  const grupos: [CapacidadId | null, Ejercicio[]][] = activos ? [[null, ordenados]] : CAPACIDADES.map((c) => [c.id, EJERCICIOS.filter((e) => e.capacidad === c.id)])

  return (
    <div className={clase('explorador', compacto && 'explorador-compacto')}>
      <div className="explorador-filtros">
        <div className="explorador-arriba">
          {cabecera}
          <label className="buscador">
            <span className="solo-lector">Buscar un ejercicio</span>
            <Icono nombre="buscar" />
            <input type="search" value={f.texto ?? ''} placeholder="Busca: sentadilla, comba, equilibrio…" onChange={(e) => pone({ texto: e.target.value || undefined })} />
          </label>
        </div>

        <fieldset className="calles">
          <legend className="solo-lector">Capacidad física</legend>
          {CAPACIDADES.map((c) => (
            <label key={c.id} style={{ '--c': c.tinta } as CSSProperties}>
              <input type="checkbox" checked={f.capacidad === c.id} onChange={() => pone({ capacidad: f.capacidad === c.id ? undefined : c.id, sub: undefined })} />
              <span>{c.nombre}</span>
            </label>
          ))}
        </fieldset>

        <div className="selectores">
          {f.capacidad && (
            <Selector etiqueta="Tipo" valor={f.sub} alCambiar={(v) => pone({ sub: v as SubId })} todos="Todos">
              {CAP[f.capacidad].sub.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </Selector>
          )}
          <button type="button" className={clase('selector', f.disponible && 'selector-activo')} onClick={() => setMaterial(true)}>
            <span>Material</span>
            <b>{!f.disponible ? 'Cualquiera' : !f.disponible.length ? 'Sin material' : f.disponible.length === 1 ? MAT[f.disponible[0]].nombre : `${f.disponible.length} elegidos`}</b>
          </button>
          <Selector etiqueta="Músculo" valor={f.musculo} alCambiar={(v) => pone({ musculo: v as MusculoId })} todos="Todos">
            {REGIONES.map((r) => <optgroup key={r.id} label={r.nombre}>{MUSCULOS.filter((m) => m.region === r.id).map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}</optgroup>)}
          </Selector>
          <Selector etiqueta="Dificultad" valor={f.nivel} alCambiar={(v) => pone({ nivel: v ? (Number(v) as 1 | 2 | 3) : undefined })} todos="Todas">
            {([1, 2, 3] as const).map((n) => <option key={n} value={n}>{NIVELES[n]}</option>)}
          </Selector>
          <Selector etiqueta="Etapa" valor={f.etapa} alCambiar={(v) => pone({ etapa: v as EtapaId })} todos="Todas">
            {ETAPAS.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </Selector>
          <Selector etiqueta="Espacio" valor={f.espacio} alCambiar={(v) => pone({ espacio: v as Espacio })} todos="Cualquiera">
            {(Object.keys(ESPACIOS) as Espacio[]).slice(0, 2).map((x) => <option key={x} value={x}>{x === 'pequeno' ? 'Cabe en 2,5 m' : 'Cabe en 6 m'}</option>)}
          </Selector>
          <Selector etiqueta="Personas" valor={f.personas} alCambiar={(v) => pone({ personas: v ? (Number(v) as 1 | 2) : undefined })} todos="Todas">
            <option value={1}>Individual</option>
            <option value={2}>En pareja</option>
          </Selector>
        </div>
      </div>

      <p className="explorador-cuenta" role="status">
        <span><b>{plural(l.length, 'ejercicio')}</b>{f.etapa && ` para ${ETAPA[f.etapa].corto}`}</span>
        {activos > 0 && <button type="button" className="enlace" onClick={() => alCambiar({})}>Quitar filtros</button>}
      </p>

      {!l.length ? (
        <div className="explorador-vacio">
          <h2>Ningún ejercicio cumple todo eso a la vez</h2>
          <p>Quita algún filtro o prueba con otra palabra. Si buscas por material, incluye también el que tengas parecido.</p>
          <button type="button" className="boton boton-principal" onClick={() => alCambiar({})}>Quitar filtros</button>
        </div>
      ) : grupos.map(([c, g]) => (
        <section key={c ?? 'lista'} className="grupo" style={c ? ({ '--c': CAP[c].tinta } as CSSProperties) : undefined}>
          {c && <h2>{CAP[c].nombre}</h2>}
          <ul className="rejilla">{g.map((e) => <li key={e.id}>{tarjeta(e)}</li>)}</ul>
        </section>
      ))}

      <Dialogo
        abierto={material} alCerrar={() => setMaterial(false)} titulo="¿Qué material tienen?"
        pie={<><button type="button" className="boton boton-suave" onClick={() => { pone({ disponible: undefined }); setMaterial(false) }}>Mostrar todos</button><button type="button" className="boton boton-principal" onClick={() => setMaterial(false)}>Ver {plural(l.length, 'ejercicio')}</button></>}
      >
        <p style={{ marginBottom: 16 }}>Se verán los ejercicios que se pueden hacer con lo que marques y también los que no necesitan nada.</p>
        <EligeMaterial valor={f.disponible ?? null} alCambiar={(v) => pone({ disponible: v })} />
      </Dialogo>
    </div>
  )
}

/** Material disponible en el centro. `null` es «no lo he indicado». */
export function EligeMaterial({ valor, alCambiar }: { valor: MaterialId[] | null; alCambiar: (v: MaterialId[]) => void }) {
  return (
    <div className="opciones">
      <Opcion marcada={!!valor && !valor.length} alCambiar={() => alCambiar([])}>Sin material</Opcion>
      {MATERIALES.filter((m) => esMaterial(m.id)).map((m) => (
        <Opcion key={m.id} marcada={!!valor?.includes(m.id)} alCambiar={(v) => alCambiar(v ? [...(valor ?? []), m.id] : (valor ?? []).filter((x) => x !== m.id))}>
          <IconoMaterial id={m.id} tamano={22} />{m.plural}
        </Opcion>
      ))}
    </div>
  )
}

function Selector({ etiqueta, valor, alCambiar, todos, children }: { etiqueta: string; valor: string | number | undefined; alCambiar: (v: string | undefined) => void; todos: string; children: ReactNode }) {
  return (
    <label className={clase('selector', valor !== undefined && 'selector-activo')}>
      <span>{etiqueta}</span>
      <select value={valor ?? ''} onChange={(e) => alCambiar(e.target.value || undefined)}>
        <option value="">{todos}</option>
        {children}
      </select>
    </label>
  )
}

/** Tres barras: una, dos o tres pintadas según la dificultad técnica. */
export const Nivel = ({ n }: { n: 1 | 2 | 3 }) => (
  <span className="nivel" title={`Dificultad: ${NIVELES[n].toLowerCase()}`}><span className="solo-lector">Dificultad {NIVELES[n].toLowerCase()}</span>{[1, 2, 3].map((x) => <i key={x} className={x <= n ? 'nivel-si' : undefined} />)}</span>
)

export function PieFigura({ e }: { e: Ejercicio }) {
  const m = materialDe(e)
  return (
    <span className="pie-figura">
      <Nivel n={e.nivel} />
      {e.personas === 2 && <span title="En pareja"><Icono nombre="personas" tamano={20} /><span className="solo-lector">En pareja</span></span>}
      {m.map((x) => <span key={x.id} title={MAT[x.id].nombre}><IconoMaterial id={x.id} tamano={20} /><span className="solo-lector">{MAT[x.id].nombre}</span></span>)}
      {!m.length && <span>Sin material</span>}
    </span>
  )
}
