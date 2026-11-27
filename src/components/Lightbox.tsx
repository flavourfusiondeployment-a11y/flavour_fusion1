import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { photoSrc, type Photo } from '../data/images'

interface Props {
  items: { photo: Photo; caption: string }[]
  index: number | null
  onClose: () => void
  onIndex: (i: number) => void
}

/** Accessible full-screen viewer: Esc closes, ←/→ navigate, focus is trapped and restored. */
export function Lightbox({ items, index, onClose, onIndex }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const open = index !== null

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      opener?.focus()
    }
  }, [open])

  useEffect(() => {
    if (index === null) return
    const n = items.length
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') onIndex((index + 1) % n)
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n)
      else if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>('button')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, items.length, onClose, onIndex])

  if (index === null) return null
  const item = items[index]
  const n = items.length

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Image ${index + 1} of ${n}: ${item.caption}`}
      className="fixed inset-0 z-[100] flex flex-col bg-ink/95 text-ivory"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between px-5 py-4 md:px-8">
        <p className="text-[0.7rem] uppercase tracking-[0.24em] text-ivory/70">
          {String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} — {item.caption}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-full border border-ivory/25 hover:bg-ivory hover:text-ink"
          aria-label="Close gallery"
        >
          <X size={18} strokeWidth={1.4} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 md:px-24">
        <img
          key={index}
          src={photoSrc(item.photo, 2000)}
          alt={item.photo.alt}
          className="max-h-full max-w-full object-contain"
        />
        <button
          type="button"
          onClick={() => onIndex((index - 1 + n) % n)}
          className="absolute left-3 grid h-12 w-12 place-items-center rounded-full border border-ivory/25 bg-ink/40 hover:bg-ivory hover:text-ink md:left-8"
          aria-label="Previous image"
        >
          <ChevronLeft size={20} strokeWidth={1.4} />
        </button>
        <button
          type="button"
          onClick={() => onIndex((index + 1) % n)}
          className="absolute right-3 grid h-12 w-12 place-items-center rounded-full border border-ivory/25 bg-ink/40 hover:bg-ivory hover:text-ink md:right-8"
          aria-label="Next image"
        >
          <ChevronRight size={20} strokeWidth={1.4} />
        </button>
      </div>
    </div>
  )
}
