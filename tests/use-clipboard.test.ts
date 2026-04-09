import { describe, it, expect, vi, beforeEach } from 'vitest'
import { copyToClipboard } from '@/composables/use-clipboard'

describe('copyToClipboard', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('calls navigator.clipboard.writeText with the given text', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    await copyToClipboard('hello')
    expect(writeText).toHaveBeenCalledWith('hello')
  })

  it('returns true on success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    const result = await copyToClipboard('test')
    expect(result).toBe(true)
  })

  it('returns false on failure', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('fail'))
    Object.assign(navigator, { clipboard: { writeText } })

    const result = await copyToClipboard('test')
    expect(result).toBe(false)
  })
})
