import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { fullMenu, fullMenuCategories } from '../data/fullMenu'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

const ALL = 'all'

/** Menu tabs: every category from the previous site, then an "All" tab. */
const tabs = [
  ...fullMenuCategories.map((c) => ({
    slug: c.slug,
    name: c.name,
    items: fullMenu.filter((i) => i.categories.includes(c.slug)),
  })),
  { slug: ALL, name: 'All', items: fullMenu },
]

/** Tabbed menu (accessible tablist with arrow-key navigation). */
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
    const n = tabs.length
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

  const group = tabs[active]

  return (
    <SectionReveal id="menu" aria-labelledby="menu-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="menu-title"
            eyebrow="Our Menu"
            title={
              <>
                Everything We <em className="text-gold-deep">Cook.</em>
              </>
            }
            intro="Our complete Indian and Indo-Chinese menu — a flavour for every guest. Every dish can be included in your catering quote."
          />

          <div
            data-reveal
            role="tablist"
            aria-label="Menu categories"
            onKeyDown={onKey}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0"
          >
            {tabs.map((g, i) => (
              <button
                key={g.slug}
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
                {g.name}
              </button>
            ))}
          </div>
        </div>

        <div id="menu-panel" role="tabpanel" aria-labelledby={`menu-tab-${active}`} className="mt-12 md:mt-16">
          <ul ref={gridRef} key={group.slug} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {group.items.map((item) => (
              <li key={item.id} className="group overflow-hidden rounded-[1.25rem] border border-line bg-white/70">
                <div className="aspect-[4/3] overflow-hidden bg-sand">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-[1.4s] ease-(--ease-soft) group-hover:scale-[1.05]"
                    />
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-2xl text-ink">{item.name}</h3>
                    <span className="shrink-0 pt-1 font-medium text-gold-deep">${item.price.toFixed(2)}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-line pt-8 sm:flex-row sm:items-center">
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Listed prices are for individual orders. Catering is quoted per event, composed around your guests and
            dietary needs.
          </p>
          <a href="#quote" className="btn btn-primary shrink-0">
            Build My Catering Menu <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </SectionReveal>
  )
}
