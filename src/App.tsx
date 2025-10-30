import { useEffect, useMemo, useState } from 'react'
import { DashboardPage } from '@/features/dashboard/components/DashboardPage'
import MonsterCard from '@/features/dashboard/components/MonsterCard'
import { TasksPage } from '@/features/tasks/components/TasksPage'
import { useTasksStore } from '@/features/tasks/hooks/useTasksStore'
import type { Task } from '@/features/tasks/types'
import './App.css'

type View = 'home' | 'dashboard'

const BASE_PATH = (() => {
  const value = import.meta.env.BASE_URL || '/'
  if (value === '/') return '/'
  return value.endsWith('/') ? value.slice(0, -1) : value
})()

const HOME_PATH = BASE_PATH
const DASHBOARD_PATH = BASE_PATH === '/' ? '/dashboard' : `${BASE_PATH}/dashboard`

const normalizePathname = (path: string) => {
  if (!path || path === '/') return '/'
  return path.replace(/\/+$/, '')
}

const resolveViewFromLocation = (location: Location): View => {
  const current = normalizePathname(location.pathname)
  if (current === normalizePathname(DASHBOARD_PATH)) return 'dashboard'
  if (current === normalizePathname(HOME_PATH)) return 'home'

  const params = new URLSearchParams(location.search)
  const viewParam = params.get('view')
  if (viewParam === 'dashboard') return 'dashboard'

  return 'home'
}

const EVOLUTION_STEP = 10

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date: Date, amount: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
const dayKey = (date: Date) => startOfDay(date).getTime()

function computeAchievementMetrics(tasks: Task[], now = new Date()) {
  const today = startOfDay(now)
  const todayKey = dayKey(today)
  const completionDays = new Set<number>()
  let highDoneToday = 0

  tasks.forEach((task) => {
    if (!task.completed) return
    const timestamp = new Date(task.updatedAt)
    if (Number.isNaN(timestamp.getTime())) return
    const key = dayKey(timestamp)
    completionDays.add(key)
    if (task.priority === 'high' && key === todayKey) {
      highDoneToday += 1
    }
  })

  let streak = 0
  let cursor = today
  while (completionDays.has(dayKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }

  return { streak, highDoneToday }
}

function App() {
  const [view, setView] = useState<View>('home')
  const tasksStore = useTasksStore()
  const { tasks } = tasksStore

  const completedTotal = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  )
  const { streak, highDoneToday } = useMemo(
    () => computeAchievementMetrics(tasks),
    [tasks]
  )

  const handleNavigate = (next: View) => {
    setView(next)
    if (typeof window === 'undefined') return

    const nextPath = next === 'dashboard' ? DASHBOARD_PATH : HOME_PATH
    const normalizedCurrent = normalizePathname(window.location.pathname)
    const normalizedNext = normalizePathname(nextPath)
    const state = { view: next }

    if (normalizedCurrent === normalizedNext) {
      window.history.replaceState(state, '', window.location.pathname)
      return
    }

    window.history.pushState(state, '', nextPath)
  }

  useEffect(() => {
    if (typeof window === 'undefined') return

    const initialView = resolveViewFromLocation(window.location)
    setView(initialView)

    const targetPath = initialView === 'dashboard' ? DASHBOARD_PATH : HOME_PATH
    const normalizedTarget = normalizePathname(targetPath)
    const normalizedCurrent = normalizePathname(window.location.pathname)
    const nextUrl =
      normalizedCurrent === normalizedTarget ? window.location.pathname : targetPath

    window.history.replaceState({ view: initialView }, '', nextUrl)

    const handlePopState = (event: PopStateEvent) => {
      const stateView = (event.state?.view as View | undefined) ?? null
      if (stateView) {
        setView(stateView)
        return
      }
      setView(resolveViewFromLocation(window.location))
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  return (
    <div className="app-layout">
      <div className="layout-container">
        <div className="app-chrome header-card">
          <div className="header-blob" aria-hidden="true" />
          <header className="app-topbar">
            <div className="topbar-brand">
              <span className="topbar-dot" aria-hidden="true" />
              <span className="topbar-name">Beta TODO</span>
            </div>
            <div className="topbar-actions">
              <button
                type="button"
                className="topbar-nav"
                data-nav="home"
                data-active={view === 'home'}
                onClick={() => {
                  handleNavigate('home')
                }}
              >
                Focus Planner
              </button>
              <button
                type="button"
                className="topbar-nav"
                data-nav="dashboard"
                data-active={view === 'dashboard'}
                onClick={() => {
                  handleNavigate('dashboard')
                }}
              >
                Dashboard
              </button>
            </div>
          </header>

          <section className="app-hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <span className="hero-badge">MVP Setup</span>
              <h1 id="hero-title">Stay on track with a calmer task canvas.</h1>
              <p>
                Plan deep work with balanced importance and longevity scoring, subtle priorities, and
                filters that help you glide from capture to done.
              </p>
            </div>
          </section>
        </div>
      </div>

      <main className="app-main">
        <div className="layout-container">
          {view === 'home' && (
            <div id="home" className="home-view">
              <MonsterCard
                total={completedTotal}
                step={EVOLUTION_STEP}
                streak={streak}
                highDoneToday={highDoneToday}
              />
              <TasksPage store={tasksStore} />
            </div>
          )}
          {view === 'dashboard' && (
            <div id="dashboard">
              <DashboardPage
                tasks={tasksStore.tasks}
                onNavigateHome={() => {
                  handleNavigate('home')
                }}
              />
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <small>Crafted for the Beta TODO focus suite.</small>
      </footer>
    </div>
  )
}

export default App
