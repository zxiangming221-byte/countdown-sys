import { useEffect, useState } from 'react'
import { beep } from '@/lib/sound'
import { prefersReducedMotion } from './ScrambleText'

const MESSAGES = [
  () => `> UNAUTHORIZED PING ${randIp()} ... BLOCKED`,
  () => `> TRACE ROUTE ${randIp()} ... MASKED`,
  () => `> PORT SCAN ${randIp()} :${1000 + Math.floor(Math.random() * 60000)} ... DROPPED`,
  () => `> HANDSHAKE ANOMALY ${randIp()} ... LOGGED`,
]

function randIp(): string {
  return `192.168.${Math.floor(Math.random() * 255)}.${1 + Math.floor(Math.random() * 254)}`
}

/**
 * Fake intrusion alerts sliding into the bottom-right corner every 60-120s,
 * auto-dismissing after ~3.5s. Amber frame, terminal tone.
 */
export default function IntrusionAlert() {
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    let t1 = 0
    let t2 = 0
    let dead = false
    const schedule = () => {
      t1 = window.setTimeout(
        () => {
          if (dead) return
          setMsg(MESSAGES[Math.floor(Math.random() * MESSAGES.length)]())
          beep('alert')
          t2 = window.setTimeout(() => {
            if (!dead) setMsg(null)
            schedule()
          }, 3200 + Math.random() * 800)
        },
        60_000 + Math.random() * 60_000,
      )
    }
    schedule()
    return () => {
      dead = true
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  if (!msg) return null

  return (
    <div
      role="status"
      className="font-term fixed bottom-24 right-4 z-[60] max-w-[85vw] border border-[#FFB000]/70 bg-black/95 px-3 py-2 text-xs text-[#FFB000] shadow-[4px_4px_0_rgba(255,176,0,.25)]"
      style={prefersReducedMotion() ? undefined : { animation: 'alert-in 180ms steps(3) both' }}
    >
      {msg}
      <style>{`@keyframes alert-in { from { transform: translateX(110%); } to { transform: translateX(0); } }`}</style>
    </div>
  )
}
