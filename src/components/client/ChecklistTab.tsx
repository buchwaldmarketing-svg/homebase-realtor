'use client'

import { useState } from 'react'
import type { Realtor, ChecklistItem, ChecklistProgress } from '@/types'

type Props = {
  realtor: Realtor
  items: ChecklistItem[]
  progress: ChecklistProgress[]
  onToggle: (itemId: string) => void
}

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

export function ChecklistTab({ realtor, items, progress, onToggle }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const doneCount = progress.length
  const pct = items.length > 0 ? (doneCount / items.length) * 100 : 0

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="px-5 pt-8 pb-2">
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          Your Journey
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {doneCount} of {items.length} steps completed
        </p>
      </div>

      {/* Progress bar */}
      <div className="mx-5 my-5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: realtor.accent_color }}
        />
      </div>

      {/* Items */}
      <div className="px-5 flex flex-col gap-2.5">
        {items.map(item => {
          const done = progress.some(p => p.item_id === item.id)
          const open = expanded === item.id

          return (
            <div
              key={item.id}
              className="rounded-2xl border overflow-hidden transition-colors"
              style={{
                background: '#fff',
                borderColor: done ? `${realtor.accent_color}40` : 'var(--border-light)',
              }}
            >
              <button
                className="w-full flex items-center gap-3.5 px-4 py-4 text-left"
                onClick={() => setExpanded(open ? null : item.id)}
              >
                {/* Checkbox */}
                <button
                  className="w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                  style={
                    done
                      ? { background: realtor.accent_color, borderColor: realtor.accent_color, color: '#fff' }
                      : { borderColor: '#D1D5DB' }
                  }
                  onClick={e => { e.stopPropagation(); onToggle(item.id) }}
                >
                  {done && <CheckIcon />}
                </button>

                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-semibold"
                    style={{ textDecoration: done ? 'line-through' : 'none', color: done ? '#9CA3AF' : 'var(--text)' }}
                  >
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{item.description}</p>
                </div>

                <span className="text-gray-300 flex-shrink-0">
                  <ChevronIcon open={open} />
                </span>
              </button>

              {open && (
                <div className="px-4 pb-4 pl-[72px] text-sm text-gray-500 leading-relaxed">
                  {item.detail}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {doneCount === items.length && items.length > 0 && (
        <div
          className="mx-5 mt-5 p-5 rounded-2xl text-center"
          style={{ background: `${realtor.accent_color}10` }}
        >
          <p className="text-2xl mb-2">🎉</p>
          <p className="font-semibold text-sm" style={{ color: realtor.accent_color }}>
            You&apos;ve completed every step.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {realtor.name.split(' ')[0]} is ready to get you to the finish line.
          </p>
        </div>
      )}
    </div>
  )
}

export default ChecklistTab
