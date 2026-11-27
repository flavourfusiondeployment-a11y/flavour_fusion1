import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { sampleMenu } from '../data/menu'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { Img } from './Img'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

/** Tabbed sample menu (accessible tablist with arrow-key navigation). */
export function SampleMenu() {
  const [active, setActive] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const gridRef = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid || prefersReducedMotion()) return
    const tween = gsap.from(grid.children, {
      autoAlpha: 0,
      y: 24,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.06,
    })
    return () => {
      tween.revert()
    }
  }, [active])

  const onKey = (e: KeyboardEvent) => {
    const n = sampleMenu.length
    let next = active
    if (e.key === 'ArrowRight') next = (active + 1) % n
    else if (e.key === 'ArrowLeft') next = (active - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    else return
    e.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  const group = sampleMenu[active]

  return (
    <SectionReveal id="menu" aria-labelledby="menu-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="menu-title"
            eyebrow="Sample Menu"
            title={
              <>
                A Menu Made for <em className="text-gold-deep">Your Event.</em>
              </>
            }
            intro="Grill, Curry & Wok — a flavour for every guest. Every dish below can be included in your quote."
          />

          <div
            data-reveal
            role="tablist"
            aria-label="Menu categories"
            onKeyDown={onKey}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0"
          >
            {sampleMenu.map((g, i) => (
              <button
                key={g.tab}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                role="tab"
                id={`menu-tab-${i}`}
                aria-selected={i === active}
                aria-controls="menu-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-sm transition-colors duration-300 ${
                  i === active
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-line bg-white/60 text-charcoal hover:border-ink/40'
                }`}
              >
                {g.tab}
              </button>
            ))}
          </div>
        </div>

        <div id="menu-panel" role="tabpanel" aria-labelledby={`menu-tab-${active}`} className="mt-12 md:mt-16">
          <ul ref={gridRef} key={group.tab} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {group.items.map((item) => (
              <li key={item.name} className="group overflow-hidden rounded-[1.25rem] border border-line bg-white/70">
                <div className="aspect-[4/3] overflow-hidden bg-sand">
                  <Img
                    photo={item.photo}
                    width={800}
                    sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                    className="transition-transform duration-[1.4s] ease-(--ease-soft) group-hover:scale-[1.05]"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-2xl text-ink">{item.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-olive/10 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.18em] text-olive">
                    <Check size={12} strokeWidth={2} aria-hidden="true" /> Included in quote
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-line pt-8 sm:flex-row sm:items-center">
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Representative dishes and imagery. Your final menu is composed around your event, guests and dietary
            needs.
          </p>
          <a href="#quote" className="btn btn-primary shrink-0">
            Build My Catering Menu <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </SectionReveal>
  )
}
