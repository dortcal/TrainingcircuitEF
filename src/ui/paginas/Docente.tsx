/** Zona docente: exámenes tipo test y su corrección con la cámara. Hasta escribir la contraseña no hay nada que enseñar. */
import '../../estilos/docente.css'
import { useEffect } from 'react'
import type { PropsPagina } from '../../App'
import { delBanco, recibe, useZona } from '../../estado/docente'
import { a, ve } from '../../nucleo/ruta'
import { deEnlace } from '../../persistencia/examenes'
import { avisa } from '../controles'
import { Camara } from '../docente/Camara'
import { Entrada } from '../docente/Entrada'
import { FichaExamen } from '../docente/FichaExamen'
import { Lista } from '../docente/Lista'
import { tituloDe } from '../docente/textos'

export default function Docente({ ruta }: PropsPagina) {
  const zona = useZona()
  const [donde = '', dato] = ruta.partes
  if (!zona) return <Entrada trae={donde === 'traer'} />
  if (donde === 'camara') return <Camara />
  if (donde === 'traer') return <Trae datos={dato ?? ''} />
  const e = donde ? zona.examenes.find((x) => String(x.codigo) === donde) : undefined
  if (e) return <FichaExamen key={e.codigo} e={e} apartado={dato} />
  return <Lista zona={zona} falta={!!donde} />
}

/** Un examen que llega en un enlace, casi siempre desde el código QR de su plantilla. */
function Trae({ datos }: { datos: string }) {
  const zona = useZona()!
  useEffect(() => {
    let vive = true
    void deEnlace(zona.llave, datos, delBanco).then((e) => {
      if (!vive) return
      if (!e) {
        avisa('Ese enlace está incompleto o es de otra versión de la aplicación.')
        return ve(a('docente'), { reemplaza: true })
      }
      const { choques } = recibe([e])
      avisa(choques.length ? 'En este dispositivo ya hay otro examen distinto con el mismo código. Bórralo antes de traer este.' : `«${tituloDe(e)}» ya está en este dispositivo.`)
      ve(a('docente', String(e.codigo), ...(choques.length ? [] : ['resultados'])), { reemplaza: true })
    })
    return () => { vive = false }
    // solo al llegar: guardar el examen cambia la zona
  }, [datos])
  return <div className="cargando" role="status"><div className="vuelta" /><span className="solo-lector">Abriendo el examen</span></div>
}
