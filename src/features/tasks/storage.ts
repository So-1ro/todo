import { computePriority, generateTaskId, STORAGE_KEY } from './utils'
import type { ImportanceLevel, LongevityLevel, PriorityLevel, Task } from './types'

const isBrowser = typeof window !== 'undefined'

const safeLocalStorage = (): Storage | null => {
  if (!isBrowser) return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadTasksFromStorage(): Task[] {
  const storage = safeLocalStorage()
  if (!storage) return []

  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const result: Task[] = []
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue
      const record = entry as Record<string, unknown>
      const titleValue = record.title
      const title = typeof titleValue === 'string' ? titleValue : ''
      if (!title.trim()) continue

      const importance = clampLevel(record.importance)
      const longevity = clampLevel(record.longevity)
      const priority = normalizePriority(record.priority, importance, longevity)

      result.push({
        id: typeof record.id === 'string' ? record.id : generateTaskId(),
        title: title.trim(),
        description: typeof record.description === 'string' ? record.description : undefined,
        dueDate: validateISO(record.dueDate),
        importance,
        longevity,
        priority,
        tags: normalizeTags(record.tags),
        completed: Boolean(record.completed),
        createdAt: validTimestamp(record.createdAt),
        updatedAt: validTimestamp(record.updatedAt),
      })
    }
    return result
  } catch {
    return []
  }
}

function clampLevel(value: unknown): ImportanceLevel {
  const numeric = Number(value)
  if (Number.isNaN(numeric)) return 1
  if (numeric >= 3) return 3
  if (numeric >= 2) return 2
  return 1
}

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function normalizePriority(
  value: unknown,
  importance: ImportanceLevel,
  longevity: LongevityLevel,
): PriorityLevel {
  if (value === 'high' || value === 'medium' || value === 'low') return value
  return computePriority(importance, longevity)
}

function validateISO(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value) return undefined
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp).toISOString().slice(0, 10)
}

function validTimestamp(value: unknown): string {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) return value
  return new Date().toISOString()
}

export function saveTasksToStorage(tasks: Task[]): void {
  const storage = safeLocalStorage()
  if (!storage) return

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Ignore quota errors; caller can announce failure via UI if desired.
  }
}
