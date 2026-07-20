import { useCallback, useEffect, useRef, useState } from 'react'
import MatrixRain from './MatrixRain'

const BOOT_LINES = ['> boot countdown.sys', '> load events ... OK']
const CHAR_MIN = 15
const CHAR_MAX = 20
const BAR_STEPS = 10
const BAR_MS = 45

export default function BootScreen({ onDone }: { onDone: () => void }) {
  const [lines, setLines] = useState<string[]>([''])
  const [progress, setProgress] = useState<number | null>(null)
  const [fading, setFading] = useState(false)
  const doneRef = useRef(false)
  const timersRef = useRef<number[]>([])

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    timersRef.current.forEach((t) => window.clearTimeout(t))
    setFading(true)
    window.setTimeout(onDone, 380)
  }, [onDone])

  // click anywhere or press any key to skip
  useEffect(() => {
    const skip = () => finish()
    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', skip)
    return () => {
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [finish])

  useEffect(() => {
    let lineIdx = 0
    let charIdx = 0

    const later = (fn: () => void, ms: number) => {
      timersRef.current.push(window.setTimeout(fn, ms))
    }

    const runProgress = (step: number) => {
      setProgress(step)
      if (step >= BAR_STEPS) {
        later(finish, 260)
      } else {
        later(() => runProgress(step + 1), BAR_MS)
      }
    }

    const tick = () => {
      if (lineIdx >= BOOT_LINES.length) {
        later(() => runProgress(1), 120)
        return
      }
      const line = BOOT_LINES[lineIdx]
      charIdx += 1
      const current = line.slice(0, charIdx)
      setLines((prev) => {
        const next = [...prev]
        next[lineIdx] = current
        return next
      })
      if (charIdx >= line.length) {
        lineIdx += 1
        charIdx = 0
        if (lineIdx < BOOT_LINES.length) {
          setLines((prev) => [...prev, ''])
        }
        later(tick, 110)
      } else {
        later(tick, CHAR_MIN + Math.random() * (CHAR_MAX - CHAR_MIN))
      }
    }

    later(tick, 180)
    return () => timersRef.current.forEach((t) => window.clearTimeout(t))
  }, [finish])

  const bar =
    progress === null
      ? null
      : `[${'█'.repeat(progress)}${'░'.repeat(BAR_STEPS - progress)}] ${Math.round(
          (progress / BAR_STEPS) * 100,
        )}%`

  return (
    <div
      className={`fixed inset-0 z-[9995] cursor-pointer overflow-hidden bg-black transition-opacity duration-300 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <MatrixRain />
      <div className="relative z-10 flex h-full items-center justify-center">
        <div className="w-full max-w-xl bg-black/60 px-6 py-5">
          {lines.map((line, i) => (
            <p
              key={i}
              className="font-vt glow whitespace-pre text-2xl leading-relaxed text-[#00F48E] sm:text-3xl"
            >
              {line}
              {i === lines.length - 1 && progress === null && (
                <span className="cursor-blink">▮</span>
              )}
            </p>
          ))}
          {bar !== null && (
            <p className="font-vt glow whitespace-pre text-2xl leading-relaxed text-[#00F48E] sm:text-3xl">
              {bar}
              <span className="cursor-blink">▮</span>
            </p>
          )}
          <p className="font-term mt-3 text-[10px] tracking-widest text-[#9AA3A7]">
            click / any key to skip
          </p>
        </div>
      </div>
    </div>
  )
}
