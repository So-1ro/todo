import type { Task } from '@/features/tasks/types'
import type { DashboardWidgetDefinition, DashboardWidgetKey } from './DashboardPage'
import { InsightCard } from './InsightCard'

interface DashboardInsightsProps {
  widgetIds: DashboardWidgetKey[]
  definitions: Record<DashboardWidgetKey, DashboardWidgetDefinition>
  tasks: Task[]
  maxPreview?: number
  onRemoveWidget: (id: DashboardWidgetKey) => void
  onClickTodo?: (id: string) => void
}

export function DashboardInsights({
  widgetIds,
  definitions,
  tasks,
  maxPreview,
  onRemoveWidget,
  onClickTodo,
}: DashboardInsightsProps) {
  if (widgetIds.length === 0) {
    return null
  }

  return (
    <div className="dashboard-widgets-grid">
      {widgetIds.map((id) => {
        const definition = definitions[id]

        return (
          <InsightCard
            key={id}
            title={definition.label}
            kind={definition.id}
            description={definition.description}
            allTodos={tasks}
            maxPreview={maxPreview}
            onRemove={() => {
              onRemoveWidget(id)
            }}
            onClickTodo={onClickTodo}
          />
        )
      })}
    </div>
  )
}
