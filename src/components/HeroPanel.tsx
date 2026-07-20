import type { CountdownEvent } from '@/types/event'
import {
  daysUntilEvent,
  fmtDate,
  nextOccurrence,
  secondCountdown,
  statusOf,
} from '@/lib/countdown'
import GlitchText from './GlitchText'
import ScrambleText from './ScrambleText'

const STATUS_STYLE: Record<string, { text: string; glow: string; label: string; labelText: string }> = {
  future: {
    text: 'text-[#00F48E]',
    glow: 'glow',
    label: 'DAYS REMAINING',
    labelText: 'text-[#9AA3A7]',
  },
  soon: {
    text: 'text-[#FFB000]',
    glow: 'glow-amber',
    label: 'DAYS REMAINING',
    labelText: 'text-[#FFB000]',
  },
  today: {
    text: 'text-[#00F48E]',
    glow: 'glow',
    label: 'D-DAY',
    labelText: 'text-[#E4E8E9]',
  },
  past: {
    text: 'text-[#FF2A00]',
    glow: 'glow-red',
    label: 'DAYS PASSED',
    labelText: 'text-[#FF2A00]',
  },
}

export default function HeroPanel({
  event,
  now,
}: {
  event: CountdownEvent
  now: Date
}) {
  const yearly = event.repeat === 'yearly'
  const days = daysUntilEvent(event, now)
  const status = statusOf(days)
  const style = STATUS_STYLE[status]
  const isToday = status === 'today'
  const isPast = status === 'past'
  const sc = secondCountdown(nextOccurrence(event, now), now)
  const bigNumber = isToday ? 'D-DAY' : String(Math.abs(sc ? sc.days : days))

  return (
    <section
      className="cut-corners relative bg-[#E4E8E9]/25 p-px"
      style={{
        filter: 'drop-shadow(6px 6px 0 rgba(228,232,233,.08))',
        transform: 'rotate(-0.5deg)',
      }}
    >
      <div className="cut-corners relative flex min-h-[46vh] flex-col items-center justify-center overflow-hidden bg-black/95 px-4 py-10 text-center sm:min-h-[52vh]">
        {/* giant outlined watermark wall, bleeding off the right edge */}
        <div
          aria-hidden="true"
          className="font-vt pointer-events-none absolute -right-8 top-1/2 -translate-y-1/2 select-none leading-none"
          style={{
            fontSize: '24vw',
            color: 'transparent',
            textShadow:
              '-1px 0 0 rgba(0,244,142,.10), 1px 0 0 rgba(0,244,142,.10), 0 -1px 0 rgba(0,244,142,.10), 0 1px 0 rgba(0,244,142,.10)',
          }}
        >
          {isToday ? 'D-DAY' : bigNumber}
        </div>

        <p className="font-pixel relative text-[9px] tracking-widest text-[#9AA3A7] sm:text-[10px]">
          &gt; MAIN.EVENT
        </p>

        <h1 className="font-pixel glow-w relative mt-4 max-w-full break-words text-sm leading-relaxed text-[#E4E8E9] sm:text-xl">
          {event.name}
        </h1>

        <div
          key={bigNumber}
          className={`font-vt day-flip ${style.text} ${style.glow} ${isPast ? 'jitter' : ''} relative mt-2 leading-none tabular-nums select-none`}
          style={{ fontSize: 'clamp(6rem, 22vw, 17rem)' }}
        >
          {bigNumber}
        </div>

        <GlitchText
          text={style.label}
          className={`font-pixel ${style.labelText} relative mt-2 text-[10px] tracking-widest sm:text-xs`}
        />

        {sc && (
          <div
            className={`font-vt ${style.text} ${style.glow} relative mt-4 text-4xl leading-none tabular-nums sm:text-6xl`}
          >
            <ScrambleText text={sc.hms} mode="change" duration={260} />
          </div>
        )}

        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-3">
          <span className="font-vt glow-w border border-[#E4E8E9]/25 bg-black/60 px-3 py-1 text-xl text-[#E4E8E9]">
            {yearly ? `next: ${fmtDate(nextOccurrence(event, now))}` : event.date}
          </span>
          {yearly && (
            <span className="font-pixel border border-[#9AA3A7]/50 bg-black/60 px-3 py-1.5 text-[9px] tracking-wider text-[#9AA3A7]">
              ↻ ANNUAL
            </span>
          )}
          {event.category && (
            <span className="font-pixel border border-[#FFB000]/70 bg-black/60 px-3 py-1.5 text-[9px] tracking-wider text-[#FFB000]">
              [{event.category.toUpperCase()}]
            </span>
          )}
        </div>

        {event.note && (
          <p className="font-term relative mt-4 max-w-md text-sm text-[#9AA3A7]">
            &gt; {event.note}
          </p>
        )}
      </div>
    </section>
  )
}
