import { useState } from 'react'

interface Props {
  onAdd: () => void
  /** returns true when the command was handled (e.g. 'add', a category name, 'all') */
  onCommand: (cmd: string) => boolean
  statusLine: string | null
}

export default function CommandLine({ onAdd, onCommand, statusLine }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = () => {
    const cmd = value.trim().toLowerCase()
    if (cmd.length === 0) return
    if (onCommand(cmd)) {
      setValue('')
      setError(null)
    } else {
      setError(`> unknown command: ${cmd}`)
    }
  }

  return (
    <div className="term-panel px-4 py-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onAdd}
          className="font-vt glow cursor-pointer text-2xl leading-none text-[#00F48E]"
          title="open add.panel"
        >
          &gt;
        </button>
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit()
          }}
          placeholder="type &quot;add&quot; or a category ..."
          aria-label="terminal command input"
          className="font-vt glow-w w-full bg-transparent text-2xl text-[#E4E8E9] caret-[#00F48E] outline-none placeholder:text-[#9AA3A7]/50"
        />
        <span className="font-vt glow cursor-blink text-2xl text-[#00F48E]">▮</span>
        <button
          type="button"
          onClick={onAdd}
          className="font-pixel shrink-0 cursor-pointer border border-[#E4E8E9]/25 bg-[#E4E8E9]/5 px-3 py-2 text-[9px] text-[#9AA3A7] transition-colors hover:border-[#00F48E]/70 hover:text-[#00F48E]"
        >
          [ADD]
        </button>
      </div>
      {error && <p className="font-term glow-red mt-2 text-xs text-[#FF2A00]">{error}</p>}
      {statusLine && !error && (
        <p className="font-term glow mt-2 text-xs text-[#00F48E]">{statusLine}</p>
      )}
    </div>
  )
}
