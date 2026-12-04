import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from '@/components/pogo'
import { localDay } from '@/domain/format'

export interface CalendarItem {
  id: string
  date: string // ISO
  label: string
  to: string
}

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const key = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

/**
 * Calendario mensual (lunes primero) que encaja en el ancho sin scroll, como Google Calendar y Calendario de
 * Apple: 7 columnas iguales, el numero del dia y, debajo, chips de una linea (2 en movil, 3 en escritorio) con
 * "+N" si hay mas. Pulsar un dia lista sus conciertos debajo (en escritorio, cada chip enlaza directo).
 */
export function MonthCalendar({ items }: { items: CalendarItem[] }) {
  const first = useMemo(() => {
    const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date))
    const d = sorted.length ? new Date(sorted[0].date) : new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [items])
  const [cursor, setCursor] = useState(first)
  const [selected, setSelected] = useState<string | null>(null)

  const byDay = useMemo(() => {
    const m = new Map<string, CalendarItem[]>()
    for (const it of items) {
      const k = localDay(it.date)
      m.set(k, [...(m.get(k) ?? []), it])
    }
    return m
  }, [items])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7) cells.push(null)
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(cursor)
  const today = new Date()
  const todayKey = key(today.getFullYear(), today.getMonth(), today.getDate())
  const go = (delta: number) => {
    setCursor(new Date(year, month + delta, 1))
    setSelected(null)
  }
  const arrow =
    'grid size-9 place-items-center !rounded-full !border-0 !bg-transparent !p-0 text-pogo-100 hover:!bg-pogo-900'
  const selectedList = selected ? (byDay.get(selected) ?? []) : []

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="m-0 text-[20px] leading-6 text-pogo-100 capitalize md:text-[24px]">
          {monthName} <span className="text-pogo-400">{year}</span>
        </p>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous month" className={arrow} onClick={() => go(-1)}>
            <ChevronRight className="rotate-180" />
          </button>
          <button type="button" aria-label="Next month" className={arrow} onClick={() => go(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-[12px] leading-3 font-semibold text-pogo-400">
        {DAYS.map((d) => (
          <span key={d} className="pb-2">
            {d}
          </span>
        ))}
      </div>
      <div className="enter border-t border-pogo-700">
        {weeks.map((w, i) => (
          <div key={i} className="grid grid-cols-7 border-b border-pogo-700">
            {w.map((day, j) => {
              if (!day) return <div key={j} />
              const k = key(year, month, day)
              const list = byDay.get(k) ?? []
              const max = 3
              const isToday = k === todayKey
              const on = selected === k
              return (
                <div
                  key={j}
                  role="button"
                  tabIndex={0}
                  aria-label={`${monthName} ${day}${list.length ? `, ${list.length} gig${list.length === 1 ? '' : 's'}` : ''}`}
                  aria-pressed={on}
                  onClick={() => setSelected(on ? null : k)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelected(on ? null : k)
                    }
                  }}
                  className={`flex min-h-[64px] min-w-0 cursor-pointer flex-col items-center gap-1 px-[2px] pt-1 pb-1 md:min-h-[104px] md:items-stretch md:px-1 md:pt-2 ${
                    on ? 'bg-pogo-900' : 'hover:bg-pogo-900'
                  } ${j > 0 ? 'border-l border-pogo-700' : ''}`}
                >
                  <span
                    className={`grid size-6 place-items-center self-center rounded-full text-[12px] leading-3 md:self-start md:text-[14px] ${
                      isToday ? 'bg-lime font-semibold text-pogo-900' : 'text-pogo-100'
                    }`}
                  >
                    {day}
                  </span>
                  {list.slice(0, max).map((it, n) => (
                    <span key={it.id} className={`w-full min-w-0 ${n >= 2 ? 'hidden md:block' : ''}`}>
                      <span className="block truncate rounded-[3px] bg-lime/20 px-1 text-[10px] leading-4 text-lime md:hidden">
                        {it.label}
                      </span>
                      <Link
                        to={it.to}
                        onClick={(e) => e.stopPropagation()}
                        className="hidden truncate rounded-[3px] bg-lime/20 px-2 text-[12px] leading-5 text-lime no-underline hover:bg-lime/30 hover:no-underline md:block"
                      >
                        {it.label}
                      </Link>
                    </span>
                  ))}
                  {list.length > 2 && (
                    <span className={`px-1 text-[10px] leading-4 text-pogo-400 md:hidden`}>+{list.length - 2}</span>
                  )}
                  {list.length > max && (
                    <span className="hidden px-2 text-[12px] leading-5 text-pogo-400 md:block">+{list.length - max}</span>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {selected && (
        <div className="mt-6">
          <p className="m-0 mb-3 text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-400 uppercase">
            {new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(
              new Date(`${selected}T12:00:00`),
            )}
          </p>
          {selectedList.length === 0 ? (
            <p className="m-0 text-[14px] leading-[19px] text-pogo-400">No gigs this day.</p>
          ) : (
            <ul className="enter-rows m-0 flex list-none flex-col gap-3 p-0">
              {selectedList.map((it) => (
                <li key={it.id} className="m-0 list-none">
                  <Link to={it.to} className="text-[16px] leading-6 text-pogo-100 no-underline hover:no-underline">
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
