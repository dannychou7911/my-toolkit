export interface HistoryEntry {
  id: string
  value: string
  mode: string
  timestamp: number
}

const STORAGE_KEY = 'my-toolkit:random-string-history'
const MAX_ENTRIES = 50

export function getHistory(): HistoryEntry[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  return JSON.parse(raw)
}

export function addHistoryEntry(entry: { value: string; mode: string }): void {
  const history = getHistory()
  const newEntry: HistoryEntry = {
    id: crypto.randomUUID(),
    value: entry.value,
    mode: entry.mode,
    timestamp: Date.now(),
  }
  history.unshift(newEntry)
  if (history.length > MAX_ENTRIES) {
    history.length = MAX_ENTRIES
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY)
}
