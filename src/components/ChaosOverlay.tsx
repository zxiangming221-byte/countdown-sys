import { useEffect, useState } from 'react'

const CHAOS_CHARS = '01アカサタナハマヤラワ#$%&@*'

function randomLine(len: number): string {
  let s = ''
  for (let i = 0; i < len; i++) s += CHAOS_CHARS[Math.floor(Math.random() * CHAOS_CHARS.length)]
  return s
}

/**
 * 3-second full-chaos overlay for the `h a c k` easter egg:
 * bursting glitch slices + a field of random glyphs.
 */
export default function ChaosOverlay() {
  const [slices, setSlices] = useState<{ top: number; h: number; dx: number }[]>([])
  const [lines, setLines] = useState<string[]>([])

  useEffect(() => {
    const iv = window.setInterval(() => {
      setSlices(
        Array.from({ length: 7 }, () => ({
          top: Math.random() * 100,
          h: 8 + Math.random() * 70,
          dx: (Math.random() - 0.5) * 40,
        })),
      )
      setLines(Array.from({ length: 24 }, () => randomLine(90)))
    }, 90)
    return () => window.clearInterval(iv)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65] overflow-hidden">
      {/* glyph field */}
      <div className="absolute inset-0 bg-black/70 font-vt text-sm leading-tight text-[#00F48E]/45">
        {lines.map((l, i) => (
          <p key={i} className="truncate whitespace-nowrap">
            {l}
          </p>
        ))}
      </div>
      {/* bursting slices */}
      {slices.map((s, i) => (
        <div
          key={i}
          className="absolute left-0 w-full"
          style={{
            top: `${s.top}%`,
            height: s.h,
            transform: `translateX(${s.dx}px) skewX(${(Math.random() - 0.5) * 10}deg)`,
            background:
              i % 3 === 0 ? 'rgba(0,244,142,0.14)' : i % 3 === 1 ? 'rgba(255,42,0,0.10)' : 'rgba(228,232,233,0.10)',
            boxShadow: '-6px 0 0 rgba(0,244,142,.35), 6px 0 0 rgba(255,42,0,.25)',
          }}
        />
      ))}
    </div>
  )
}
