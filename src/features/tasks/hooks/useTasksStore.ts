import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadTasksFromStorage, saveTasksToStorage } from '../storage'
import {
  compareTasks,
  defaultFilter,
  defaultSort,
  matchesFilter,
  matchesSearch,
  matchesTag,
  updateTaskFromDraft,
  createTaskFromDraft,
} from '../utils'
import type { SortState, Task, TaskDraft, TaskFilter } from '../types'

const now = () => new Date()

const dispatchTaskCompleted = (taskId: string) => {
  window.dispatchEvent(new CustomEvent('task:completed', { detail: { id: taskId } }))
}

export function useTasksStore() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage())
  const [filter, setFilter] = useState<TaskFilter>(defaultFilter)
  const [sort, setSort] = useState<SortState>(defaultSort)
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [selection, setSelection] = useState<Set<string>>(new Set())
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)

  useEffect(() => {
    saveTasksToStorage(tasks)
  }, [tasks])

  useEffect(() => {
    const handleCompleteHighPriority = () => {
      const target = tasks.find((task) => task.priority === 'high' && !task.completed)
      if (!target) return
      setTasks((prev) =>
        prev.map((task) =>
          task.id === target.id ? { ...task, completed: true, updatedAt: now().toISOString() } : task,
        ),
      )
      dispatchTaskCompleted(target.id)
    }

    window.addEventListener('completeOneHighPriority', handleCompleteHighPriority)
    return () => {
      window.removeEventListener('completeOneHighPriority', handleCompleteHighPriority)
    }
  }, [tasks])

  const derived = useMemo(() => {
    const today = now()
    const filtered = tasks.filter(
      (task) =>
        matchesFilter(task, filter, today) &&
        matchesSearch(task, search) &&
        matchesTag(task, tag),
    )
    const sorted = [...filtered].sort((a, b) => compareTasks(a, b, sort))
    return {
      visibleTasks: sorted,
      totalCount: tasks.length,
      filteredCount: sorted.length,
      activeCount: tasks.filter((task) => !task.completed).length,
      completedCount: tasks.filter((task) => task.completed).length,
      tags: collectTags(tasks),
    }
  }, [tasks, filter, search, sort, tag])

  const upsertTask = useCallback((updater: (draftTasks: Task[]) => Task[]) => {
    setTasks((prev) => {
      const next = updater(prev)
      return next
    })
  }, [])

  const addTask = useCallback((draft: TaskDraft) => {
    const task = createTaskFromDraft(draft, now())
    upsertTask((prev) => [task, ...prev])
  }, [upsertTask])

  const updateTask = useCallback(
    (id: string, draft: TaskDraft) => {
      upsertTask((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task
          return updateTaskFromDraft(task, draft, now())
        }),
      )
      setEditingTaskId(null)
    },
    [upsertTask],
  )

  const toggleTaskCompletion = useCallback(
    (id: string) => {
      const target = tasks.find((task) => task.id === id)
      const wasIncomplete = target ? !target.completed : false
      upsertTask((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, completed: !task.completed, updatedAt: now().toISOString() } : task,
        ),
      )
      if (wasIncomplete) {
        dispatchTaskCompleted(id)
      }
    },
    [tasks, upsertTask],
  )

  const removeTask = useCallback(
    (id: string) => {
      upsertTask((prev) => prev.filter((task) => task.id !== id))
      setSelection((prev) => {
        if (!prev.has(id)) return prev
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    },
    [upsertTask],
  )

  const toggleSelection = useCallback((id: string) => {
    setSelection((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const selectAllVisible = useCallback((taskIds: string[]) => {
    setSelection(new Set(taskIds))
  }, [])

  const clearSelection = useCallback(() => {
    setSelection(new Set())
  }, [])

  const bulkComplete = useCallback(() => {
    if (selection.size === 0) return
    upsertTask((prev) =>
      prev.map((task) =>
        selection.has(task.id)
          ? { ...task, completed: true, updatedAt: now().toISOString() }
          : task,
      ),
    )
    clearSelection()
  }, [selection, clearSelection, upsertTask])

  const bulkDelete = useCallback(() => {
    if (selection.size === 0) return
    upsertTask((prev) => prev.filter((task) => !selection.has(task.id)))
    clearSelection()
  }, [selection, clearSelection, upsertTask])

  const setSortState = useCallback((next: SortState) => {
    setSort(next)
  }, [])

  const setTagFilter = useCallback((next: string | null) => {
    setTag(next)
  }, [])

  return {
    tasks,
    ...derived,
    filter,
    sort,
    search,
    tag,
    selection,
    editingTaskId,
    setFilter,
    setSort: setSortState,
    setSearch,
    setTag: setTagFilter,
    setEditingTaskId,
    addTask,
    updateTask,
    removeTask,
    toggleTaskCompletion,
    toggleSelection,
    selectAllVisible,
    clearSelection,
    bulkComplete,
    bulkDelete,
  }
}

function collectTags(tasks: Task[]): string[] {
  const bucket = new Set<string>()
  tasks.forEach((task) => {
    task.tags.forEach((tag) => bucket.add(tag))
  })
  return Array.from(bucket).sort((a, b) => a.localeCompare(b))
}

export type TasksStore = ReturnType<typeof useTasksStore>
