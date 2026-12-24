import { describe, expect, it } from 'vitest'
import { gameWinner, playerStats, standings, teamTotals, winnerIndex } from './stats'
import type { Game, Team, Turn } from './types'

let seq = 0
function turn(team_index: number, player_name: string, points: number): Turn {
  seq += 1
  return {
    id: String(seq),
    game_id: 'g',
    team_index,
    player_name,
    points,
    created_at: new Date(2026, 0, 1, 0, 0, seq).toISOString(),
  }
}

describe('teamTotals', () => {
  it('adds the points of each team and returns zero for teams without turns', () => {
    expect(teamTotals(3, [turn(0, 'Ana', 100), turn(1, 'Marta', 50), turn(0, 'Luis', 30)])).toEqual([130, 50, 0])
  })
})

describe('winnerIndex', () => {
  it('is null while nobody has reached the target', () => {
    expect(winnerIndex(2, 500, [turn(0, 'Ana', 200), turn(1, 'Marta', 499)])).toBeNull()
  })

  it('is the first team to reach the target, even if another passes it later', () => {
    const turns = [turn(0, 'Ana', 300), turn(1, 'Marta', 500), turn(0, 'Luis', 900)]
    expect(winnerIndex(2, 500, turns)).toBe(1)
  })
})

describe('playerStats', () => {
  it('ranks players by average per turn, with total, turns and best turn', () => {
    const stats = playerStats([
      turn(0, 'Ana', 100),
      turn(1, 'Marta', 300),
      turn(0, 'Luis', 0),
      turn(1, 'Marta', 100),
      turn(0, 'Ana', 200),
    ])

    expect(stats).toEqual([
      { name: 'Marta', total: 400, turns: 2, average: 200, best: 300 },
      { name: 'Ana', total: 300, turns: 2, average: 150, best: 200 },
      { name: 'Luis', total: 0, turns: 1, average: 0, best: 0 },
    ])
  })

  it('does not favour a repeated player: more turns with the same average ties on average', () => {
    const stats = playerStats([turn(0, 'Ana', 100), turn(1, 'Marta', 100), turn(1, 'Marta', 100)])
    expect(stats.map((s) => s.average)).toEqual([100, 100])
  })
})

function game(id: string, teams: Team[], target_score: number, finished = false): Game {
  return { id, name: id, target_score, teams, finished_at: finished ? '2026-01-02T00:00:00Z' : null, created_at: '2026-01-01T00:00:00Z' }
}

function inGame(game_id: string, t: Turn): Turn {
  return { ...t, game_id }
}

const pairs: Team[] = [
  { name: 'Equipo 1', members: [{ name: 'Ana', repeat: false }, { name: 'Luis', repeat: false }] },
  { name: 'Equipo 2', members: [{ name: 'Marta', repeat: false }, { name: 'Marta', repeat: true }] },
]

describe('gameWinner', () => {
  it('is the team that reached the target', () => {
    expect(gameWinner(game('a', pairs, 300), [turn(1, 'Marta', 300)])).toBe(1)
  })

  it('is the leader when the game was finished by hand before the target', () => {
    expect(gameWinner(game('a', pairs, 5000, true), [turn(0, 'Ana', 10), turn(1, 'Marta', 5)])).toBe(0)
  })

  it('is null for a game still being played below the target', () => {
    expect(gameWinner(game('a', pairs, 5000), [turn(0, 'Ana', 10)])).toBeNull()
  })
})

describe('standings', () => {
  it('adds up each player across games, with games played and games won', () => {
    const games = [game('a', pairs, 300), game('b', pairs, 5000)]
    const turns = [
      inGame('a', turn(0, 'Ana', 100)),
      inGame('a', turn(1, 'Marta', 300)),
      inGame('b', turn(0, 'Ana', 50)),
      inGame('b', turn(0, 'Luis', 20)),
    ]

    expect(standings(games, turns)).toEqual([
      { name: 'Marta', total: 300, turns: 1, average: 300, best: 300, games: 1, wins: 1 },
      { name: 'Ana', total: 150, turns: 2, average: 75, best: 100, games: 2, wins: 0 },
      { name: 'Luis', total: 20, turns: 1, average: 20, best: 20, games: 1, wins: 0 },
    ])
  })

  it('counts a win once for a player who repeats on the winning team', () => {
    const result = standings([game('a', pairs, 100)], [inGame('a', turn(1, 'Marta', 100))])
    expect(result[0]).toMatchObject({ name: 'Marta', wins: 1 })
  })
})

describe('negative throws', () => {
  it('subtract from the team total', () => {
    expect(teamTotals(2, [turn(0, 'Ana', 100), turn(0, 'Ana', -30), turn(1, 'Marta', -50)])).toEqual([70, -50])
  })

  it('count in the player total and average, and the best throw can be negative', () => {
    const [ana, marta] = playerStats([turn(0, 'Ana', 100), turn(0, 'Ana', -30), turn(1, 'Marta', -50), turn(1, 'Marta', -10)])
    expect(ana).toMatchObject({ name: 'Ana', total: 70, average: 35, best: 100 })
    expect(marta).toMatchObject({ name: 'Marta', total: -60, average: -30, best: -10 })
  })
})
