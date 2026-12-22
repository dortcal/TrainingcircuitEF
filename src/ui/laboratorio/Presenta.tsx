import type { Circuito } from '../../dominio/circuitos/tipos'
export default function Presenta({ c }: { c: Circuito }) { return <p>{c.id}</p> }
