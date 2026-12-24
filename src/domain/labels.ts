import type { Game, Team } from './types'

export interface Slot {
  teamIndex: number
  memberIndex: number
  label: string
}

/** Label the bolirana machine uses for a throw slot: team number plus player letter, e.g. "2B". */
export function slotLabel(teamIndex: number, memberIndex: number): string {
  return `${teamIndex + 1}${String.fromCharCode(65 + memberIndex)}`
}

function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

/** Every slot a player holds in a game; two when the player repeats. */
export function playerSlots(teams: Team[], name: string): Slot[] {
  const slots: Slot[] = []
  teams.forEach((team, teamIndex) => {
    team.members.forEach((member, memberIndex) => {
      if (sameName(member.name, name)) slots.push({ teamIndex, memberIndex, label: slotLabel(teamIndex, memberIndex) })
    })
  })
  return slots
}

/** Distinct player names across games, alphabetical. */
export function knownPlayers(games: Game[]): string[] {
  const names = new Map<string, string>()
  for (const game of games) {
    for (const team of game.teams) {
      for (const member of team.members) {
        const key = member.name.trim().toLowerCase()
        if (!names.has(key)) names.set(key, member.name)
      }
    }
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, 'es'))
}

/** The players of one game, once each and in team order; repeated throws are not people. */
export function roster(teams: Team[]): string[] {
  return teams.flatMap((team) => team.members.filter((member) => !member.repeat).map((member) => member.name))
}
