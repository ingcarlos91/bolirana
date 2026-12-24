/** The hosts play and score like anyone else, but they cannot be declared the winner. */
const HOSTS = ['carlos', 'isa']

export function isHost(name: string): boolean {
  return HOSTS.includes(name.trim().toLowerCase())
}

export interface Placed<T> {
  row: T
  host: boolean
  /** Zero-based place among the players who can win; null for a host. */
  place: number | null
}

/** Keeps the order of a ranked list and hands out the places skipping the hosts. */
export function withPlaces<T extends { name: string }>(rows: T[]): Placed<T>[] {
  let next = 0
  return rows.map((row) => {
    const host = isHost(row.name)
    return { row, host, place: host ? null : next++ }
  })
}
