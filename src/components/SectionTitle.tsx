import { useEffect, useRef, useState } from 'react'
import ScrambleText from './ScrambleText'

/**
 * Giant semi-transparent section header that decodes once when scrolled into view.
 */
export default function SectionTitle({
  text,
  count,
}: {
  text: string
  count?: number
}) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <p
      ref={ref}
      className="font-pixel mb-3 select-none tracking-widest text-[#E4E8E9]"
      style={{
        fontSize: 'clamp(0.9rem, 3.4vw, 1.9rem)',
        opacity: 0.22,
        lineHeight: 1.2,
      }}
    >
      <ScrambleText text={`> ${text}`} mode="trigger" triggerKey={seen ? 1 : 0} duration={500} />
      {count !== undefined && (
        <span className="font-vt ml-3 text-[#9AA3A7]" style={{ fontSize: '0.7em' }}>
          [{count}]
        </span>
      )}
    </p>
  )
}
