export type RepeatMode = 'none' | 'yearly'

export interface CountdownEvent {
  id: string
  name: string
  /** YYYY-MM-DD */
  date: string
  category?: string
  note?: string
  pinned?: boolean
  /** 'none' (default) counts down to the fixed date; 'yearly' counts to the next annual occurrence */
  repeat?: RepeatMode
}

export type EventStatus = 'future' | 'soon' | 'today' | 'past'
