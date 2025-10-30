export type PriorityLevel = 'low' | 'medium' | 'high'

export type ImportanceLevel = 1 | 2 | 3
export type LongevityLevel = 1 | 2 | 3

export interface Task {
  id: string
  title: string
  description?: string
  dueDate?: string
  importance: ImportanceLevel
  longevity: LongevityLevel
  priority: PriorityLevel
  tags: string[]
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type TaskFilter =
  | 'all'
  | 'active'
  | 'completed'
  | 'today'
  | 'overdue'

export type SortKey = 'createdAt' | 'dueDate' | 'priority' | 'completed'

export interface SortState {
  key: SortKey
  direction: 'asc' | 'desc'
}

export interface TaskQuery {
  filter: TaskFilter
  sort: SortState
  search: string
  tag: string | null
}

export interface TaskDraft {
  title: string
  description: string
  dueDate: string
  importance: ImportanceLevel
  longevity: LongevityLevel
  tags: string[]
}

export interface TaskSelection {
  mode: 'none' | 'selected'
  selectedIds: Set<string>
}
