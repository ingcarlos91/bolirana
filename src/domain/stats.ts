import type { Game, Turn } from './types'

export interface PlayerStat {
  name: string
  total: number
  turns: number
  average: number
  best: number
}

function chronological(turns: Turn[]): Turn[] {
  return [...turns].sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function teamTotals(teamCount: number, turns: Turn[]): number[] {
  const totals = Array.from({ length: teamCount }, () => 0)
  for (const t of turns) {
    if (t.team_index < teamCount) totals[t.team_index] += t.points
  }
  return totals
}

/** Index of the first team whose running total reached the target, or null. */
export function winnerIndex(teamCount: number, target: number, turns: Turn[]): number | null {
  const totals = Array.from({ length: teamCount }, () => 0)
  for (const t of chronological(turns)) {
    if (t.team_index >= teamCount) continue
    totals[t.team_index] += t.points
    if (totals[t.team_index] >= target) return t.team_index
  }
  return null
}

/**
 * Per-player figures, best first. Ranked by average per turn so that a player
 * who throws twice per round (a repeat slot) is not favoured.
 */
export function playerStats(turns: Turn[]): PlayerStat[] {
  const byName = new Map<string, PlayerStat>()
  for (const t of turns) {
    const stat = byName.get(t.player_name) ?? { name: t.player_name, total: 0, turns: 0, average: 0, best: t.points }
    stat.total += t.points
    stat.turns += 1
    stat.best = Math.max(stat.best, t.points)
    byName.set(t.player_name, stat)
  }
  const stats = [...byName.values()]
  for (const stat of stats) stat.average = Math.round((stat.total / stat.turns) * 10) / 10
  return stats.sort((a, b) => b.average - a.average || b.total - a.total || a.name.localeCompare(b.name))
}

/**
 * Winning team of a game: the first to reach the target, or the leader when
 * the game was finished by hand. Null while the game is still open.
 */
export function gameWinner(game: Game, turns: Turn[]): number | null {
  const reached = winnerIndex(game.teams.length, game.target_score, turns)
  if (reached !== null) return reached
  if (game.finished_at === null || turns.length === 0) return null
  const totals = teamTotals(game.teams.length, turns)
  return totals.indexOf(Math.max(...totals))
}

export interface Standing extends PlayerStat {
  /** Games in which the player has at least one recorded turn. */
  games: number
  /** Games won by a team the player was on. */
  wins: number
}

/** All-time table across games, highest total first. */
export function standings(games: Game[], turns: Turn[]): Standing[] {
  const turnsByGame = new Map<string, Turn[]>()
  for (const t of turns) {
    const list = turnsByGame.get(t.game_id) ?? []
    list.push(t)
    turnsByGame.set(t.game_id, list)
  }

  const played = new Map<string, Set<string>>()
  for (const t of turns) {
    const set = played.get(t.player_name) ?? new Set<string>()
    set.add(t.game_id)
    played.set(t.player_name, set)
  }

  const wins = new Map<string, number>()
  for (const game of games) {
    const winner = gameWinner(game, turnsByGame.get(game.id) ?? [])
    if (winner === null) continue
    for (const name of new Set(game.teams[winner].members.map((m) => m.name))) {
      wins.set(name, (wins.get(name) ?? 0) + 1)
    }
  }

  return playerStats(turns)
    .map((stat) => ({ ...stat, games: played.get(stat.name)?.size ?? 0, wins: wins.get(stat.name) ?? 0 }))
    .sort((a, b) => b.total - a.total || b.average - a.average || a.name.localeCompare(b.name))
}
