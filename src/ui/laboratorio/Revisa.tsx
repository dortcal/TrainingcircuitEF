import type { Circuito } from '../../dominio/circuitos/tipos'
export default function Revisa({ c }: { c: Circuito }) { return <p>{c.id}</p> }
