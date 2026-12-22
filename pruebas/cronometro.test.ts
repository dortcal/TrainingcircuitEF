import { expect, test } from 'vitest'
import { Cronometro } from '../src/nucleo/cronometro'

const TRAMOS = [{ segundos: 10 }, { segundos: 30 }, { segundos: 20, abierto: true }, { segundos: 5 }]
function monta(inicio = {}) {
  let t = 1000
  const c = new Cronometro(TRAMOS, () => t, inicio)
  return { c, pasa: (s: number) => { t += s * 1000 } }
}

test('no avanza hasta que se pone en marcha', () => {
  const { c, pasa } = monta()
  pasa(50)
  expect(c.lee()).toEqual({ paso: 0, lleva: 0, anda: false, fin: false })
})
test('el tiempo que sobra en un tramo pasa al siguiente', () => {
  const { c, pasa } = monta()
  c.sigue()
  pasa(12.4)
  expect(c.lee()).toMatchObject({ paso: 1, lleva: 2400 })
  pasa(1)
  expect(c.lee()).toMatchObject({ paso: 1, lleva: 3400 })
})
test('si el dispositivo se duerme, al volver está donde debe', () => {
  const { c, pasa } = monta()
  c.sigue()
  pasa(500)
  // Los tramos abiertos esperan a que alguien los termine.
  expect(c.lee()).toMatchObject({ paso: 2, anda: true, fin: false })
})
test('la pausa conserva el tiempo y el anterior funciona como en un reproductor', () => {
  const { c, pasa } = monta()
  c.sigue()
  pasa(15)
  c.para()
  pasa(100)
  expect(c.lee()).toMatchObject({ paso: 1, lleva: 5000, anda: false })
  c.anterior()
  expect(c.lee()).toMatchObject({ paso: 1, lleva: 0 })
  c.anterior()
  expect(c.lee()).toMatchObject({ paso: 0, lleva: 0 })
})
test('termina una sola vez y se puede volver atrás desde el final', () => {
  const { c, pasa } = monta({ paso: 3 })
  c.sigue()
  pasa(9)
  expect(c.lee()).toMatchObject({ fin: true, anda: false })
  expect(c.restante()).toBe(0)
  c.anterior()
  expect(c.lee()).toMatchObject({ paso: 3, fin: false, lleva: 0 })
})
test('se puede retomar donde se dejó', () => {
  const { c, pasa } = monta({ paso: 1, lleva: 12000 })
  expect(c.restante()).toBe(18 + 20 + 5)
  c.sigue()
  pasa(18)
  expect(c.lee()).toMatchObject({ paso: 2 })
})
