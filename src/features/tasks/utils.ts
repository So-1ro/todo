import type {
  ImportanceLevel,
  LongevityLevel,
  PriorityLevel,
  SortState,
  Task,
  TaskDraft,
  TaskFilter,
} from './types'

export const STORAGE_KEY = 'todo.tasks:v1'

const fallbackNow = () => new Date()

export const importanceValues: ImportanceLevel[] = [1, 2, 3]
export const longevityValues: LongevityLevel[] = [1, 2, 3]

const startOfDayMs = (date: Date): number => {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy.getTime()
}

const parseIsoDate = (value: string): Date => {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export const generateTaskId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2, 10)
}

export function computePriority(importance: ImportanceLevel, longevity: LongevityLevel): PriorityLevel {
  const score = importance + longevity
  if (score >= 5) return 'high'
  if (score <= 2) return 'low'
  return 'medium'
}

export function createTaskFromDraft(draft: TaskDraft, now: Date = fallbackNow()): Task {
  const timestamp = now.toISOString()
  const description = draft.description.trim()
  return {
    id: generateTaskId(),
    title: draft.title.trim(),
    description: description || undefined,
    dueDate: draft.dueDate ? draft.dueDate : undefined,
    importance: draft.importance,
    longevity: draft.longevity,
    priority: computePriority(draft.importance, draft.longevity),
    tags: draft.tags.map((tag) => tag.trim()).filter(Boolean),
    completed: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function updateTaskFromDraft(task: Task, draft: TaskDraft, now: Date = fallbackNow()): Task {
  const description = draft.description.trim()
  return {
    ...task,
    title: draft.title.trim(),
    description: description || undefined,
    dueDate: draft.dueDate ? draft.dueDate : undefined,
    importance: draft.importance,
    longevity: draft.longevity,
    priority: computePriority(draft.importance, draft.longevity),
    tags: draft.tags.map((tag) => tag.trim()).filter(Boolean),
    updatedAt: now.toISOString(),
  }
}

export function parseTags(input: string): string[] {
  return input
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export function formatTags(tags: string[]): string {
  return tags.join(', ')
}

export function defaultDraft(): TaskDraft {
  return {
    title: '',
    description: '',
    dueDate: '',
    importance: 2,
    longevity: 2,
    tags: [],
  }
}

export function defaultSort(): SortState {
  return { key: 'createdAt', direction: 'desc' }
}

export function defaultFilter(): TaskFilter {
  return 'all'
}

export function isDueToday(task: Task, now: Date = fallbackNow()): boolean {
  if (!task.dueDate) return false
  const due = parseIsoDate(task.dueDate)
  return startOfDayMs(due) === startOfDayMs(now)
}

export function isOverdue(task: Task, now: Date = fallbackNow()): boolean {
  if (!task.dueDate) return false
  const due = parseIsoDate(task.dueDate)
  return due.getTime() < startOfDayMs(now) && !task.completed
}

export function matchesFilter(task: Task, filter: TaskFilter, now: Date = fallbackNow()): boolean {
  switch (filter) {
    case 'all':
      return true
    case 'active':
      return !task.completed
    case 'completed':
      return task.completed
    case 'today':
      return isDueToday(task, now)
    case 'overdue':
      return isOverdue(task, now)
    default:
      return true
  }
}

export function matchesSearch(task: Task, query: string): boolean {
  if (!query) return true
  const normalized = query.trim().toLowerCase()
  return (
    task.title.toLowerCase().includes(normalized) ||
    (!task.description ? false : task.description.toLowerCase().includes(normalized))
  )
}

export function matchesTag(task: Task, tag: string | null): boolean {
  if (!tag) return true
  return task.tags.some((candidate) => candidate.toLowerCase() === tag.toLowerCase())
}

const priorityOrder: Record<PriorityLevel, number> = {
  high: 3,
  medium: 2,
  low: 1,
}

export function compareTasks(a: Task, b: Task, sort: SortState): number {
  const direction = sort.direction === 'asc' ? 1 : -1

  switch (sort.key) {
    case 'createdAt': {
      const aTime = new Date(a.createdAt).getTime()
      const bTime = new Date(b.createdAt).getTime()
      return (aTime - bTime) * direction
    }
    case 'dueDate': {
      const hasADue = typeof a.dueDate === 'string' && a.dueDate.length > 0
      const hasBDue = typeof b.dueDate === 'string' && b.dueDate.length > 0
      if (!hasADue && !hasBDue) return 0
      if (!hasADue) return sort.direction === 'asc' ? 1 : -1
      if (!hasBDue) return sort.direction === 'asc' ? -1 : 1
      const aDueDate = a.dueDate ?? ''
      const bDueDate = b.dueDate ?? ''
      const aTime = parseIsoDate(aDueDate).getTime()
      const bTime = parseIsoDate(bDueDate).getTime()
      return (aTime - bTime) * direction
    }
    case 'priority': {
      const delta = priorityOrder[a.priority] - priorityOrder[b.priority]
      if (delta !== 0) return delta * direction
      // Tie-breaker: higher importance first
      const importanceDelta = a.importance - b.importance
      if (importanceDelta !== 0) return importanceDelta * direction
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * direction
    }
    case 'completed': {
      const boolValue = (value: boolean) => (value ? 1 : 0)
      return (boolValue(a.completed) - boolValue(b.completed)) * direction
    }
    default:
      return 0
  }
}

export function sortTasks(tasks: Task[], sort: SortState): Task[] {
  return [...tasks].sort((a, b) => compareTasks(a, b, sort))
}
