import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TaskForm } from './TaskForm'
import type { Task, TaskDraft } from '../types'

interface TaskListProps {
  tasks: Task[]
  onToggleComplete: (taskId: string) => void
  onDelete: (taskId: string) => void
  onEditSubmit: (taskId: string, draft: TaskDraft) => void
  onToggleSelection: (taskId: string) => void
  selectedTaskIds: Set<string>
  editingTaskId: string | null
  setEditingTaskId: (taskId: string | null) => void
}

type PendingEntry = { task: Task; index: number }

export function TaskList({
  tasks,
  onToggleComplete,
  onDelete,
  onEditSubmit,
  onToggleSelection,
  selectedTaskIds,
  editingTaskId,
  setEditingTaskId,
}: TaskListProps) {
  const [pendingCompletion, setPendingCompletion] = useState<Map<string, PendingEntry>>(() => new Map())
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({})

  useEffect(() => {
    if (pendingCompletion.size === 0) return
    setPendingCompletion((prev) => {
      if (prev.size === 0) return prev
      let changed = false
      const next = new Map(prev)
      tasks.forEach((task) => {
        if (next.has(task.id)) {
          next.delete(task.id)
          changed = true
        }
      })
      return changed ? next : prev
    })
  }, [tasks, pendingCompletion.size])

  const listEntries = useMemo(() => {
    if (pendingCompletion.size === 0) {
      return tasks.map((task, index) => ({ task, displayIndex: index }))
    }

    const augmented = tasks.map((task, index) => ({
      task,
      displayIndex: index,
    }))

    const existingIds = new Set(tasks.map((task) => task.id))
    const extras: Array<{ task: Task; displayIndex: number }> = []
    pendingCompletion.forEach(({ task, index }, id) => {
      if (!existingIds.has(id)) {
        extras.push({ task, displayIndex: index })
      }
    })

    if (extras.length > 0) {
      extras.sort((a, b) => a.displayIndex - b.displayIndex)
      const extended = [...augmented]
      extras.forEach((extra) => {
        const insertionIndex = Math.min(extra.displayIndex, extended.length)
        extended.splice(insertionIndex, 0, {
          task: extra.task,
          displayIndex: extra.displayIndex,
        })
      })
      return extended
    }

    return augmented
  }, [tasks, pendingCompletion])

  const handleCompleteClick = useCallback(
    (task: Task, displayIndex: number) => {
      if (task.completed) {
        onToggleComplete(task.id)
        return
      }

      const rowEl = rowRefs.current[task.id]
      if (rowEl) {
        rowEl.classList.add('complete-anim')
      }

      setPendingCompletion((prev) => {
        const next = new Map(prev)
        if (!next.has(task.id)) {
          next.set(task.id, { task: { ...task, completed: true }, index: displayIndex })
        }
        return next
      })

      onToggleComplete(task.id)

      const finalize = () => {
        if (rowEl) {
          rowEl.classList.remove('complete-anim')
          rowEl.classList.add('completed-soft')
        }
        setPendingCompletion((prev) => {
          if (!prev.has(task.id)) return prev
          const next = new Map(prev)
          next.delete(task.id)
          return next
        })
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!rowEl || prefersReducedMotion) {
        finalize()
        return
      }

      rowEl.addEventListener('animationend', finalize, { once: true })
    },
    [onToggleComplete],
  )

  if (listEntries.length === 0) {
    return (
      <div className="task-empty">
        <h3>No tasks yet</h3>
        <p>Add your first task to get started, then sort and filter as your list grows.</p>
      </div>
    )
  }

  return (
    <ul className="task-list" role="list">
      {listEntries.map(({ task, displayIndex }) => {
        const isEditing = editingTaskId === task.id
        const isSelected = selectedTaskIds.has(task.id)
        return (
          <li
            key={task.id}
            className={`task-list-item task-row${task.completed ? ' is-complete' : ''}${isSelected ? ' is-selected' : ''}`}
            ref={(element) => {
              if (element) {
                rowRefs.current[task.id] = element
              } else {
                delete rowRefs.current[task.id]
              }
            }}
          >
            <div className="task-item-grid">
              <div className="task-item-select">
                <input
                  type="checkbox"
                  aria-label={`Select task "${task.title}"`}
                  checked={isSelected}
                  onChange={() => {
                    onToggleSelection(task.id)
                  }}
                />
              </div>
              <div className="task-item-content">
                <div className="task-item-header">
                  <h4>{task.title}</h4>
                  <PriorityPill priority={task.priority} />
                </div>
                {task.description && <p className="task-item-description">{task.description}</p>}
                <div className="meta-actions">
                  <div className="task-item-meta">
                    {task.dueDate && <span className="task-meta">Due {task.dueDate}</span>}
                    <span className="task-meta">Importance {task.importance}</span>
                    <span className="task-meta">Longevity {task.longevity}</span>
                    {task.tags.length > 0 && (
                      <span className="task-meta task-meta-tags">
                        {task.tags.map((tag) => (
                          <span key={tag} className="task-tag">
                            {tag}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                  <div className="task-item-actions">
                    <button
                      type="button"
                      onClick={() => {
                        handleCompleteClick(task, displayIndex)
                      }}
                      className={`btn-xs btn-primary${task.completed ? ' is-dimmed' : ''}`}
                      aria-label={`${task.completed ? 'Mark active for' : 'Complete task'} "${task.title}"`}
                    >
                      {task.completed ? 'Completed' : 'Complete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTaskId(isEditing ? null : task.id)
                      }}
                      className="btn-xs"
                      aria-label={`${isEditing ? 'Close editor for' : 'Edit task'} "${task.title}"`}
                    >
                      {isEditing ? 'Close' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(task.id)
                      }}
                      className="btn-xs btn-danger"
                      aria-label={`Delete task "${task.title}"`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {isEditing && (
              <div className="task-item-editor" data-testid="task-item-editor">
                <TaskForm
                  initialTask={task}
                  onSubmit={(draft) => {
                    onEditSubmit(task.id, draft)
                  }}
                  onCancel={() => {
                    setEditingTaskId(null)
                  }}
                  submitLabel="Save changes"
                />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function PriorityPill({ priority }: { priority: Task['priority'] }) {
  const label = priority.charAt(0).toUpperCase() + priority.slice(1)
  return <span className={`task-priority task-priority-${priority}`}>{label}</span>
}
