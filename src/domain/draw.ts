import type { Team } from './types'

/** Splits free text into player names: one per line or comma separated. */
export function parseNames(text: string): string[] {
  return text
    .split(/[\n,]/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0)
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * Randomly splits players into teams. When the players do not divide evenly,
 * each short team gets one of its own players a second time (a "repeat" slot)
 * so that every team throws the same number of times per round.
 */
export function drawTeams(names: string[], teamCount: number, random: () => number = Math.random): Team[] {
  if (!Number.isInteger(teamCount) || teamCount < 2) throw new Error('Se necesitan al menos 2 equipos')
  if (names.length < teamCount) throw new Error('Hay más equipos que jugadores')

  const seen = new Set<string>()
  for (const name of names) {
    const key = name.toLowerCase()
    if (seen.has(key)) throw new Error(`Nombre repetido: ${name}`)
    seen.add(key)
  }

  const teams: Team[] = Array.from({ length: teamCount }, (_, i) => ({ name: `Equipo ${i + 1}`, members: [] }))
  shuffle(names, random).forEach((name, i) => {
    teams[i % teamCount].members.push({ name, repeat: false })
  })

  const size = Math.ceil(names.length / teamCount)
  for (const team of teams) {
    const own = team.members.map((m) => m.name)
    while (team.members.length < size) {
      team.members.push({ name: own[Math.floor(random() * own.length)], repeat: true })
    }
  }
  return teams
}
