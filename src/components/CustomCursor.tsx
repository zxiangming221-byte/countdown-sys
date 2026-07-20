import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './ScrambleText'

interface Ghost {
  id: number
  x: number
  y: number
  ch: string
}

const TRAIL_CHARS = '01#$%&アカサタナ'

/**
 * Crosshair cursor with a live coordinate readout and fast-decaying
 * character ghosts on rapid movement. Desktop (fine pointer) only.
 */
export default function CustomCursor() {
  const [enabled] = useState(
    () =>
      !prefersReducedMotion() &&
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches,
  )
  const [pos, setPos] = useState({ x: -100, y: -100 })
  const [ghosts, setGhosts] = useState<Ghost[]>([])
  const last = useRef({ x: 0, y: 0, t: 0 })
  const ghostId = useRef(0)
  const rafPending = useRef(false)

  useEffect(() => {
    if (!enabled) return
    document.body.classList.add('cds-crosshair')

    const onMove = (e: MouseEvent) => {
      if (rafPending.current) return
      rafPending.current = true
      window.requestAnimationFrame(() => {
        rafPending.current = false
        setPos({ x: e.clientX, y: e.clientY })
        const now = performance.now()
        const dx = e.clientX - last.current.x
        const dy = e.clientY - last.current.y
        const speed = Math.hypot(dx, dy) / Math.max(1, now - last.current.t)
        last.current = { x: e.clientX, y: e.clientY, t: now }
        if (speed > 1.6) {
          const g: Ghost = {
            id: ghostId.current++,
            x: e.clientX - dx * 0.3,
            y: e.clientY - dy * 0.3,
            ch: TRAIL_CHARS[Math.floor(Math.random() * TRAIL_CHARS.length)],
          }
          setGhosts((prev) => [...prev.slice(-2), g])
          window.setTimeout(() => {
            setGhosts((prev) => prev.filter((p) => p.id !== g.id))
          }, 380)
        }
      })
    }

    window.addEventListener('mousemove', onMove)
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.body.classList.remove('cds-crosshair')
    }
  }, [enabled])

  if (!enabled) return null

  const p = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, '0')

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      {/* crosshair */}
      <div
        className="absolute"
        style={{ left: pos.x, top: pos.y, transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2 top-1/2 h-[18px] w-px -translate-x-1/2 -translate-y-1/2 bg-[#00F48E]/80" />
        <div className="absolute left-1/2 top-1/2 h-px w-[18px] -translate-x-1/2 -translate-y-1/2 bg-[#00F48E]/80" />
        <div className="absolute left-1/2 top-1/2 h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 border border-[#00F48E]" />
      </div>
      {/* coordinate readout */}
      <div
        className="font-vt absolute whitespace-nowrap text-sm text-[#00F48E]/70 tabular-nums"
        style={{ left: pos.x + 14, top: pos.y + 12 }}
      >
        X:{p(pos.x)} Y:{p(pos.y)}
      </div>
      {/* movement ghosts */}
      {ghosts.map((g) => (
        <span
          key={g.id}
          className="font-vt absolute text-lg text-[#00F48E]"
          style={{
            left: g.x,
            top: g.y,
            animation: 'ghost-fade 380ms steps(4) both',
          }}
        >
          {g.ch}
        </span>
      ))}
      <style>{`@keyframes ghost-fade { from { opacity: .8; } to { opacity: 0; transform: translateY(-6px); } }`}</style>
    </div>
  )
}
