import { useEffect } from 'react'
import type { ReactNode } from 'react'

const GHOST_SPRITE_ID = 'ghost-sprite-defs'

function ensureSpriteSheetInjected() {
  if (typeof document === 'undefined') return
  if (document.getElementById(GHOST_SPRITE_ID)) return

  const sprite = document.createElement('div')
  sprite.id = GHOST_SPRITE_ID
  sprite.style.position = 'absolute'
  sprite.style.width = '0'
  sprite.style.height = '0'
  sprite.style.overflow = 'hidden'
  sprite.innerHTML = `
<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
  <!-- Lv1 -->
  <symbol id="ghost-lv1" viewBox="0 0 16 16">
    <style>.w{fill:#FFFFFF}.i{fill:#222222}.b2{fill:#FFD7A8}</style>
    <rect x="6" y="4" width="4" height="1" class="b2"/>
    <rect x="5" y="5" width="6" height="1" class="b2"/>
    <rect x="5" y="6" width="6" height="1" class="b2"/>
    <rect x="5" y="7" width="6" height="1" class="b2"/>
    <rect x="6" y="8" width="4" height="1" class="b2"/>
  </symbol>

  <!-- Lv2 -->
  <symbol id="ghost-lv2" viewBox="0 0 16 16">
    <style>.b2{fill:#FFD7A8}.w{fill:#FFFFFF}.i{fill:#222222}</style>
    <rect x="5" y="4" width="6" height="1" class="b2"/>
    <rect x="4" y="5" width="8" height="1" class="b2"/>
    <rect x="4" y="6" width="8" height="1" class="b2"/>
    <rect x="4" y="7" width="8" height="1" class="b2"/>
    <rect x="5" y="8" width="6" height="1" class="b2"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
  </symbol>

  <!-- Lv3 -->
  <symbol id="ghost-lv3" viewBox="0 0 16 16">
    <style>.b{fill:#FFB65B}.w{fill:#FFFFFF}.i{fill:#222222}</style>
    <rect x="4" y="4" width="8" height="1" class="b"/>
    <rect x="3" y="5" width="10" height="1" class="b"/>
    <rect x="3" y="6" width="10" height="1" class="b"/>
    <rect x="3" y="7" width="10" height="1" class="b"/>
    <rect x="3" y="8" width="10" height="1" class="b"/>
    <rect x="4" y="9" width="8" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
  </symbol>

  <!-- Lv4 -->
  <symbol id="ghost-lv4" viewBox="0 0 16 16">
    <style>.b{fill:#FFB65B}.w{fill:#FFFFFF}.i{fill:#222222}</style>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="1" y="7" width="1" height="1" class="b"/><rect x="14" y="7" width="1" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
  </symbol>

  <!-- Lv5 -->
  <symbol id="ghost-lv5" viewBox="0 0 16 16">
    <style>.b{fill:#FF8440}.w{fill:#FFFFFF}.i{fill:#222222}.ck{fill:#DA8560}</style>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
    <rect x="5" y="7" width="1" height="1" class="ck"/><rect x="10" y="7" width="1" height="1" class="ck"/>
  </symbol>

  <!-- Lv6 -->
  <symbol id="ghost-lv6" viewBox="0 0 16 16">
    <style>.b{fill:#FF8440}.w{fill:#FFFFFF}.i{fill:#222222}.cool{fill:#BFC8C7}</style>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="2" y="9" width="1" height="1" class="cool"/><rect x="13" y="9" width="1" height="1" class="cool"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
    <rect x="11" y="5" width="1" height="1" class="w"/>
  </symbol>

  <!-- Lv7 -->
  <symbol id="ghost-lv7" viewBox="0 0 16 16">
    <style>.b{fill:#FF8440}.w{fill:#FFFFFF}.i{fill:#222222}.c{fill:#DA8560}</style>
    <rect x="7" y="2" width="1" height="1" class="c"/>
    <rect x="6" y="3" width="1" height="1" class="c"/><rect x="8" y="3" width="1" height="1" class="c"/>
    <rect x="7" y="3" width="1" height="1" class="w"/>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
  </symbol>

  <!-- Lv8 -->
  <symbol id="ghost-lv8" viewBox="0 0 16 16">
    <style>.b{fill:#FF8440}.w{fill:#FFFFFF}.i{fill:#222222}.a1{fill:#FFD7A8}.a2{fill:#FFB65B}</style>
    <rect x="2" y="3" width="12" height="1" class="a1"/>
    <rect x="1" y="4" width="14" height="1" class="a2"/>
    <rect x="1" y="10" width="14" height="1" class="a1"/>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="i"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="i"/>
  </symbol>

  <!-- Lv9 -->
  <symbol id="ghost-lv9" viewBox="0 0 16 16">
    <style>.b{fill:#FF8440}.w{fill:#FFFFFF}.cool{fill:#BFC8C7}</style>
    <rect x="5" y="2" width="6" height="1" class="cool"/>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="cool"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="cool"/>
  </symbol>

  <!-- Lv10（パルス） -->
  <symbol id="ghost-lv10" viewBox="0 0 16 16">
    <style><![CDATA[
      .b{fill:#FF8440}.w{fill:#FFFFFF}.cool{fill:#BFC8C7}.a{fill:#FFB65B;opacity:.35}
      @keyframes pulse{0%,100%{opacity:.15}50%{opacity:.55}}
    ]]></style>
    <rect x="1" y="3" width="14" height="1" class="a" style="animation:pulse 1.2s infinite steps(2)"/>
    <rect x="1" y="10" width="14" height="1" class="a" style="animation:pulse 1.2s infinite steps(2)"/>
    <rect x="2" y="2" width="12" height="1" class="a" style="animation:pulse 1.2s infinite steps(2)"/>
    <rect x="3" y="4" width="10" height="1" class="b"/>
    <rect x="2" y="5" width="12" height="1" class="b"/>
    <rect x="2" y="6" width="12" height="1" class="b"/>
    <rect x="2" y="7" width="12" height="1" class="b"/>
    <rect x="2" y="8" width="12" height="1" class="b"/>
    <rect x="3" y="9" width="10" height="1" class="b"/>
    <rect x="6" y="6" width="1" height="1" class="w"/><rect x="7" y="6" width="1" height="1" class="cool"/>
    <rect x="8" y="6" width="1" height="1" class="w"/><rect x="9" y="6" width="1" height="1" class="cool"/>
  </symbol>
</svg>`

  document.body.appendChild(sprite)
}

interface MonsterCardProps {
  total: number // 全完了数
  step: number // 1レベルに必要な完了数（EVOLUTION_STEP）
  level?: number // 1..10（計算済みでもOK）
  streak: number // 連続達成日数
  highDoneToday?: number // 今日のHigh完了数（任意）
}

const MAX_LEVEL = 10

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function toLevel(total: number, step: number) {
  if (!step) return 1
  return clamp(Math.floor(total / step) + 1, 1, MAX_LEVEL)
}

function levelProgress(total: number, step: number) {
  const level = toLevel(total, step)
  const startAt = (level - 1) * step
  const doneInLevel = total - startAt
  const remaining = Math.max(0, step - doneInLevel)
  const ratio = step ? Math.min(1, doneInLevel / step) : 0
  return { level, ratio, remaining, doneInLevel }
}

export default function MonsterCard({
  total,
  step,
  level: givenLevel,
  streak,
  highDoneToday = 0,
}: MonsterCardProps) {
  useEffect(() => {
    ensureSpriteSheetInjected()
  }, [])

  const { level: computedLevel, ratio, remaining } = levelProgress(total, step)
  const levelNumber = givenLevel ?? computedLevel
  const progressPercent = Math.max(0, Math.min(100, ratio * 100))
  const progressDisplay = Math.round(progressPercent)

  return (
    <section className="card dashboard-card monster-card">
      <div className="monster-card-content">
        <div className="monster-card-figure">
          <svg
            viewBox="0 0 16 16"
            width="96"
            height="96"
            shapeRendering="crispEdges"
            aria-label={`Level ${levelNumber.toString()} ghost`}
          >
            <use href={`#ghost-lv${levelNumber.toString()}`} />
          </svg>
        </div>

        <div className="monster-card-info">
          <div className="monster-card-header">
            <div className="monster-card-total">
              {total} completed
            </div>
            <div className="monster-card-meta">
              <span className="monster-card-pill">
                <span className="monster-card-dot" />
                Lv.{levelNumber}
              </span>
              <span className="monster-card-pill" title="連続達成日数">
                <ShieldIcon className="monster-card-icon" />
                Streak {streak}d
              </span>
            </div>
          </div>

          <div className="monster-card-progress">
            <div className="monster-card-progress-head">
              <span>Next evolution</span>
              <span>in {remaining}</span>
            </div>
            <div
              className="monster-card-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressDisplay}
            >
              <div
                className="monster-card-progress-fill"
                style={{ width: `${progressPercent.toFixed(2)}%` }}
              />
              <div className="monster-card-progress-grid" aria-hidden>
                {Array.from({ length: 10 }).map((_, index) => (
                  <span
                    key={index}
                    className="monster-card-progress-tick"
                    style={{ left: `${((index + 1) * 10).toString()}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="monster-card-footer">
            {highDoneToday > 0 && <Badge>+{highDoneToday * 3} XP (High)</Badge>}
            <Badge variant="soft">Best Streak: {Math.max(streak, 0)}d</Badge>
          </div>
        </div>
      </div>
    </section>
  )
}

function Badge({
  children,
  variant = 'solid',
  className = '',
}: {
  children: ReactNode
  variant?: 'solid' | 'soft'
  className?: string
}) {
  const base = 'monster-card-badge'
  const styles = variant === 'soft' ? 'monster-card-badge--soft' : 'monster-card-badge--solid'
  return <span className={[base, styles, className].filter(Boolean).join(' ')}>{children}</span>
}

function ShieldIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="currentColor" d="M12 2l7 3v6c0 5-3.4 9.4-7 11-3.6-1.6-7-6-7-11V5l7-3z" />
    </svg>
  )
}
