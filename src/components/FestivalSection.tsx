import { useMemo } from 'react'
import { upcomingFestivals } from '@/lib/festivals'
import { pad2, parseLocalDate, secondCountdown, secondLabel } from '@/lib/countdown'
import SectionTitle from './SectionTitle'
import ScrambleText from './ScrambleText'

export default function FestivalSection({ now }: { now: Date }) {
  const festivals = useMemo(
    () => upcomingFestivals(now, 8),
    // recompute once per day boundary
    [now.toDateString()], // eslint-disable-line react-hooks/exhaustive-deps
  )

  if (festivals.length === 0) return null

  return (
    <section>
      <SectionTitle text="UPCOMING.FESTIVALS" count={festivals.length} />
      <div className="term-panel divide-y divide-[#E4E8E9]/10">
        {festivals.map((f, i) => {
          const isToday = f.days === 0
          const isSoon = f.days > 0 && f.days <= 7
          const dayCls = isToday
            ? 'text-[#00F48E] glow'
            : isSoon
              ? 'text-[#FFB000] glow-amber'
              : 'text-[#E4E8E9] glow-w'
          const sc = secondCountdown(parseLocalDate(f.date), now)
          const label = sc ? (isToday ? `TODAY ${sc.hms}` : secondLabel(sc)) : `${pad2(f.days)}D`
          return (
            <div
              key={`${f.en}-${f.date}`}
              className={`flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#E4E8E9]/5 ${
                isToday ? 'bg-[#00F48E]/8' : ''
              }`}
            >
              <span className="font-vt w-10 shrink-0 text-xl text-[#9AA3A7]/60 tabular-nums">
                #{String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
                <span className="font-term glow-w text-sm text-[#E4E8E9]">{f.zh}</span>
                <span className="font-pixel truncate text-[8px] tracking-wider text-[#9AA3A7]/70">
                  {f.en}
                </span>
              </div>
              <span className="font-vt hidden shrink-0 text-xl text-[#9AA3A7] tabular-nums sm:inline">
                {f.date}
              </span>
              <span
                className={`font-vt shrink-0 whitespace-nowrap text-right text-lg tabular-nums sm:text-xl ${dayCls}`}
              >
                <ScrambleText text={label} mode="change" duration={260} />
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
