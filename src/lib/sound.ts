/** Minimal 8-bit WebAudio beeps. Off by default; toggle persisted in localStorage. */

const SOUND_KEY = 'countdown.sound'

let ctx: AudioContext | null = null

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundEnabled(v: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, v ? '1' : '0')
  } catch {
    /* ignore */
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'square', gain = 0.04) {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime + start)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur)
  osc.connect(g)
  g.connect(ctx.destination)
  osc.start(ctx.currentTime + start)
  osc.stop(ctx.currentTime + start + dur)
}

export type BeepKind = 'save' | 'delete' | 'alert' | 'tick'

export function beep(kind: BeepKind): void {
  if (!soundEnabled()) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    switch (kind) {
      case 'save':
        tone(660, 0, 0.08)
        tone(990, 0.09, 0.1)
        break
      case 'delete':
        tone(440, 0, 0.07)
        tone(220, 0.08, 0.14)
        break
      case 'alert':
        tone(1250, 0, 0.05)
        tone(1250, 0.08, 0.05)
        tone(1250, 0.16, 0.05)
        break
      case 'tick':
        tone(880, 0, 0.03, 'square', 0.02)
        break
    }
  } catch {
    /* audio unavailable — stay silent */
  }
}
