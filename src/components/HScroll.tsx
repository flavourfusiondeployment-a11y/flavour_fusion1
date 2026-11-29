import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * A horizontally scrolling row that makes it obvious there is more to see: a slim scrollbar, edge
 * fades, arrow buttons (mouse users) and click-and-drag scrolling. Touch users just swipe.
 */
export function HScroll({
  children,
  label,
  className = '',
  trackClassName = '',
  fade = 'from-ivory',
}: {
  children: ReactNode
  label: string
  /** Classes for the outer wrapper (use negative margins to bleed to the container edge). */
  className?: string
  /** Classes for the scrolling track (gap, padding). */
  trackClassName?: string
  /** Tailwind `from-*` colour of the edge fade; match the background behind the row. */
  fade?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0 })

  const sync = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const start = el.scrollLeft <= 2
    const end = max <= 2 || el.scrollLeft >= max - 2
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
  }, [])

  // Re-measure when the row, or what is inside it (images load), changes size.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    return () => ro.disconnect()
  }, [sync])

  const nudge = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <div className={`group/h relative ${className}`}>
      <div
        ref={ref}
        role="group"
        aria-label={label}
        onScroll={sync}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) return
          drag.current = { active: true, moved: false, startX: e.clientX, startLeft: ref.current.scrollLeft }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d.active || !ref.current) return
          const dx = e.clientX - d.startX
          if (!d.moved && Math.abs(dx) > 5) {
            d.moved = true
            setDragging(true)
            // Capture only once it is clearly a drag, so plain clicks still reach the buttons inside.
            ref.current.setPointerCapture(e.pointerId)
          }
          if (d.moved) ref.current.scrollLeft = d.startLeft - dx
        }}
        onPointerUp={() => {
          drag.current.active = false
          if (drag.current.moved) setDragging(false)
        }}
        onPointerCancel={() => {
          drag.current.active = false
          setDragging(false)
        }}
        // A drag must not count as a click on whatever dish card it ended over.
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault()
            e.stopPropagation()
            drag.current.moved = false
          }
        }}
        className={`scroll-thin flex overflow-x-auto pb-3 ${dragging ? 'cursor-grabbing select-none' : ''} ${trackClassName}`}
      >
        {children}
      </div>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r ${fade} to-transparent transition-opacity ${edge.start ? 'opacity-0' : 'opacity-100'}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l ${fade} to-transparent transition-opacity ${edge.end ? 'opacity-0' : 'opacity-100'}`}
      />

      {!edge.start && (
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label={`Scroll ${label} left`}
          className="absolute left-2 top-[40%] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-md transition-colors hover:bg-ink hover:text-ivory pointer-coarse:hidden"
        >
          <ChevronLeft size={18} strokeWidth={1.6} />
        </button>
      )}
      {!edge.end && (
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label={`Scroll ${label} right`}
          className="absolute right-2 top-[40%] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-md transition-colors hover:bg-ink hover:text-ivory pointer-coarse:hidden"
        >
          <ChevronRight size={18} strokeWidth={1.6} />
        </button>
      )}
    </div>
  )
}
