import type { ReactNode } from 'react'
import { a } from '../../nucleo/ruta'

export const SinEstaciones = ({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) => (
  <div className="pagina">
    <h1>{titulo}</h1>
    <p style={{ margin: '14px 0 24px', maxWidth: '56ch' }}>{children}</p>
    <p><a className="boton boton-principal" href={a('laboratorio', id)}>Elegir ejercicios</a></p>
  </div>
)
