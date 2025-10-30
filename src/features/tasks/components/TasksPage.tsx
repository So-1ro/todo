import { useEffect, useRef } from 'react'
import { TaskForm } from './TaskForm'
import { TaskList } from './TaskList'
import type { TasksStore } from '../hooks/useTasksStore'
import type { SortState, TaskFilter } from '../types'

const filterOptions: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All tasks' },
  { value: 'active', label: 'Open' },
  { value: 'completed', label: 'Completed' },
  { value: 'today', label: 'Today' },
  { value: 'overdue', label: 'Overdue' },
]

const sortOptions: Array<{ value: string; label: string; state: SortState }> = [
  { value: 'createdAt:desc', label: 'Created (newest)', state: { key: 'createdAt', direction: 'desc' } },
  { value: 'createdAt:asc', label: 'Created (oldest)', state: { key: 'createdAt', direction: 'asc' } },
  { value: 'dueDate:asc', label: 'Due soon', state: { key: 'dueDate', direction: 'asc' } },
  { value: 'dueDate:desc', label: 'Due latest', state: { key: 'dueDate', direction: 'desc' } },
  { value: 'priority:desc', label: 'Priority (High→Low)', state: { key: 'priority', direction: 'desc' } },
  { value: 'completed:asc', label: 'Status (active first)', state: { key: 'completed', direction: 'asc' } },
]

type TasksPageProps = {
  store: TasksStore
}

export function TasksPage({ store }: TasksPageProps) {
  const {
    visibleTasks,
    totalCount,
    activeCount,
    completedCount,
    tags,
    filter,
    sort,
    search,
    tag,
    addTask,
    updateTask,
    removeTask,
    toggleTaskCompletion,
    selection,
    toggleSelection,
    selectAllVisible,
    clearSelection,
    bulkDelete,
    setFilter,
    setSort,
    setSearch,
    setTag,
    editingTaskId,
    setEditingTaskId,
  } = store

  const initialisedFilterRef = useRef(false)
  const selectAllRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!initialisedFilterRef.current) {
      initialisedFilterRef.current = true
      if (filter === 'all') {
        setFilter('active')
      }
    }
  }, [filter, setFilter])

  const sortValue = [sort.key, sort.direction].join(':')
  const isOpenView = filter === 'active'
  const isCompletedView = filter === 'completed'
  const selectedCount = selection.size
  const visibleTaskIds = visibleTasks.map((task) => task.id)
  const allVisibleSelected =
    visibleTaskIds.length > 0 && visibleTaskIds.every((taskId) => selection.has(taskId))

  const handleViewSwitch = (view: TaskFilter) => {
    if (filter === view) return
    setFilter(view)
  }

  useEffect(() => {
    if (!selectAllRef.current) return
    selectAllRef.current.indeterminate = selectedCount > 0 && !allVisibleSelected
  }, [selectedCount, allVisibleSelected])

  const openTabId = 'tasks-view-open'
  const completedTabId = 'tasks-view-completed'

  return (
    <section className="tasks-panel" aria-labelledby="tasks-title">
      <header className="tasks-header">
        <div>
          <h2 id="tasks-title">
            Plan today. Move one step.
            {/* Small tasks, steady gains. */}
            {/* Make it calm. Make it done. */}
          </h2>
          <p className="tasks-summary">
            {totalCount} total · {activeCount} active · {completedCount} completed
          </p>
        </div>
      </header>

      <section className="tasks-section" aria-label="Add new task">
        <TaskForm onSubmit={addTask} submitLabel="Add task" />
      </section>

      <section className="tasks-controls" aria-label="Filters and search">
        <div className="tasks-controls-primary">
          <label className="tasks-field">
            <span>Search</span>
            <input
              type="search"
              name="search"
              placeholder="Find by title or description"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
              }}
            />
          </label>
        </div>
        <div className="tasks-controls-secondary">
          <label className="tasks-field">
            <span>Filter</span>
            <select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value as TaskFilter)
              }}
            >
              {filterOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="tasks-field">
            <span>Sort</span>
            <select
              value={sortValue}
              onChange={(event) => {
                const selected = sortOptions.find((option) => option.value === event.target.value)
                if (selected) {
                  setSort(selected.state)
                }
              }}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="tasks-field">
            <span>Tag</span>
            <select
              value={tag ?? ''}
              onChange={(event) => {
                const value = event.target.value
                setTag(value ? value : null)
              }}
            >
              <option value="">All tags</option>
              {tags.map((candidate) => (
                <option key={candidate} value={candidate}>
                  {candidate}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="tasks-section" aria-live="polite">
        {visibleTasks.length > 0 && (
          <div className="tasks-selection-bar">
            <label className="tasks-selection-control">
              <input
                ref={selectAllRef}
                type="checkbox"
                aria-label="Select all visible tasks"
                checked={allVisibleSelected && visibleTaskIds.length > 0}
                onChange={(event) => {
                  if (event.target.checked) {
                    selectAllVisible(visibleTaskIds)
                  } else {
                    clearSelection()
                  }
                }}
              />
              <span>Select all</span>
            </label>
            <div className="tasks-selection-actions">
              {selectedCount > 0 && <span>{selectedCount} selected</span>}
              <button
                type="button"
                className="btn-xs ghost"
                onClick={() => {
                  clearSelection()
                }}
                disabled={selectedCount === 0}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn-xs btn-danger"
                onClick={() => {
                  bulkDelete()
                }}
                disabled={selectedCount === 0}
              >
                Delete selected
              </button>
            </div>
          </div>
        )}
        <div className="tasks-segments" role="tablist" aria-label="Task lists">
          <button
            type="button"
            id={openTabId}
            role="tab"
            data-view="open"
            aria-selected={isOpenView}
            onClick={() => {
              handleViewSwitch('active')
            }}
          >
            Open
          </button>
          <button
            type="button"
            id={completedTabId}
            role="tab"
            data-view="completed"
            aria-selected={isCompletedView}
            onClick={() => {
              handleViewSwitch('completed')
            }}
          >
            Completed
          </button>
        </div>

        <div className="tasks-views">
          {isOpenView && (
            <div
              className="tasks-view"
              role="tabpanel"
              aria-labelledby={openTabId}
              data-view="open"
            >
              <TaskList
                tasks={visibleTasks}
                onToggleComplete={toggleTaskCompletion}
                onDelete={removeTask}
                onEditSubmit={updateTask}
                onToggleSelection={toggleSelection}
                selectedTaskIds={selection}
                editingTaskId={editingTaskId}
                setEditingTaskId={setEditingTaskId}
              />
            </div>
          )}

          {isCompletedView && (
            <div
              className="tasks-view"
              role="tabpanel"
              aria-labelledby={completedTabId}
              data-view="completed"
            >
              <TaskList
                tasks={visibleTasks}
                onToggleComplete={toggleTaskCompletion}
                onDelete={removeTask}
                onEditSubmit={updateTask}
                onToggleSelection={toggleSelection}
                selectedTaskIds={selection}
                editingTaskId={editingTaskId}
                setEditingTaskId={setEditingTaskId}
              />
            </div>
          )}

          {!isOpenView && !isCompletedView && (
            <div
              className="tasks-view"
              role="tabpanel"
              aria-labelledby={openTabId}
              data-view="general"
            >
              <TaskList
                tasks={visibleTasks}
                onToggleComplete={toggleTaskCompletion}
                onDelete={removeTask}
                onEditSubmit={updateTask}
                onToggleSelection={toggleSelection}
                selectedTaskIds={selection}
                editingTaskId={editingTaskId}
                setEditingTaskId={setEditingTaskId}
              />
            </div>
          )}
        </div>
      </section>
    </section>
  )
}
