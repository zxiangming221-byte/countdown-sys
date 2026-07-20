import { useEffect, useRef, useState } from 'react'

interface NodePoint {
  x: number
  y: number
  vx: number
  vy: number
}

interface Pulse {
  x1: number
  y1: number
  x2: number
  y2: number
  t: number
  speed: number
}

interface DataColumn {
  x: number
  y: number
  speed: number
  chars: string[]
  head: number
}

const HEX = '0123456789ABCDEF'
const TRAIL = 14
const ROW_H = 15
const FRAME_MS = 33 // ~30fps

function makeColumn(x: number, h: number): DataColumn {
  return {
    x,
    y: -Math.random() * h,
    speed: 0.35 + Math.random() * 0.5,
    chars: Array.from({ length: TRAIL * 3 }, () => HEX[Math.floor(Math.random() * HEX.length)]),
    head: 0,
  }
}

/** Static fallback for prefers-reduced-motion: faint grid + a few nodes. */
function drawStaticGrid(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = 'rgba(0,244,142,0.05)'
  ctx.lineWidth = 1
  for (let x = 0; x < canvas.width; x += 56) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvas.height)
    ctx.stroke()
  }
  for (let y = 0; y < canvas.height; y += 56) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(canvas.width, y)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(0,244,142,0.25)'
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
  }
}

/**
 * Watch Dogs / ctOS style ambient background:
 * node network with travelling pulses + edge data columns + pixel noise,
 * plus a random glitch-slice overlay. All layers sit behind content,
 * pointer-events none, ~30fps, paused while the tab is hidden.
 */
export default function HackerBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [slice, setSlice] = useState<{ top: number; height: number; dx: number } | null>(null)
  const reducedRef = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // random glitch slice: every 4-9s, 100-250ms long
  useEffect(() => {
    if (reducedRef.current) return
    let t1 = 0
    let t2 = 0
    let dead = false
    const fire = () => {
      t1 = window.setTimeout(
        () => {
          if (dead) return
          setSlice({
            top: Math.random() * window.innerHeight * 0.9,
            height: 14 + Math.random() * 56,
            dx: (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 6),
          })
          t2 = window.setTimeout(
            () => {
              if (!dead) setSlice(null)
              fire()
            },
            100 + Math.random() * 150,
          )
        },
        4000 + Math.random() * 5000,
      )
    }
    fire()
    return () => {
      dead = true
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  // canvas layers
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (reducedRef.current) {
      drawStaticGrid(canvas, ctx)
      const onResize = () => drawStaticGrid(canvas, ctx)
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }

    let raf = 0
    let last = 0
    let nodes: NodePoint[] = []
    let pulses: Pulse[] = []
    let columns: DataColumn[] = []

    const setup = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      const mobile = canvas.width < 640
      const nodeN = mobile ? 20 : 44
      const colN = mobile ? 2 : 4
      nodes = Array.from({ length: nodeN }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
      }))
      columns = []
      for (let i = 0; i < colN; i++) columns.push(makeColumn(12 + i * 24, canvas.height))
      for (let i = 0; i < colN; i++)
        columns.push(makeColumn(canvas.width - 20 - i * 24, canvas.height))
      pulses = []
    }

    const draw = (t: number) => {
      raf = window.requestAnimationFrame(draw)
      if (t - last < FRAME_MS) return
      last = t

      const w = canvas.width
      const h = canvas.height
      const link = w < 640 ? 110 : 150
      ctx.clearRect(0, 0, w, h)

      // ── node network ────────────────────────────────
      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        if (n.x < 0) n.x = w
        if (n.x > w) n.x = 0
        if (n.y < 0) n.y = h
        if (n.y > h) n.y = 0
      }
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const d = Math.hypot(dx, dy)
          if (d < link) {
            ctx.strokeStyle = `rgba(0,244,142,${((1 - d / link) * 0.1).toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.stroke()
          }
        }
      }
      ctx.fillStyle = 'rgba(0,244,142,0.26)'
      for (const n of nodes) ctx.fillRect(n.x - 1, n.y - 1, 2, 2)

      // ── pulses along links ──────────────────────────
      if (pulses.length < 6 && Math.random() > 0.6) {
        const a = Math.floor(Math.random() * nodes.length)
        for (let j = 0; j < nodes.length; j++) {
          if (j === a) continue
          const d = Math.hypot(nodes[a].x - nodes[j].x, nodes[a].y - nodes[j].y)
          if (d < link && d > 30) {
            pulses.push({
              x1: nodes[a].x,
              y1: nodes[a].y,
              x2: nodes[j].x,
              y2: nodes[j].y,
              t: 0,
              speed: 0.012 + Math.random() * 0.012,
            })
            break
          }
        }
      }
      pulses = pulses.filter((p) => p.t <= 1)
      for (const p of pulses) {
        p.t += p.speed
        const x = p.x1 + (p.x2 - p.x1) * p.t
        const y = p.y1 + (p.y2 - p.y1) * p.t
        ctx.fillStyle = 'rgba(184,255,217,0.6)'
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3)
      }

      // ── edge data columns ───────────────────────────
      ctx.font = `12px 'VT323', monospace`
      for (const c of columns) {
        c.y += c.speed
        if (Math.random() > 0.9) {
          c.head = (c.head + 1) % c.chars.length
          c.chars[(c.head + TRAIL) % c.chars.length] = HEX[Math.floor(Math.random() * HEX.length)]
        }
        for (let k = 0; k < TRAIL; k++) {
          const y = c.y - k * ROW_H
          if (y < -ROW_H || y > h + ROW_H) continue
          const alpha = k === 0 ? 0.08 : 0.06 * (1 - k / TRAIL)
          ctx.fillStyle = `rgba(0,244,142,${alpha.toFixed(3)})`
          ctx.fillText(c.chars[(c.head + k) % c.chars.length], c.x, y)
        }
        if (c.y - TRAIL * ROW_H > h) {
          c.y = -Math.random() * h * 0.4
          c.speed = 0.35 + Math.random() * 0.5
        }
      }

      // ── pixel noise ─────────────────────────────────
      ctx.fillStyle = 'rgba(228,232,233,0.022)'
      for (let i = 0; i < 50; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1)
      }
    }

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf)
      } else {
        last = 0
        raf = window.requestAnimationFrame(draw)
      }
    }

    setup()
    raf = window.requestAnimationFrame(draw)
    window.addEventListener('resize', setup)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', setup)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />

      {/* glitch slice overlay */}
      {slice && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 z-[6] w-full"
          style={{
            top: slice.top,
            height: slice.height,
            transform: `translateX(${slice.dx}px) skewX(-4deg)`,
            background: 'rgba(0,244,142,0.07)',
            boxShadow:
              '-4px 0 0 rgba(0,244,142,0.28), 4px 0 0 rgba(0,244,142,0.14), inset 0 1px 0 rgba(0,244,142,0.35)',
          }}
        />
      )}

      {/* HUD corner brackets + status decorations */}
      <div
        aria-hidden="true"
        className="font-vt pointer-events-none fixed inset-0 z-[5] text-xl leading-none text-[#E4E8E9]/30"
      >
        <span className="absolute left-2 top-14">┌</span>
        <span className="absolute right-2 top-14">┐</span>
        <span className="absolute bottom-2 left-2">└</span>
        <span className="absolute bottom-2 right-2">┘</span>
        <span className="glow absolute bottom-16 left-4 hidden text-sm tracking-widest text-[#00F48E]/50 sm:block">
          NODE.SYNC OK
        </span>
        <span className="glow absolute bottom-16 right-4 hidden text-sm tracking-widest text-[#00F48E]/50 sm:block">
          UPLINK 56K
        </span>
      </div>
    </>
  )
}
