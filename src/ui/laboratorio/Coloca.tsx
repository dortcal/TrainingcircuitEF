import type { Circuito } from '../../dominio/circuitos/tipos'
export default function Coloca({ c }: { c: Circuito }) { return <p>{c.id}</p> }
