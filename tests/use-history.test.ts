import { describe, it, expect, beforeEach } from 'vitest'
import {
  addHistoryEntry,
  getHistory,
  clearHistory,
  type HistoryEntry,
} from '@/composables/use-history'

const STORAGE_KEY = 'my-toolkit:random-string-history'

describe('use-history', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns empty array when no history exists', () => {
    expect(getHistory()).toEqual([])
  })

  it('adds an entry to history', () => {
    addHistoryEntry({ value: 'abc123', mode: 'custom' })
    const history = getHistory()
    expect(history).toHaveLength(1)
    expect(history[0].value).toBe('abc123')
    expect(history[0].mode).toBe('custom')
    expect(history[0].id).toBeDefined()
    expect(history[0].timestamp).toBeDefined()
  })

  it('stores history in localStorage', () => {
    addHistoryEntry({ value: 'test', mode: 'hex' })
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(stored).toHaveLength(1)
    expect(stored[0].value).toBe('test')
  })

  it('newest entries appear first', () => {
    addHistoryEntry({ value: 'first', mode: 'custom' })
    addHistoryEntry({ value: 'second', mode: 'base64' })
    const history = getHistory()
    expect(history[0].value).toBe('second')
    expect(history[1].value).toBe('first')
  })

  it('limits history to 50 entries', () => {
    for (let i = 0; i < 55; i++) {
      addHistoryEntry({ value: `entry-${i}`, mode: 'custom' })
    }
    const history = getHistory()
    expect(history).toHaveLength(50)
    expect(history[0].value).toBe('entry-54')
  })

  it('clears all history', () => {
    addHistoryEntry({ value: 'test', mode: 'uuid' })
    clearHistory()
    expect(getHistory()).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
})
