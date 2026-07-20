import { useEffect, useState } from 'react'
import type { CountdownEvent, RepeatMode } from '@/types/event'
import { loadEvents, newId, saveEvents } from '@/lib/countdown'

export interface EventDraft {
  name: string
  date: string
  category?: string
  note?: string
  repeat?: RepeatMode
}

export function useEvents() {
  const [events, setEvents] = useState<CountdownEvent[]>(loadEvents)

  useEffect(() => {
    saveEvents(events)
  }, [events])

  const addEvent = (draft: EventDraft): CountdownEvent => {
    const evt: CountdownEvent = { id: newId(), ...draft }
    setEvents((prev) => [...prev, evt])
    return evt
  }

  const updateEvent = (id: string, draft: EventDraft) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...draft } : e)))
  }

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }

  /** Pin one event as the main (hero) event; clears any previous pin. */
  const pinEvent = (id: string) => {
    setEvents((prev) => prev.map((e) => ({ ...e, pinned: e.id === id })))
  }

  return { events, addEvent, updateEvent, deleteEvent, pinEvent }
}
