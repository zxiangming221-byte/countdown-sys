import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { CountdownEvent, RepeatMode } from '@/types/event'
import type { EventDraft } from '@/hooks/useEvents'

interface Props {
  open: boolean
  editing: CountdownEvent | null
  onClose: () => void
  onSave: (draft: EventDraft, id?: string) => void
}

const fieldCls =
  'rounded-none border-[#E4E8E9]/25 bg-black text-[#E4E8E9] font-term placeholder:text-[#9AA3A7]/40 focus-visible:ring-[#00F48E]/40 focus-visible:border-[#00F48E] [color-scheme:dark]'

export default function EventFormDialog({ open, editing, onClose, onSave }: Props) {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [category, setCategory] = useState('')
  const [note, setNote] = useState('')
  const [repeat, setRepeat] = useState<RepeatMode>('none')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? '')
      setDate(editing?.date ?? '')
      setCategory(editing?.category ?? '')
      setNote(editing?.note ?? '')
      setRepeat(editing?.repeat ?? 'none')
      setError(null)
    }
  }, [open, editing])

  const submit = () => {
    if (!name.trim()) {
      setError('> error: name required')
      return
    }
    if (!date) {
      setError('> error: target date required')
      return
    }
    onSave(
      {
        name: name.trim(),
        date,
        category: category.trim() || undefined,
        note: note.trim() || undefined,
        repeat,
      },
      editing?.id,
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-none border border-[#E4E8E9]/25 bg-black text-[#E4E8E9] shadow-[6px_6px_0_rgba(228,232,233,.08)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-pixel glow-w text-xs tracking-wider text-[#E4E8E9]">
            {editing ? '> edit.event' : '> add.event'}
          </DialogTitle>
          <DialogDescription className="font-term text-xs text-[#9AA3A7]">
            {editing ? 'modify fields, then save_' : 'fill fields, then save_'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-term text-xs uppercase tracking-wider text-[#9AA3A7]">
              &gt; name *
            </span>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. product launch"
              className={fieldCls}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-term text-xs uppercase tracking-wider text-[#9AA3A7]">
              &gt; target date *
            </span>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={fieldCls}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-term text-xs uppercase tracking-wider text-[#9AA3A7]">
              &gt; category (optional)
            </span>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. work / life"
              className={fieldCls}
            />
          </label>

          <button
            type="button"
            onClick={() => setRepeat((r) => (r === 'yearly' ? 'none' : 'yearly'))}
            className="font-term cursor-pointer self-start border border-[#E4E8E9]/25 px-3 py-2 text-xs uppercase tracking-wider text-[#9AA3A7] transition-colors hover:border-[#00F48E]/70 hover:text-[#00F48E]"
            aria-pressed={repeat === 'yearly'}
          >
            {repeat === 'yearly' ? '[*]' : '[ ]'} repeat.yearly{' '}
            <span className="text-[#9AA3A7]/60">每年重复</span>
          </button>

          <label className="flex flex-col gap-1.5">
            <span className="font-term text-xs uppercase tracking-wider text-[#9AA3A7]">
              &gt; note (optional)
            </span>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="anything to remember..."
              rows={2}
              className={fieldCls}
            />
          </label>

          {error && <p className="font-term glow-red text-xs text-[#FF2A00]">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="font-pixel cursor-pointer border border-[#E4E8E9]/25 px-3 py-2 text-[9px] text-[#9AA3A7] transition-colors hover:border-[#00F48E]/60 hover:text-[#E4E8E9]"
            >
              [ESC]
            </button>
            <button
              type="button"
              onClick={submit}
              className="font-pixel glow cursor-pointer border border-[#00F48E] bg-[#00F48E]/15 px-3 py-2 text-[9px] text-[#00F48E] transition-colors hover:bg-[#00F48E]/30"
            >
              [SAVE]
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
