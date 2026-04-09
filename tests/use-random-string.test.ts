import { describe, it, expect } from 'vitest'
import {
  generateCustom,
  generateBase64,
  generateHex,
  generateUUID,
  generateBatch,
  type GenerateMode,
} from '@/composables/use-random-string'

describe('generateCustom', () => {
  it('generates a string of the specified length', () => {
    const result = generateCustom({ length: 16, uppercase: true, lowercase: true, digits: true, special: false })
    expect(result).toHaveLength(16)
  })

  it('only contains uppercase letters when only uppercase is selected', () => {
    const result = generateCustom({ length: 100, uppercase: true, lowercase: false, digits: false, special: false })
    expect(result).toMatch(/^[A-Z]+$/)
  })

  it('only contains lowercase letters when only lowercase is selected', () => {
    const result = generateCustom({ length: 100, uppercase: false, lowercase: true, digits: false, special: false })
    expect(result).toMatch(/^[a-z]+$/)
  })

  it('only contains digits when only digits is selected', () => {
    const result = generateCustom({ length: 100, uppercase: false, lowercase: false, digits: true, special: false })
    expect(result).toMatch(/^[0-9]+$/)
  })

  it('only contains special characters when only special is selected', () => {
    const result = generateCustom({ length: 100, uppercase: false, lowercase: false, digits: false, special: true })
    expect(result).toMatch(/^[^a-zA-Z0-9]+$/)
  })

  it('contains mixed characters when all options are selected', () => {
    const result = generateCustom({ length: 200, uppercase: true, lowercase: true, digits: true, special: true })
    expect(result).toMatch(/[A-Z]/)
    expect(result).toMatch(/[a-z]/)
    expect(result).toMatch(/[0-9]/)
  })

  it('throws when no character set is selected', () => {
    expect(() => generateCustom({ length: 10, uppercase: false, lowercase: false, digits: false, special: false }))
      .toThrow()
  })

  it('respects minimum length of 1', () => {
    const result = generateCustom({ length: 1, uppercase: true, lowercase: false, digits: false, special: false })
    expect(result).toHaveLength(1)
  })
})

describe('generateBase64', () => {
  it('generates a base64 string of the specified length', () => {
    const result = generateBase64(32)
    expect(result).toHaveLength(32)
  })

  it('only contains valid base64 characters', () => {
    const result = generateBase64(100)
    expect(result).toMatch(/^[A-Za-z0-9+/=]+$/)
  })
})

describe('generateHex', () => {
  it('generates a hex string of the specified length', () => {
    const result = generateHex(32)
    expect(result).toHaveLength(32)
  })

  it('only contains valid hex characters', () => {
    const result = generateHex(100)
    expect(result).toMatch(/^[0-9a-f]+$/)
  })
})

describe('generateUUID', () => {
  it('generates a valid UUID v4 format', () => {
    const result = generateUUID()
    expect(result).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('generates unique UUIDs', () => {
    const uuid1 = generateUUID()
    const uuid2 = generateUUID()
    expect(uuid1).not.toBe(uuid2)
  })
})

describe('generateBatch', () => {
  it('generates the specified number of strings', () => {
    const results = generateBatch('hex', { length: 16 }, 5)
    expect(results).toHaveLength(5)
  })

  it('each string in the batch is unique', () => {
    const results = generateBatch('custom', { length: 32, uppercase: true, lowercase: true, digits: true, special: false }, 10)
    const unique = new Set(results)
    expect(unique.size).toBe(10)
  })

  it('works with UUID mode (ignores length)', () => {
    const results = generateBatch('uuid', {}, 3)
    expect(results).toHaveLength(3)
    results.forEach((uuid) => {
      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    })
  })
})
