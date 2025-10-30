import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { defaultDraft, importanceValues, longevityValues, parseTags } from '../utils'
import type { Task, TaskDraft } from '../types'

interface TaskFormProps {
  onSubmit: (draft: TaskDraft) => void
  onCancel?: () => void
  submitLabel?: string
  initialTask?: Task
}

const TITLE_LIMIT = 100
const DESCRIPTION_LIMIT = 500

export function TaskForm({ onSubmit, onCancel, submitLabel = 'Add task', initialTask }: TaskFormProps) {
  const initialDraft = useMemo<TaskDraft>(() => {
    if (!initialTask) return defaultDraft()
    return {
      title: initialTask.title,
      description: initialTask.description ?? '',
      dueDate: initialTask.dueDate ?? '',
      importance: initialTask.importance,
      longevity: initialTask.longevity,
      tags: initialTask.tags,
    }
  }, [initialTask])

  const [draft, setDraft] = useState<TaskDraft>(initialDraft)
  const [tagsInput, setTagsInput] = useState(() => (initialTask ? initialTask.tags.join(', ') : ''))
  const [errors, setErrors] = useState<string | null>(null)

  useEffect(() => {
    setDraft(initialDraft)
    setTagsInput(initialTask ? initialTask.tags.join(', ') : '')
    setErrors(null)
  }, [initialDraft, initialTask])

  const resetState = () => {
    setDraft(defaultDraft())
    setTagsInput('')
    setErrors(null)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const validation = validateDraft(draft, tagsInput)
    if ('error' in validation) {
      setErrors(validation.error)
      return
    }
    onSubmit(validation.value)
    if (!initialTask) {
      resetState()
      ;(event.target as HTMLFormElement).reset()
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form-row">
        <label className="task-form-field">
          <span>Title *</span>
          <input
            id="new-task-input"
            type="text"
            name="title"
            maxLength={TITLE_LIMIT}
            placeholder="Quick description"
            value={draft.title}
            onChange={(event) => {
              const { value } = event.target
              setDraft((prev) => ({ ...prev, title: value }))
            }}
            required
          />
        </label>
        <label className="task-form-field">
          <span>Due date</span>
          <input
            type="date"
            name="dueDate"
            value={draft.dueDate}
            onChange={(event) => {
              const { value } = event.target
              setDraft((prev) => ({ ...prev, dueDate: value }))
            }}
          />
        </label>
      </div>

      <label className="task-form-field">
        <span>Description</span>
        <textarea
          name="description"
          maxLength={DESCRIPTION_LIMIT}
          rows={2}
          placeholder="Details or acceptance notes"
          value={draft.description}
          onChange={(event) => {
            const { value } = event.target
            setDraft((prev) => ({ ...prev, description: value }))
          }}
        />
      </label>

      <div className="task-form-row">
        <label className="task-form-field">
          <span>Importance</span>
          <select
            name="importance"
            value={draft.importance}
            onChange={(event) => {
              const nextValue = Number(event.target.value) as TaskDraft['importance']
              setDraft((prev) => ({
                ...prev,
                importance: nextValue,
              }))
            }}
          >
            {importanceValues.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="task-form-field">
          <span>Longevity</span>
          <select
            name="longevity"
            value={draft.longevity}
            onChange={(event) => {
              const nextValue = Number(event.target.value) as TaskDraft['longevity']
              setDraft((prev) => ({
                ...prev,
                longevity: nextValue,
              }))
            }}
          >
            {longevityValues.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="task-form-field task-form-field--wide">
          <span>Tags</span>
          <input
            type="text"
            name="tags"
            placeholder="Comma separated (e.g. design, accessibility)"
            value={tagsInput}
            onChange={(event) => {
              const { value } = event.target
              setTagsInput(value)
              setDraft((prev) => ({ ...prev, tags: parseTags(value) }))
            }}
          />
        </label>
      </div>

      {errors && <p className="task-form-error" role="alert">{errors}</p>}

      <div className="task-form-actions">
        {onCancel && (
          <button type="button" onClick={onCancel} className="ghost">
            Cancel
          </button>
        )}
        <button type="submit" className="primary">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

type DraftValidationResult = { value: TaskDraft } | { error: string }

function validateDraft(draft: TaskDraft, tagsInput: string): DraftValidationResult {
  const trimmedTitle = draft.title.trim()
  if (!trimmedTitle) {
    return { error: 'Title is required.' }
  }
  if (trimmedTitle.length > TITLE_LIMIT) {
    return { error: `Title must be ${String(TITLE_LIMIT)} characters or fewer.` }
  }

  const trimmedDescription = draft.description.trim()
  if (trimmedDescription.length > DESCRIPTION_LIMIT) {
    return { error: `Description must be ${String(DESCRIPTION_LIMIT)} characters or fewer.` }
  }

  const tags = parseTags(tagsInput)

  return {
    value: {
      title: trimmedTitle,
      description: trimmedDescription,
      dueDate: draft.dueDate,
      importance: draft.importance,
      longevity: draft.longevity,
      tags,
    },
  }
}
