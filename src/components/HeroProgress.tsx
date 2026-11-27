import { useEffect, useRef, type RefObject } from 'react'

export const HERO_STAGES = [
  { at: 0, label: 'Discover' },
  { at: 0.2, label: 'Details' },
  { at: 0.4, label: 'Reveal' },
  { at: 0.6, label: 'Experience' },
  { at: 0.8, label: 'Celebrate' },
] as const

export interface HeroProgressApi {
  update: (progress: number) => void
}

/** Thin vertical stage indicator. Updated imperatively from the scroll loop (no re-renders). */
export function HeroProgress({ apiRef }: { apiRef: RefObject<HeroProgressApi | null> }) {
  const rootRef = useRef<HTMLOListElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const items = Array.from(rootRef.current?.querySelectorAll<HTMLLIElement>('[data-stage]') ?? [])
    let active = -1
    apiRef.current = {
      update(p) {
        if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`
        let next = 0
        for (let i = 0; i < HERO_STAGES.length; i++) if (p >= HERO_STAGES[i].at) next = i
        if (next !== active) {
          active = next
          items.forEach((el, i) => {
            el.dataset.active = String(i === next)
            if (i === next) el.setAttribute('aria-current', 'step')
            else el.removeAttribute('aria-current')
          })
        }
      },
    }
    return () => {
      apiRef.current = null
    }
  }, [apiRef])

  return (
    <div className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 lg:block xl:right-10">
      <div className="relative flex">
        <span className="absolute right-0 top-1 bottom-1 w-px bg-ink/10" aria-hidden="true">
          <span ref={fillRef} className="block h-full w-full origin-top scale-y-0 bg-gold" />
        </span>
        <ol ref={rootRef} aria-label="Story progress" className="flex flex-col gap-7 pr-5">
          {HERO_STAGES.map((s, i) => (
            <li key={s.label} data-stage className="hero-stage flex items-center justify-end gap-3 text-[0.68rem] tracking-[0.22em] uppercase">
              <span className="hero-stage-label">{s.label}</span>
              <span className="font-serif text-sm tracking-normal">{String(i + 1).padStart(2, '0')}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
