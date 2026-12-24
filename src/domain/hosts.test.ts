import { describe, expect, it } from 'vitest'
import { isHost, withPlaces } from './hosts'

describe('isHost', () => {
  it('matches the hosts by their exact names, ignoring case and outer spaces', () => {
    expect(isHost('Carlos')).toBe(true)
    expect(isHost('Isa')).toBe(true)
    expect(isHost(' carlos ')).toBe(true)
  })

  it('does not match other players, including longer names', () => {
    expect(isHost('Carlos Andres')).toBe(false)
    expect(isHost('Isabel')).toBe(false)
    expect(isHost('Luis')).toBe(false)
  })
})

describe('withPlaces', () => {
  const rows = (...names: string[]) => names.map((name) => ({ name }))

  it('gives first place to the next player when a host leads', () => {
    expect(withPlaces(rows('Carlos', 'Luis', 'Isa', 'Marta'))).toEqual([
      { row: { name: 'Carlos' }, host: true, place: null },
      { row: { name: 'Luis' }, host: false, place: 0 },
      { row: { name: 'Isa' }, host: true, place: null },
      { row: { name: 'Marta' }, host: false, place: 1 },
    ])
  })

  it('numbers everyone in order when there are no hosts', () => {
    expect(withPlaces(rows('Luis', 'Marta')).map((r) => r.place)).toEqual([0, 1])
  })

  it('gives nobody a place when only hosts played', () => {
    expect(withPlaces(rows('Isa', 'Carlos')).map((r) => r.place)).toEqual([null, null])
  })
})
