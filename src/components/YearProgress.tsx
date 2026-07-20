/** Year progress bar: `2026 [████████████░░░░░░] 55.2%` — recomputed live. */
export default function YearProgress({ now }: { now: Date }) {
  const y = now.getFullYear()
  const start = new Date(y, 0, 1).getTime()
  const end = new Date(y + 1, 0, 1).getTime()
  const frac = Math.min(1, Math.max(0, (now.getTime() - start) / (end - start)))
  const cells = 22
  const filled = Math.floor(frac * cells)
  const bar = '█'.repeat(filled) + '░'.repeat(cells - filled)

  return (
    <div className="font-vt flex items-baseline justify-center gap-3 text-lg text-[#9AA3A7] sm:text-xl">
      <span className="text-[#E4E8E9]">{y}</span>
      <span className="glow whitespace-nowrap text-[#00F48E]/80 tabular-nums">
        [{bar}]
      </span>
      <span className="tabular-nums">{(frac * 100).toFixed(1)}%</span>
    </div>
  )
}
