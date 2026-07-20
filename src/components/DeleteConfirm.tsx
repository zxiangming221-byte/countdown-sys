import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { CountdownEvent } from '@/types/event'

interface Props {
  target: CountdownEvent | null
  onConfirm: () => void
  onCancel: () => void
}

export default function DeleteConfirm({ target, onConfirm, onCancel }: Props) {
  return (
    <AlertDialog open={target !== null} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent className="rounded-none border border-[#FF2A00]/70 bg-black text-[#E4E8E9] shadow-[6px_6px_0_rgba(255,42,0,.25)] sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-pixel glow-red text-xs tracking-wider text-[#FF2A00]">
            &gt; confirm delete? [y/n]
          </AlertDialogTitle>
          <AlertDialogDescription className="font-term text-sm text-[#9AA3A7]">
            target: <span className="text-[#FF2A00]">{target?.name}</span>
            <br />
            this action cannot be undone_
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="font-pixel cursor-pointer rounded-none border border-[#E4E8E9]/25 bg-black px-3 py-2 text-[9px] text-[#9AA3A7] hover:bg-[#E4E8E9]/10 hover:text-[#E4E8E9]">
            [N] CANCEL
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="font-pixel glow-red cursor-pointer rounded-none border border-[#FF2A00] bg-[#FF2A00]/15 px-3 py-2 text-[9px] text-[#FF2A00] hover:bg-[#FF2A00]/30 hover:text-[#FF2A00]"
          >
            [Y] DELETE
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
