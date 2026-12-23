import { describe, expect, it } from 'vitest'
import { drawTeams, parseNames } from './draw'

/** Deterministic generator so the shuffle is reproducible. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

describe('parseNames', () => {
  it('splits on new lines and commas, trims, and drops blanks', () => {
    expect(parseNames(' Ana \nLuis, Marta\n\n ,Pedro')).toEqual(['Ana', 'Luis', 'Marta', 'Pedro'])
  })
})

describe('drawTeams', () => {
  it('splits players evenly with nobody repeated when the count divides', () => {
    const teams = drawTeams(['Ana', 'Luis', 'Marta', 'Pedro', 'Sara', 'Tito'], 2, seeded(1))

    expect(teams.map((t) => t.name)).toEqual(['Equipo 1', 'Equipo 2'])
    expect(teams.map((t) => t.members.length)).toEqual([3, 3])
    expect(teams.flatMap((t) => t.members).every((m) => !m.repeat)).toBe(true)
    expect(teams.flatMap((t) => t.members.map((m) => m.name)).sort()).toEqual(
      ['Ana', 'Luis', 'Marta', 'Pedro', 'Sara', 'Tito'],
    )
  })

  it('gives short teams a repeated teammate so every team throws the same number of times', () => {
    const names = ['Ana', 'Luis', 'Marta', 'Pedro', 'Sara', 'Tito', 'Juan']
    const teams = drawTeams(names, 3, seeded(7))

    expect(teams.map((t) => t.members.length)).toEqual([3, 3, 3])
    const repeats = teams.flatMap((t) => t.members.filter((m) => m.repeat))
    expect(repeats).toHaveLength(2)
    for (const team of teams) {
      const own = team.members.filter((m) => !m.repeat).map((m) => m.name)
      for (const m of team.members.filter((x) => x.repeat)) expect(own).toContain(m.name)
    }
    const real = teams.flatMap((t) => t.members.filter((m) => !m.repeat).map((m) => m.name))
    expect(real.sort()).toEqual([...names].sort())
  })

  it('produces a different order for a different random source', () => {
    const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
    const a = JSON.stringify(drawTeams(names, 2, seeded(1)))
    const b = JSON.stringify(drawTeams(names, 2, seeded(99)))
    expect(a).not.toEqual(b)
  })

  it('rejects fewer than two teams', () => {
    expect(() => drawTeams(['Ana', 'Luis'], 1)).toThrow('Se necesitan al menos 2 equipos')
  })

  it('rejects more teams than players', () => {
    expect(() => drawTeams(['Ana', 'Luis'], 3)).toThrow('Hay más equipos que jugadores')
  })

  it('rejects duplicated names, ignoring case', () => {
    expect(() => drawTeams(['Ana', 'ana', 'Luis'], 2)).toThrow('Nombre repetido: ana')
  })
})
