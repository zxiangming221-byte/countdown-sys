import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './ScrambleText'

const WAVE_CHARS = '01アイウエオカキクケコサシスセソタチツテト#$%&'

function randomRow(len: number): string {
  let s = ''
  for (let i = 0; i < len; i++) s += WAVE_CHARS[Math.floor(Math.random() * WAVE_CHARS.length)]
  return s
}

/**
 * Corruption wave: every 45-90s a glitch band of binary/katakana sweeps
 * top-to-bottom in ~1.2s while the page shakes a few px.
 * Disabled under prefers-reduced-motion; slower cadence on mobile.
 */
export default function CorruptionWave({ onShake }: { onShake: (active: boolean) => void }) {
  const [active, setActive] = useState(false)
  const [rows, setRows] = useState<string[]>([])
  const onShakeRef = useRef(onShake)
  onShakeRef.current = onShake

  useEffect(() => {
    if (prefersReducedMotion()) return
    const mobile = window.innerWidth < 640
    let t1 = 0
    let t2 = 0
    let t3 = 0
    let dead = false

    const fire = () => {
      t1 = window.setTimeout(
        () => {
          if (dead) return
          setActive(true)
          onShakeRef.current(true)
          t2 = window.setInterval(() => {
            setRows([randomRow(64), randomRow(64), randomRow(64), randomRow(64)])
          }, 60)
          t3 = window.setTimeout(() => {
            window.clearInterval(t2)
            if (!dead) {
              setActive(false)
              onShakeRef.current(false)
            }
            fire()
          }, 1250)
        },
        (mobile ? 90_000 : 45_000) + Math.random() * 45_000,
      )
    }

    fire()
    return () => {
      dead = true
      window.clearTimeout(t1)
      window.clearTimeout(t3)
      window.clearInterval(t2)
      onShakeRef.current(false)
    }
  }, [])

  if (!active) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 z-[55] overflow-hidden"
      style={{ animation: 'wave-sweep 1.2s steps(24) both' }}
    >
      <div className="border-y border-[#00F48E]/40 bg-black/85 py-1">
        {rows.map((r, i) => (
          <p
            key={i}
            className="font-vt glow truncate whitespace-nowrap text-center text-lg leading-tight text-[#00F48E]"
          >
            {r}
          </p>
        ))}
      </div>
      <style>{`@keyframes wave-sweep { from { top: -12%; } to { top: 108%; } }`}</style>
    </div>
  )
}
