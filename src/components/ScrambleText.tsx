import { useEffect, useRef, useState } from 'react'

const GLYPHS = '01アイウエオカキクケコサシスセソ#$%&@*+='

function scrambleTail(s: string): string {
  let out = ''
  for (const c of s) out += c === ' ' || c === ':' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
  return out
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

interface Props {
  text: string
  className?: string
  /**
   * 'change'  — scramble whenever text changes (ignoring seconds-only changes for clock-like strings)
   * 'trigger' — scramble when triggerKey changes
   * 'none'    — never scramble
   */
  mode?: 'change' | 'trigger' | 'none'
  triggerKey?: string | number
  duration?: number
}

/**
 * Slot-machine decode text: on trigger, chars resolve left-to-right from
 * random glyphs to the final string over `duration` ms.
 */
export default function ScrambleText({
  text,
  className,
  mode = 'change',
  triggerKey,
  duration = 320,
}: Props) {
  const [display, setDisplay] = useState(text)
  const prevText = useRef(text)
  const prevKey = useRef(triggerKey)
  const mounted = useRef(false)

  useEffect(() => {
    if (prefersReducedMotion() || mode === 'none') {
      setDisplay(text)
      prevText.current = text
      return
    }

    const first = !mounted.current
    mounted.current = true

    let shouldScramble = false
    if (mode === 'trigger') {
      shouldScramble = prevKey.current !== triggerKey && prevKey.current !== undefined
      prevKey.current = triggerKey
    } else if (mode === 'change') {
      const prev = prevText.current
      // ignore seconds-only drift in clock-like strings ("…:SS")
      const ignoreSecs = prev.length >= 3 && text.length >= 3 && prev.slice(0, -3) === text.slice(0, -3)
      shouldScramble = !first && prev !== text && !ignoreSecs
    }
    prevText.current = text

    if (first) {
      setDisplay(text)
      return
    }
    if (!shouldScramble) {
      setDisplay(text)
      return
    }

    const dur = duration + Math.random() * 80
    const start = performance.now()
    const iv = window.setInterval(() => {
      const p = (performance.now() - start) / dur
      if (p >= 1) {
        setDisplay(text)
        window.clearInterval(iv)
        return
      }
      const reveal = Math.floor(text.length * p)
      setDisplay(text.slice(0, reveal) + scrambleTail(text.slice(reveal)))
    }, 34)
    return () => window.clearInterval(iv)
  }, [text, triggerKey, mode, duration])

  return <span className={className}>{display}</span>
}
