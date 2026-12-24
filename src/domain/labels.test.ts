import { describe, expect, it } from 'vitest'
import { knownPlayers, roster, playerSlots, slotLabel } from './labels'
import type { Game, Team } from './types'

const teams: Team[] = [
  { name: 'Equipo 1', members: [{ name: 'Ana', repeat: false }, { name: 'Luis', repeat: false }, { name: 'Tito', repeat: false }] },
  { name: 'Equipo 2', members: [{ name: 'Marta', repeat: false }, { name: 'Juan', repeat: false }, { name: 'Marta', repeat: true }] },
]

function game(id: string, t: Team[]): Game {
  return { id, name: id, target_score: 100, teams: t, finished_at: null, created_at: '2026-01-01T00:00:00Z' }
}

describe('slotLabel', () => {
  it('is the team number followed by the player letter, as the machine shows it', () => {
    expect(slotLabel(0, 0)).toBe('1A')
    expect(slotLabel(1, 2)).toBe('2C')
  })
})

describe('playerSlots', () => {
  it('finds the slot of a player in a game', () => {
    expect(playerSlots(teams, 'Luis')).toEqual([{ teamIndex: 0, memberIndex: 1, label: '1B' }])
  })

  it('returns both slots for a player who repeats', () => {
    expect(playerSlots(teams, 'Marta').map((s) => s.label)).toEqual(['2A', '2C'])
  })

  it('matches the name ignoring case and returns nothing for a stranger', () => {
    expect(playerSlots(teams, 'ana').map((s) => s.label)).toEqual(['1A'])
    expect(playerSlots(teams, 'Pedro')).toEqual([])
  })
})

describe('knownPlayers', () => {
  it('lists every distinct player across games in alphabetical order', () => {
    const other: Team[] = [{ name: 'Equipo 1', members: [{ name: 'Zoe', repeat: false }, { name: 'Ana', repeat: false }] }]
    expect(knownPlayers([game('a', teams), game('b', other)])).toEqual(['Ana', 'Juan', 'Luis', 'Marta', 'Tito', 'Zoe'])
  })
})

describe('roster', () => {
  it('lists each player of a game once, in team order, without the repeated throws', () => {
    expect(roster(teams)).toEqual(['Ana', 'Luis', 'Tito', 'Marta', 'Juan'])
  })
})
