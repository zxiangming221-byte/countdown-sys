import { useRef } from 'react'
import type { CountdownEvent } from '@/types/event'
import { daysUntilEvent } from '@/lib/countdown'

function fmtUptime(ms: number): string {
  const s = Math.floor(ms / 1000)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`
}

export default function SystemStats({
  events,
  now,
}: {
  events: CountdownEvent[]
  now: Date
}) {
  const bootAt = useRef(Date.now())
  const upcoming = events
    .map((e) => daysUntilEvent(e, now))
    .filter((d) => d >= 0)
    .sort((a, b) => a - b)
  const nearest = upcoming.length > 0 ? `${upcoming[0]}D` : '--'
  const p = (n: number) => String(n).padStart(2, '0')
  const clock = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`

  return (
    <div className="font-term flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-[#E4E8E9]/15 bg-black px-4 py-1.5 text-[10px] tracking-wider text-[#9AA3A7] sm:justify-between sm:px-6">
      <span>
        TRACKED: <span className="text-[#E4E8E9]">{events.length}</span> EVENTS
      </span>
      <span>
        NEAREST: <span className="glow text-[#00F48E]">{nearest}</span>
      </span>
      <span className="tabular-nums">
        UPTIME: <span className="text-[#E4E8E9]">{fmtUptime(now.getTime() - bootAt.current)}</span>
      </span>
      <span className="tabular-nums">
        LOCAL: <span className="text-[#E4E8E9]">{clock}</span>
      </span>
    </div>
  )
}
