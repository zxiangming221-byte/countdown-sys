import { useEffect, useRef } from 'react'

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEFXYZ$#*+='

/**
 * Matrix-style digital rain on a full-screen canvas.
 * requestAnimationFrame-driven, column count adapts to viewport width,
 * animation frame cancelled on unmount.
 */
export default function MatrixRain({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let last = 0
    const fontSize = window.innerWidth < 640 ? 14 : 18
    let cols = 0
    let drops: number[] = []
    let speeds: number[] = []

    const setup = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      cols = Math.ceil(canvas.width / fontSize)
      drops = Array.from({ length: cols }, () =>
        Math.floor((Math.random() * canvas.height) / fontSize),
      )
      speeds = Array.from({ length: cols }, () => 0.5 + Math.random() * 0.7)
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    const draw = (t: number) => {
      raf = window.requestAnimationFrame(draw)
      // throttle to ~30fps to keep phones cool
      if (t - last < 33) return
      last = t

      ctx.fillStyle = 'rgba(0, 0, 0, 0.09)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.font = `${fontSize}px 'VT323', monospace`

      for (let i = 0; i < cols; i++) {
        const ch = CHARS[Math.floor(Math.random() * CHARS.length)]
        const x = i * fontSize
        const y = drops[i] * fontSize

        // head char: bright near-white green; trail handled by the fade layer
        ctx.fillStyle = Math.random() > 0.975 ? '#d8ffe9' : '#00F48E'
        ctx.fillText(ch, x, y)

        if (y > canvas.height && Math.random() > 0.976) {
          drops[i] = 0
          speeds[i] = 0.5 + Math.random() * 0.7
        }
        drops[i] += speeds[i]
      }
    }

    setup()
    raf = window.requestAnimationFrame(draw)
    window.addEventListener('resize', setup)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', setup)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.55 }}
      aria-hidden="true"
    />
  )
}
