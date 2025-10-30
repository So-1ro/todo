import { useMemo, useState } from 'react'
import type { Task } from '@/features/tasks/types'
import { isDueToday, isOverdue } from '@/features/tasks/utils'
import type { DashboardWidgetKey } from './DashboardPage'

interface InsightCardProps {
  title: string
  kind: DashboardWidgetKey
  allTodos: Task[]
  description?: string
  maxPreview?: number
  onClickTodo?: (id: string) => void
  onRemove?: () => void
}

interface InsightSummary {
  value: number
  detail?: string
  items: Task[]
}

const DEFAULT_PREVIEW = 5
const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

export function InsightCard({
  title,
  kind,
  allTodos,
  description,
  maxPreview = DEFAULT_PREVIEW,
  onClickTodo,
  onRemove,
}: InsightCardProps) {
  const [expanded, setExpanded] = useState(false)

  const summary = useMemo<InsightSummary>(() => computeSummary(kind, allTodos), [allTodos, kind])

  const previewItems = summary.items.slice(0, maxPreview)
  const hasOverflow = summary.items.length > maxPreview

  return (
    <article className="dashboard-widget-item rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-semibold text-slate-900">{title}</h4>
          {summary.detail ? (
            <p className="mt-1 text-sm text-slate-500">{summary.detail}</p>
          ) : null}
        </div>
        <div className="flex items-start gap-2">
          <div className="text-3xl font-semibold text-slate-900">{summary.value}</div>
          {onRemove ? (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-transparent text-xl text-slate-400 transition hover:border-orange-200 hover:text-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              aria-label={`Remove ${title} insight`}
            >
              ×
            </button>
          ) : null}
        </div>
      </header>
      {description ? <p className="text-sm text-slate-500">{description}</p> : null}
      <button
        type="button"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-orange-500 hover:text-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
        onClick={() => {
          setExpanded((prev) => !prev)
        }}
        aria-expanded={expanded}
        aria-controls={`${kind}-insight-items`}
      >
        {expanded ? 'Hide items' : 'Show items'}
      </button>
      {expanded ? (
        <div id={`${kind}-insight-items`} className="mt-4">
          {previewItems.length === 0 ? (
            <p className="text-sm text-slate-500">No tasks in this category.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {previewItems.map((task) => {
                const content = (
                  <>
                    <span className="text-sm font-medium text-slate-900">{task.title}</span>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>{formatDueDate(task.dueDate)}</span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-orange-300" aria-hidden="true" />
                        Priority {formatPriority(task.priority)}
                      </span>
                      <span>Status {task.completed ? 'Completed' : 'Active'}</span>
                    </div>
                  </>
                )

                if (!onClickTodo) {
                  return (
                    <li
                      key={task.id}
                      className="rounded-xl border border-slate-200 bg-white/80 p-3 shadow-sm"
                    >
                      {content}
                    </li>
                  )
                }

                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onClickTodo(task.id)
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-white/80 p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
                    >
                      {content}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {hasOverflow ? (
            <div className="mt-3">
              <a
                href="#home"
                className="text-sm font-medium text-orange-500 hover:text-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              >
                View all
              </a>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}

function computeSummary(kind: DashboardWidgetKey, tasks: Task[]): InsightSummary {
  const now = new Date()
  const copy = [...tasks]

  switch (kind) {
    case 'total': {
      const completed = copy.filter((task) => task.completed).length
      return {
        value: copy.length,
        detail: `${formatCount(completed)} completed overall`,
        items: sortTasksByDueDate(copy),
      }
    }
    case 'active': {
      const active = copy.filter((task) => !task.completed)
      const highPriority = active.filter((task) => task.priority === 'high').length
      return {
        value: active.length,
        detail: `${formatCount(highPriority)} high priority remaining`,
        items: sortTasksByDueDate(active),
      }
    }
    case 'completed': {
      const completed = copy.filter((task) => task.completed)
      const recent = countCompletedThisWeek(completed, now)
      return {
        value: completed.length,
        detail: `${formatCount(recent)} completed this week`,
        items: sortTasksByUpdatedAt(completed),
      }
    }
    case 'dueToday': {
      const dueToday = copy.filter((task) => isDueToday(task, now))
      const completed = dueToday.filter((task) => task.completed).length
      return {
        value: dueToday.length,
        detail: `${formatCount(completed)} already done`,
        items: sortTasksByDueDate(dueToday),
      }
    }
    case 'overdue': {
      const overdue = copy.filter((task) => isOverdue(task, now))
      const highPriority = overdue.filter((task) => task.priority === 'high').length
      return {
        value: overdue.length,
        detail: `${formatCount(highPriority)} marked high priority`,
        items: sortTasksByDueDate(overdue),
      }
    }
    case 'highPriority': {
      const highPriority = copy.filter((task) => task.priority === 'high')
      const completed = highPriority.filter((task) => task.completed).length
      const outstanding = highPriority.filter((task) => !task.completed)
      return {
        value: outstanding.length,
        detail: `${formatCount(completed)} completed high priorities`,
        items: sortTasksByDueDate(outstanding),
      }
    }
    default:
      return {
        value: copy.length,
        items: sortTasksByDueDate(copy),
      }
  }
}

function sortTasksByDueDate(tasks: Task[]) {
  return [...tasks].sort((a, b) => {
    const aTime = getDueTime(a)
    const bTime = getDueTime(b)
    if (aTime === bTime) {
      return a.title.localeCompare(b.title)
    }
    return aTime - bTime
  })
}

function sortTasksByUpdatedAt(tasks: Task[]) {
  return [...tasks].sort((a, b) => {
    const aTime = new Date(a.updatedAt).getTime()
    const bTime = new Date(b.updatedAt).getTime()
    return bTime - aTime
  })
}

function getDueTime(task: Task) {
  if (!task.dueDate) return Number.POSITIVE_INFINITY
  return new Date(task.dueDate).getTime()
}

function countCompletedThisWeek(tasks: Task[], now: Date) {
  const sevenDaysAgo = addDays(startOfDay(now), -6).getTime()
  return tasks.filter((task) => {
    const timestamp = new Date(task.updatedAt).getTime()
    return timestamp >= sevenDaysAgo
  }).length
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

function formatDueDate(dueDate?: string) {
  if (!dueDate) return 'No due date'
  return `Due ${DATE_FORMATTER.format(new Date(dueDate))}`
}

function formatPriority(priority: Task['priority']) {
  return priority.charAt(0).toUpperCase() + priority.slice(1)
}

function formatCount(value: number) {
  return value.toLocaleString()
}
