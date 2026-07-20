import { useEffect, useState } from 'react'
import GlitchText from './GlitchText'
import { setSoundEnabled, soundEnabled } from '@/lib/sound'

function fmtClock(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export default function Header() {
  const [clock, setClock] = useState(() => fmtClock(new Date()))
  const [sound, setSound] = useState(() => soundEnabled())

  useEffect(() => {
    const t = window.setInterval(() => setClock(fmtClock(new Date())), 1000)
    return () => window.clearInterval(t)
  }, [])

  const toggleSound = () => {
    setSound((v) => {
      setSoundEnabled(!v)
      return !v
    })
  }

  return (
    <header className="flex items-center justify-between gap-3 border-b border-[#E4E8E9]/15 bg-black/80 px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-block h-3 w-3 shrink-0 bg-[#00F48E] shadow-[0_0_8px_rgba(0,244,142,.8)]" />
        <GlitchText
          text="COUNTDOWN.SYS v1.0"
          className="font-pixel glow-w truncate text-[10px] tracking-wider text-[#E4E8E9] sm:text-xs"
        />
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <button
          type="button"
          onClick={toggleSound}
          className={`font-pixel cursor-pointer border px-2 py-1.5 text-[8px] tracking-wider transition-colors ${
            sound
              ? 'glow border-[#00F48E]/70 text-[#00F48E]'
              : 'border-[#E4E8E9]/25 text-[#9AA3A7] hover:border-[#00F48E]/50 hover:text-[#E4E8E9]'
          }`}
          aria-pressed={sound}
        >
          {sound ? 'SOUND ON' : 'SOUND OFF'}
        </button>
        <div className="font-vt glow-w hidden text-2xl leading-none text-[#E4E8E9] tabular-nums sm:block sm:text-3xl">
          {clock}
        </div>
      </div>
    </header>
  )
}
