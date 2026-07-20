import { useCallback, useEffect, useRef, useState } from 'react'
import Header from '@/components/Header'
import HeroPanel from '@/components/HeroPanel'
import EventCard from '@/components/EventCard'
import Ticker from '@/components/Ticker'
import CommandLine from '@/components/CommandLine'
import EventFormDialog from '@/components/EventFormDialog'
import DeleteConfirm from '@/components/DeleteConfirm'
import BootScreen from '@/components/BootScreen'
import FestivalSection from '@/components/FestivalSection'
import HackerBackground from '@/components/HackerBackground'
import CorruptionWave from '@/components/CorruptionWave'
import IntrusionAlert from '@/components/IntrusionAlert'
import CustomCursor from '@/components/CustomCursor'
import ChaosOverlay from '@/components/ChaosOverlay'
import YearProgress from '@/components/YearProgress'
import SystemStats from '@/components/SystemStats'
import SectionTitle from '@/components/SectionTitle'
import { prefersReducedMotion } from '@/components/ScrambleText'
import { useEvents, type EventDraft } from '@/hooks/useEvents'
import { BOOT_KEY, daysUntilEvent, pickMainEvent } from '@/lib/countdown'
import { beep } from '@/lib/sound'
import type { CountdownEvent } from '@/types/event'

const EMPTY_TAUNTS = [
  '> no events found. time is still passing, though_',
  '> zero targets tracked. suspicious_',
  '> the clock does not care. type add_',
]

export default function Home() {
  const { events, addEvent, updateEvent, deleteEvent, pinEvent } = useEvents()

  const [booted, setBooted] = useState(() => sessionStorage.getItem(BOOT_KEY) === '1')
  const [now, setNow] = useState(() => new Date())
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<CountdownEvent | null>(null)
  const [deleting, setDeleting] = useState<CountdownEvent | null>(null)
  const [statusLine, setStatusLine] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('ALL')
  const [shaking, setShaking] = useState(false)
  const [chaos, setChaos] = useState(false)
  const [tauntIdx, setTauntIdx] = useState(0)
  const statusTimer = useRef<number | undefined>(undefined)

  // single shared 1s heartbeat driving every second-precision countdown
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1_000)
    return () => window.clearInterval(t)
  }, [])

  // rotate empty-state taunts
  useEffect(() => {
    const t = window.setInterval(() => setTauntIdx((i) => (i + 1) % EMPTY_TAUNTS.length), 4500)
    return () => window.clearInterval(t)
  }, [])

  const flash = useCallback((msg: string) => {
    setStatusLine(msg)
    window.clearTimeout(statusTimer.current)
    statusTimer.current = window.setTimeout(() => setStatusLine(null), 3500)
  }, [])

  // `h a c k` easter egg → 3s chaos mode
  useEffect(() => {
    if (prefersReducedMotion()) return
    let buffer = ''
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return
      buffer = (buffer + e.key.toLowerCase()).slice(-4)
      if (buffer === 'hack') {
        buffer = ''
        setChaos(true)
        window.setTimeout(() => {
          setChaos(false)
          flash('> nice try. system intact.')
        }, 3000)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flash])

  const finishBoot = useCallback(() => {
    sessionStorage.setItem(BOOT_KEY, '1')
    setBooted(true)
  }, [])

  const openAdd = useCallback(() => {
    setEditing(null)
    setFormOpen(true)
  }, [])

  const openEdit = useCallback((e: CountdownEvent) => {
    setEditing(e)
    setFormOpen(true)
  }, [])

  const handleSave = useCallback(
    (draft: EventDraft, id?: string) => {
      if (id) {
        updateEvent(id, draft)
        flash('> event.updated')
      } else {
        addEvent(draft)
        flash('> event.saved')
      }
      beep('save')
      setFormOpen(false)
      setEditing(null)
    },
    [addEvent, updateEvent, flash],
  )

  const handleDelete = useCallback(() => {
    if (!deleting) return
    deleteEvent(deleting.id)
    setDeleting(null)
    flash('> event.deleted')
    beep('delete')
  }, [deleting, deleteEvent, flash])

  const handlePin = useCallback(
    (e: CountdownEvent) => {
      pinEvent(e.id)
      flash(`> main.event := ${e.name}`)
    },
    [pinEvent, flash],
  )

  const main = pickMainEvent(events, now)

  const categories = Array.from(
    new Set(events.map((e) => e.category?.trim()).filter((c): c is string => !!c)),
  )

  const handleCommand = useCallback(
    (cmd: string): boolean => {
      if (cmd === 'add') {
        openAdd()
        return true
      }
      if (cmd === 'all') {
        setFilter('ALL')
        flash('> filter cleared')
        return true
      }
      const hit = categories.find((c) => c.toLowerCase() === cmd)
      if (hit) {
        setFilter(hit)
        flash(`> filter := ${hit}`)
        return true
      }
      return false
    },
    [openAdd, categories, flash],
  )

  const filtered = events
    .filter((e) => filter === 'ALL' || e.category === filter)
    .sort((a, b) => daysUntilEvent(a, now) - daysUntilEvent(b, now))

  if (!booted) {
    return <BootScreen onDone={finishBoot} />
  }

  return (
    <div className="relative min-h-screen bg-black">
      <HackerBackground />
      <CorruptionWave onShake={setShaking} />
      <IntrusionAlert />
      <CustomCursor />
      {chaos && <ChaosOverlay />}

      <div
        className={`relative z-10 flex min-h-screen flex-col ${
          shaking && !chaos ? 'shake' : ''
        } ${chaos ? 'chaos-invert' : ''}`}
      >
        <Header />
        <div className="border-b border-[#E4E8E9]/10 py-1.5">
          <YearProgress now={now} />
        </div>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
          {main ? (
            <HeroPanel event={main} now={now} />
          ) : (
            <section className="term-panel flex min-h-[40vh] flex-col items-center justify-center gap-4 px-6 text-center">
              <p className="font-vt glow-w text-4xl text-[#E4E8E9]/80 sm:text-5xl">--</p>
              <p className="font-term glow-w text-sm text-[#9AA3A7] sm:text-base">
                {EMPTY_TAUNTS[tauntIdx]}
                <span className="cursor-blink text-[#00F48E]">▮</span>
              </p>
            </section>
          )}

          <CommandLine onAdd={openAdd} onCommand={handleCommand} statusLine={statusLine} />

          {events.length > 0 && (
            <section>
              <SectionTitle text="EVENTS.LOG" count={filtered.length} />

              {categories.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {['ALL', ...categories].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFilter(c)}
                      className={`font-pixel cursor-pointer border px-2 py-1.5 text-[8px] uppercase tracking-wider transition-colors ${
                        filter === c
                          ? 'glow border-[#00F48E]/80 text-[#00F48E]'
                          : 'border-[#E4E8E9]/25 text-[#9AA3A7] hover:border-[#00F48E]/50 hover:text-[#E4E8E9]'
                      }`}
                    >
                      {c === 'ALL' ? '[*] ALL' : `[ ] ${c}`}
                    </button>
                  ))}
                </div>
              )}

              {filtered.length === 0 ? (
                <p className="font-term text-sm text-[#9AA3A7]">
                  &gt; no events in category &quot;{filter}&quot;. try all_
                </p>
              ) : (
                <div className="flex flex-wrap gap-4">
                  {filtered.map((e) => (
                    <EventCard
                      key={e.id}
                      event={e}
                      now={now}
                      isMain={main?.id === e.id}
                      onEdit={openEdit}
                      onDelete={setDeleting}
                      onPin={handlePin}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          <FestivalSection now={now} />
        </main>

        <footer className="sticky bottom-0">
          <SystemStats events={events} now={now} />
          <Ticker events={events} now={now} />
          <div className="font-term flex items-center justify-between border-t border-[#E4E8E9]/15 bg-black px-4 py-1.5 text-[10px] text-[#9AA3A7]/70 sm:px-6">
            <span>storage: local://countdown.events</span>
            <span>mode: crt.phosphor</span>
          </div>
        </footer>

        <EventFormDialog
          open={formOpen}
          editing={editing}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSave={handleSave}
        />
        <DeleteConfirm
          target={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      </div>
    </div>
  )
}
