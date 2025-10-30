import { useEffect, useMemo, useRef, useState } from 'react'
import type { Task } from '@/features/tasks/types'
import { DashboardInsights } from './DashboardInsights'

type RangeKey = 'day' | 'week' | 'month'

interface DashboardPageProps {
  tasks: Task[]
  onNavigateHome?: () => void
}

const rangeTabs: Array<{ key: RangeKey; label: string }> = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
]


const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, amount: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
const formatIsoDate = (date: Date) => date.toISOString().slice(0, 10)

export type DashboardWidgetKey =
  | 'total'
  | 'active'
  | 'completed'
  | 'dueToday'
  | 'overdue'
  | 'highPriority'

export interface DashboardWidgetDefinition {
  id: DashboardWidgetKey
  label: string
  description: string
}

const widgetLibrary: DashboardWidgetDefinition[] = [
  {
    id: 'total',
    label: 'All tasks',
    description: 'Total tasks captured so far.',
  },
  {
    id: 'active',
    label: 'Active tasks',
    description: 'Tasks that still need attention.',
  },
  {
    id: 'completed',
    label: 'Completed tasks',
    description: 'Everything you have crossed off.',
  },
  {
    id: 'dueToday',
    label: 'Due today',
    description: 'Items scheduled for today.',
  },
  {
    id: 'overdue',
    label: 'Overdue tasks',
    description: 'Tasks past their due date.',
  },
  {
    id: 'highPriority',
    label: 'High priority focus',
    description: 'Outstanding tasks with the highest priority score.',
  },
]

const widgetById: Record<DashboardWidgetKey, DashboardWidgetDefinition> = widgetLibrary.reduce(
  (acc, widget) => {
    acc[widget.id] = widget
    return acc
  },
  {} as Record<DashboardWidgetKey, DashboardWidgetDefinition>,
)

export function DashboardPage({ tasks }: DashboardPageProps) {
  const [range, setRange] = useState<RangeKey>('week')
  const [activeWidgets, setActiveWidgets] = useState<DashboardWidgetKey[]>([])
  const [selectedWidgetId, setSelectedWidgetId] = useState<DashboardWidgetKey | ''>('')
  const chartRef = useRef<SVGSVGElement | null>(null)

  const data = useMemo(
    () => getCompletedCounts(tasks, range),
    [tasks, range]
  )

  const availableWidgets = useMemo(
    () => widgetLibrary.filter((widget) => !activeWidgets.includes(widget.id)),
    [activeWidgets],
  )

  useEffect(() => {
    if (availableWidgets.length === 0) {
      setSelectedWidgetId('')
      return
    }
    if (!selectedWidgetId && availableWidgets.length === 1) {
      setSelectedWidgetId(availableWidgets[0].id)
    }
  }, [availableWidgets, selectedWidgetId])

  useEffect(() => {
    if (!chartRef.current) return
    renderLineChart(chartRef.current, data.labels, data.values)
  }, [data])

  return (
    <div className="dashboard-root">
      <div className="dashboard-container">
        <div className="segments dashboard-segments" role="tablist" aria-label="Range">
          {rangeTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={range === tab.key}
              data-range={tab.key}
              onClick={() => {
                setRange(tab.key)
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <section className="card dashboard-card chart-root">
          <h3 className="h3">Completions</h3>
          <div className="chart-legend" aria-hidden="true">
            <span className="chart-key" />
            <span>Completed tasks</span>
          </div>
          <svg
            id="dash-chart"
            ref={chartRef}
            viewBox="0 0 600 240"
            width="100%"
            height="240"
            aria-label="Task completions over time"
            aria-describedby="chart-desc"
          />
          <div id="chart-tip" className="chart-tooltip" role="tooltip" />
          <p id="chart-desc" className="sr-only">
            A line chart showing number of completed tasks per selected period.
          </p>
        </section>
        <section className="card dashboard-card dashboard-widget-panel" aria-label="Dashboard widgets">
          <div
            className="dashboard-widget-add"
            role="group"
            aria-labelledby="dashboard-widget-title"
          >
            <div className="dashboard-widget-copy">
              <h4 id="dashboard-widget-title" className="dashboard-widget-label">
                Add dashboard insight
              </h4>
              <p className="dashboard-widget-helper">
                Choose metrics to highlight for quick TODO reviews. You can add multiple widgets.
              </p>
            </div>
            <div className="dashboard-widget-form">
              <label htmlFor="dashboard-widget-select" className="dashboard-widget-select-label">
                Select an insight to pin
              </label>
              <div className="dashboard-widget-controls">
                <select
                  id="dashboard-widget-select"
                  value={selectedWidgetId}
                  onChange={(event) => {
                    const next = event.target.value as DashboardWidgetKey | ''
                    setSelectedWidgetId(next)
                  }}
                  disabled={availableWidgets.length === 0}
                >
                  {availableWidgets.length === 0 && (
                    <option value="">No more insights available</option>
                  )}
                  {availableWidgets.length > 0 && (
                    <option value="">Select an insight</option>
                  )}
                  {availableWidgets.map((widget) => (
                    <option key={widget.id} value={widget.id}>
                      {widget.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!selectedWidgetId}
                  onClick={() => {
                    if (!selectedWidgetId) return
                    setActiveWidgets((prev) =>
                      prev.includes(selectedWidgetId) ? prev : [...prev, selectedWidgetId],
                    )
                    setSelectedWidgetId('')
                  }}
                >
                  Add insight
                </button>
              </div>
            </div>
          </div>
          {activeWidgets.length > 0 && (
            <DashboardInsights
              widgetIds={activeWidgets}
              definitions={widgetById}
              tasks={tasks}
              maxPreview={5}
              onRemoveWidget={(id) => {
                setActiveWidgets((prev) => prev.filter((widgetId) => widgetId !== id))
              }}
            />
          )}
        </section>
      </div>
    </div>
  )
}

function getCompletedCounts(tasks: Task[], range: RangeKey) {
  const now = new Date()
  const buckets: Array<{
    key: string
    start: Date
    end: Date
  }> = []

  if (range === 'day') {
    const dayStart = startOfDay(now)
    for (let hour = 0; hour < 24; hour += 1) {
      buckets.push({
        key: String(hour).padStart(2, '0'),
        start: new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate(), hour, 0, 0),
        end: new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate(), hour, 59, 59),
      })
    }
  } else if (range === 'week') {
    const start = addDays(startOfDay(now), -6)
    for (let index = 0; index < 7; index += 1) {
      const date = addDays(start, index)
      buckets.push({
        key: formatIsoDate(date),
        start: date,
        end: new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59),
      })
    }
  } else {
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(now.getFullYear(), now.getMonth(), day)
      buckets.push({
        key: formatIsoDate(date),
        start: date,
        end: new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59),
      })
    }
  }

  const values = buckets.map((bucket) => {
    return tasks.filter((task) => {
      if (!task.completed) return false
      const timestampSource = (task.updatedAt as string | undefined) ?? task.createdAt
      const timestamp = new Date(timestampSource)
      return timestamp >= bucket.start && timestamp <= bucket.end
    }).length
  })

  return {
    labels: buckets.map((bucket) => bucket.key),
    values,
    total: values.reduce((sum, value) => sum + value, 0),
  }
}

function renderLineChart(svg: SVGSVGElement, labels: string[], values: number[]) {
  const W = 600
  const H = 240
  const P = 32
  const ns = 'http://www.w3.org/2000/svg'

  const innerW = W - P * 2
  const innerH = H - P * 2

  svg.setAttribute('viewBox', ['0', '0', String(W), String(H)].join(' '))
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-describedby', 'chart-desc')

  while (svg.firstChild) {
    svg.removeChild(svg.firstChild)
  }

  const gridGroup = document.createElementNS(ns, 'g')
  gridGroup.setAttribute('stroke', 'var(--border)')
  gridGroup.setAttribute('stroke-width', '1')

  for (let index = 0; index < 4; index += 1) {
    const y = H - P - (innerH / 3) * index
    const line = document.createElementNS(ns, 'line')
    line.setAttribute('x1', String(P))
    line.setAttribute('x2', String(W - P))
    line.setAttribute('y1', String(y))
    line.setAttribute('y2', String(y))
    gridGroup.appendChild(line)
  }

  svg.appendChild(gridGroup)

  const maxValue = Math.max(1, ...values)
  const stepX = labels.length > 1 ? innerW / (labels.length - 1) : 0
  const pointX = (index: number) => {
    if (labels.length <= 1) {
      return P + innerW / 2
    }
    return P + index * stepX
  }
  const scaleY = (value: number) => H - P - (value / maxValue) * innerH

  if (values.length > 0) {
    const polyline = document.createElementNS(ns, 'polyline')
    const points = values
      .map((value, index) => {
        const x = pointX(index)
        const y = scaleY(value)
        return `${String(x)},${String(y)}`
      })
      .join(' ')
    polyline.setAttribute('points', points)
    polyline.setAttribute('fill', 'none')
    polyline.setAttribute('stroke', 'var(--brand-300)')
    polyline.setAttribute('stroke-width', '3')
    polyline.setAttribute('stroke-linejoin', 'round')
    polyline.setAttribute('stroke-linecap', 'round')
    svg.appendChild(polyline)
  }

  const dotsGroup = document.createElementNS(ns, 'g')
  values.forEach((value, index) => {
    const dot = document.createElementNS(ns, 'circle')
    const label = labels[index] ?? ''
    const valueText = String(value)
    dot.setAttribute('cx', String(pointX(index)))
    dot.setAttribute('cy', String(scaleY(value)))
    dot.setAttribute('r', '4')
    dot.setAttribute('fill', 'var(--brand-300)')
    dot.setAttribute('tabindex', '0')
    dot.setAttribute('aria-label', `${label}: ${valueText} completed`)
    dot.dataset.label = label
    dot.dataset.value = valueText
    dotsGroup.appendChild(dot)
  })
  svg.appendChild(dotsGroup)

  const xLabelsGroup = document.createElementNS(ns, 'g')
  xLabelsGroup.setAttribute('fill', 'var(--text-muted)')
  const step = labels.length > 12 ? Math.ceil(labels.length / 12) : 1
  labels.forEach((label, index) => {
    if (index % step !== 0 && index !== labels.length - 1) return
    const text = document.createElementNS(ns, 'text')
    text.setAttribute('x', String(pointX(index)))
    text.setAttribute('y', String(H - 8))
    text.setAttribute('font-size', '10')
    text.setAttribute('text-anchor', 'middle')
    text.textContent = label.length > 10 ? label.slice(5) : label
    xLabelsGroup.appendChild(text)
  })
  svg.appendChild(xLabelsGroup)

  const yLabelsGroup = document.createElementNS(ns, 'g')
  yLabelsGroup.setAttribute('fill', 'var(--text-muted)')
  for (let index = 0; index <= 3; index += 1) {
    const value = Math.round(maxValue * (index / 3))
    const text = document.createElementNS(ns, 'text')
    text.setAttribute('x', String(P - 6))
    text.setAttribute('y', String(H - P - (innerH / 3) * index + 4))
    text.setAttribute('font-size', '10')
    text.setAttribute('text-anchor', 'end')
    text.textContent = String(value)
    yLabelsGroup.appendChild(text)
  }
  svg.appendChild(yLabelsGroup)

  const tip = document.getElementById('chart-tip')
  if (!tip) return
  const root = svg.closest('.chart-root')
  tip.style.display = 'none'

  const showTip = (circle: SVGCircleElement) => {
    const label = circle.dataset.label ?? ''
    const value = circle.dataset.value ?? ''
    tip.textContent = `${label}: ${value} completed`
    tip.style.display = 'block'
  }

  const hideTip = () => {
    tip.style.display = 'none'
  }

  const positionTip = (clientX: number, clientY: number) => {
    if (!root) return
    const rect = root.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    tip.style.left = String(x) + 'px'
    tip.style.top = String(y) + 'px'
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (tip.style.display !== 'block') return
    positionTip(event.clientX, event.clientY)
  }

  svg.onpointermove = handlePointerMove
  svg.onpointerleave = () => {
    hideTip()
  }

  Array.from(dotsGroup.querySelectorAll('circle')).forEach((dot) => {
    dot.addEventListener('pointerenter', (event) => {
      const circle = event.currentTarget as SVGCircleElement
      showTip(circle)
      positionTip(event.clientX, event.clientY)
    })
    dot.addEventListener('pointerleave', hideTip)
    dot.addEventListener('pointercancel', hideTip)
    dot.addEventListener('focus', (event) => {
      const circle = event.currentTarget as SVGCircleElement
      showTip(circle)
      const rect = circle.getBoundingClientRect()
      positionTip(rect.left + rect.width / 2, rect.top)
    })
    dot.addEventListener('blur', hideTip)
    dot.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        hideTip()
      }
    })
  })
}
