import type { CountdownEvent } from '@/types/event'
import {
  daysLabel,
  daysUntilEvent,
  nextOccurrence,
  secondCountdown,
  secondLabel,
  statusOf,
} from '@/lib/countdown'

function TickerItems({ events, now }: { events: CountdownEvent[]; now: Date }) {
  return (
    <>
      {events.map((e) => {
        const days = daysUntilEvent(e, now)
        const status = statusOf(days)
        const color =
          status === 'past'
            ? 'text-[#FF2A00]'
            : status === 'soon'
              ? 'text-[#FFB000]'
              : 'text-[#00F48E]'
        const sc = secondCountdown(nextOccurrence(e, now), now)
        const label = status === 'past' || !sc ? daysLabel(days) : secondLabel(sc)
        return (
          <span key={e.id} className="mx-6 flex items-center gap-3 whitespace-nowrap">
            <span className="font-pixel glow-w text-[9px] text-[#E4E8E9]">{e.name}</span>
            {e.repeat === 'yearly' && <span className="text-[#9AA3A7]">↻</span>}
            <span className="text-[#9AA3A7]/60">▸</span>
            <span className={`font-vt glow text-xl tabular-nums ${color}`}>{label}</span>
          </span>
        )
      })}
    </>
  )
}

export default function Ticker({ events, now }: { events: CountdownEvent[]; now: Date }) {
  if (events.length === 0) return null

  // pad short lists so the loop always has enough width, then duplicate for -50% loop
  let padded = [...events]
  while (padded.length < 6) padded = [...padded, ...events]
  const half = padded

  return (
    <div className="marquee overflow-hidden border-t border-[#E4E8E9]/15 bg-black py-2">
      <div className="marquee-track">
        <div className="flex items-center">
          <TickerItems events={half} now={now} />
        </div>
        <div className="flex items-center" aria-hidden="true">
          <TickerItems events={half} now={now} />
        </div>
      </div>
    </div>
  )
}
