import type { CountdownEvent, EventStatus } from '@/types/event'

export const STORAGE_KEY = 'countdown.events'
export const BOOT_KEY = 'countdown.booted'

const DAY_MS = 86_400_000

/** Parse YYYY-MM-DD as a local midnight date (no timezone drift). */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function startOfToday(now: Date = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/** Format a Date as YYYY-MM-DD (local). */
export function fmtDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Signed days from today to the target date (local calendar days, time ignored). */
export function daysUntil(dateStr: string, now: Date = new Date()): number {
  const target = parseLocalDate(dateStr)
  const today = startOfToday(now)
  return Math.round((target.getTime() - today.getTime()) / DAY_MS)
}

/**
 * Next occurrence of an event. For repeat='yearly' events this is the next
 * annual occurrence (this year's month-day if still ahead, else next year's),
 * so the countdown never goes negative. For one-off events it is the date itself.
 */
export function nextOccurrence(event: CountdownEvent, now: Date = new Date()): Date {
  if (event.repeat !== 'yearly') return parseLocalDate(event.date)
  const [, m, d] = event.date.split('-').map(Number)
  const today = startOfToday(now)
  // note: Feb 29 rolls over to Mar 1 on non-leap years (Date overflow) — acceptable
  let occ = new Date(today.getFullYear(), (m || 1) - 1, d || 1)
  if (occ.getTime() < today.getTime()) {
    occ = new Date(today.getFullYear() + 1, (m || 1) - 1, d || 1)
  }
  return occ
}

/** Signed days until the event's next occurrence (>= 0 for yearly events). */
export function daysUntilEvent(event: CountdownEvent, now: Date = new Date()): number {
  const occ = nextOccurrence(event, now)
  const today = startOfToday(now)
  return Math.round((occ.getTime() - today.getTime()) / DAY_MS)
}

export function statusOf(days: number): EventStatus {
  if (days < 0) return 'past'
  if (days === 0) return 'today'
  if (days <= 7) return 'soon'
  return 'future'
}

export function pad2(n: number): string {
  return String(Math.abs(n)).padStart(2, '0')
}

function fmtHms(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`
}

export interface SecondCountdown {
  /** whole days remaining (0 when the target is later today) */
  days: number
  /** HH:MM:SS remainder within the current day */
  hms: string
}

/**
 * Second-precision countdown to a target midnight (local).
 * Returns null when the target date is before today (caller keeps the
 * "past" display). When the target IS today, hms counts to the next midnight.
 */
export function secondCountdown(target: Date, now: Date): SecondCountdown | null {
  const today = startOfToday(now)
  if (target.getTime() < today.getTime()) return null
  const ms = target.getTime() - now.getTime()
  if (ms <= 0) {
    const nextMid = today.getTime() + DAY_MS
    return { days: 0, hms: fmtHms(nextMid - now.getTime()) }
  }
  const days = Math.floor(ms / DAY_MS)
  return { days, hms: fmtHms(ms - days * DAY_MS) }
}

/** Compact countdown label, e.g. `12D 04:37:52`. */
export function secondLabel(sc: SecondCountdown): string {
  return `${pad2(sc.days)}D ${sc.hms}`
}


/** Short status word used in cards / ticker. */
export function daysLabel(days: number): string {
  if (days === 0) return 'TODAY'
  if (days > 0) return `${pad2(days)} DAYS`
  return `已过 ${Math.abs(days)} 天`
}

/**
 * Main event selection (based on next-occurrence days):
 * 1. an explicitly pinned event
 * 2. otherwise the nearest upcoming event
 * 3. otherwise (everything expired) the most recently expired one
 */
export function pickMainEvent(
  events: CountdownEvent[],
  now: Date = new Date(),
): CountdownEvent | null {
  if (events.length === 0) return null
  const pinned = events.find((e) => e.pinned)
  if (pinned) return pinned
  const withDays = events.map((e) => ({ e, d: daysUntilEvent(e, now) }))
  const upcoming = withDays.filter((x) => x.d >= 0).sort((a, b) => a.d - b.d)
  if (upcoming.length > 0) return upcoming[0].e
  const past = withDays.sort((a, b) => b.d - a.d)
  return past[0].e
}

export function loadEvents(): CountdownEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (e): e is CountdownEvent =>
        e && typeof e.id === 'string' && typeof e.name === 'string' && typeof e.date === 'string',
    )
  } catch {
    return []
  }
}

export function saveEvents(events: CountdownEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

/** Deterministic pseudo-random in [0, 1) derived from a string seed (stable across reloads). */
export function hashNoise(seed: string, salt = 0): number {
  let h = 2166136261 ^ salt
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}
