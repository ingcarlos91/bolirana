import { describe, expect, it } from 'vitest'
import { parsePoints, toggleSign } from './points'

describe('parsePoints', () => {
  it('accepts positive, zero and negative whole numbers', () => {
    expect(parsePoints('150')).toBe(150)
    expect(parsePoints('0')).toBe(0)
    expect(parsePoints('-50')).toBe(-50)
    expect(parsePoints(' -50 ')).toBe(-50)
  })

  it('rejects empty, partial and non-integer input', () => {
    expect(parsePoints('')).toBeNull()
    expect(parsePoints('-')).toBeNull()
    expect(parsePoints('12.5')).toBeNull()
    expect(parsePoints('abc')).toBeNull()
  })

  it('rejects values outside the stored range', () => {
    expect(parsePoints('100001')).toBeNull()
    expect(parsePoints('-100001')).toBeNull()
  })
})

describe('toggleSign', () => {
  it('adds and removes the minus sign', () => {
    expect(toggleSign('50')).toBe('-50')
    expect(toggleSign('-50')).toBe('50')
    expect(toggleSign('')).toBe('-')
    expect(toggleSign('-')).toBe('')
  })
})
