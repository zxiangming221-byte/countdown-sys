import { useEffect, useState } from 'react'

const LEET: Record<string, string> = {
  A: '4',
  E: '3',
  O: '0',
  S: '5',
  T: '7',
  I: '1',
}

function glitchify(text: string): string {
  const chars = text.split('')
  const idxs = chars
    .map((c, i) => (LEET[c.toUpperCase()] ? i : -1))
    .filter((i) => i >= 0)
  if (idxs.length === 0) return text
  // replace 1-2 random replaceable chars
  const count = Math.min(idxs.length, 1 + Math.floor(Math.random() * 2))
  for (let k = 0; k < count; k++) {
    const pick = idxs[Math.floor(Math.random() * idxs.length)]
    const upper = LEET[chars[pick].toUpperCase()]
    if (upper) chars[pick] = upper
  }
  return chars.join('')
}

/**
 * Renders text that randomly glitches into leetspeak for ~800ms
 * every 6-10 seconds, then restores.
 */
export default function GlitchText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    setDisplay(text)
    let glitchTimer: number
    let restoreTimer: number
    let cancelled = false

    const schedule = () => {
      glitchTimer = window.setTimeout(
        () => {
          if (cancelled) return
          setDisplay(glitchify(text))
          restoreTimer = window.setTimeout(() => {
            if (cancelled) return
            setDisplay(text)
            schedule()
          }, 800)
        },
        6000 + Math.random() * 4000,
      )
    }

    schedule()
    return () => {
      cancelled = true
      window.clearTimeout(glitchTimer)
      window.clearTimeout(restoreTimer)
    }
  }, [text])

  return <span className={className}>{display}</span>
}
