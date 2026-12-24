/** Largest absolute value the database accepts for one throw. */
export const MAX_POINTS = 100000

/** Whole number typed by the scorer, negative allowed; null when it is not valid. */
export function parsePoints(text: string): number | null {
  const trimmed = text.trim()
  if (!/^-?\d+$/.test(trimmed)) return null
  const value = Number(trimmed)
  return Math.abs(value) <= MAX_POINTS ? value : null
}

/** Flips the sign of what is typed; phone number pads have no minus key. */
export function toggleSign(text: string): string {
  const trimmed = text.trim()
  return trimmed.startsWith('-') ? trimmed.slice(1) : `-${trimmed}`
}
