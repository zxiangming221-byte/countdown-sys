import { useState, type CSSProperties } from 'react'
import type { CountdownEvent } from '@/types/event'
import {
  daysLabel,
  daysUntilEvent,
  fmtDate,
  hashNoise,
  nextOccurrence,
  secondCountdown,
  secondLabel,
  statusOf,
} from '@/lib/countdown'
import ScrambleText from './ScrambleText'

const STATUS_TEXT: Record<string, string> = {
  future: 'text-[#00F48E] glow',
  soon: 'text-[#FFB000] glow-amber',
  today: 'text-[#00F48E] glow',
  past: 'text-[#FF2A00] glow-red jitter',
}

interface Props {
  event: CountdownEvent
  now: Date
  isMain: boolean
  onEdit: (e: CountdownEvent) => void
  onDelete: (e: CountdownEvent) => void
  onPin: (e: CountdownEvent) => void
}

const btnBase = 'cursor-pointer border px-2 py-1 transition-colors'

export default function EventCard({ event, now, isMain, onEdit, onDelete, onPin }: Props) {
  const yearly = event.repeat === 'yearly'
  const days = daysUntilEvent(event, now)
  const status = statusOf(days)
  const isPast = status === 'past'
  const sc = secondCountdown(nextOccurrence(event, now), now)

  // deterministic broken-grid placement
  const tilt = (hashNoise(event.id, 1) * 2.4 - 1.2).toFixed(2)
  const dy = Math.floor(hashNoise(event.id, 2) * 12)
  const slotStyle = {
    '--tilt': `${tilt}deg`,
    '--dy': `${dy}px`,
  } as CSSProperties

  const [hoverNonce, setHoverNonce] = useState(0)
  const [tapped, setTapped] = useState(false)

  return (
    <div
      className={`card-slot ${tapped ? 'slot-focused' : ''}`}
      style={slotStyle}
      onClick={() => setTapped((v) => !v)}
    >
      <article
        className={`term-panel term-panel-hover flex h-full flex-col gap-3 p-4 ${
          isPast ? 'past-flicker opacity-60' : ''
        }`}
        onMouseEnter={() => setHoverNonce((n) => n + 1)}
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-pixel glow-w break-words text-[10px] leading-relaxed text-[#E4E8E9]">
            <ScrambleText text={event.name} mode="trigger" triggerKey={hoverNonce} duration={300} />
          </h3>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {isMain && (
              <span className="font-pixel glow border border-[#00F48E]/70 px-1.5 py-0.5 text-[8px] text-[#00F48E]">
                MAIN
              </span>
            )}
            {yearly && (
              <span className="font-pixel border border-[#9AA3A7]/50 bg-[#E4E8E9]/5 px-1.5 py-0.5 text-[8px] text-[#9AA3A7]">
                ↻ ANNUAL
              </span>
            )}
          </div>
        </div>

        <div className={`font-vt leading-none tabular-nums ${STATUS_TEXT[status]}`}>
          {isPast || !sc ? (
            <span className="text-4xl">{daysLabel(days)}</span>
          ) : days === 0 ? (
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-4xl">D-DAY</span>
              <span className="text-2xl">{sc.hms}</span>
            </span>
          ) : (
            <span className="text-3xl whitespace-nowrap sm:text-4xl">
              <ScrambleText text={secondLabel(sc)} mode="change" duration={280} />
            </span>
          )}
        </div>

        <div className="font-term flex flex-wrap items-center gap-2 text-xs text-[#9AA3A7]">
          <span className="tabular-nums">
            {yearly ? `next: ${fmtDate(nextOccurrence(event, now))}` : event.date}
          </span>
          {event.category && (
            <span className="border border-[#FFB000]/60 bg-[#FFB000]/10 px-1.5 py-0.5 text-[10px] uppercase text-[#FFB000]">
              {event.category}
            </span>
          )}
        </div>

        {event.note && (
          <p className="font-term line-clamp-2 text-xs text-[#9AA3A7]/70">&gt; {event.note}</p>
        )}

        <div
          className="font-term mt-auto flex gap-2 border-t border-[#E4E8E9]/12 pt-3 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onPin(event)}
            className={`${btnBase} border-[#E4E8E9]/25 text-[#9AA3A7] hover:border-[#00F48E]/70 hover:text-[#00F48E]`}
          >
            [PIN]
          </button>
          <button
            type="button"
            onClick={() => onEdit(event)}
            className={`${btnBase} border-[#E4E8E9]/25 text-[#9AA3A7] hover:border-[#00F48E]/70 hover:text-[#00F48E]`}
          >
            [EDIT]
          </button>
          <button
            type="button"
            onClick={() => onDelete(event)}
            className={`${btnBase} border-[#FF2A00]/50 text-[#FF2A00]/80 hover:border-[#FF2A00] hover:bg-[#FF2A00]/15 hover:text-[#FF2A00]`}
          >
            [DEL]
          </button>
        </div>
      </article>
    </div>
  )
}
