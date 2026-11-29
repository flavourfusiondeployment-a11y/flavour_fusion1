import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Utensils } from 'lucide-react'
import { cateringCategories, cateringMenu } from '../data/cateringMenu'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { PriceList } from './PriceList'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

const ALL = 'all'

/** Menu tabs: every category on the catering menu, then an "All" tab. */
const tabs = [
  ...cateringCategories.map((c) => ({
    slug: c.slug,
    name: c.name,
    items: cateringMenu.filter((i) => i.category === c.slug),
  })),
  { slug: ALL, name: 'All', items: cateringMenu },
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
            eyebrow="Catering Menu"
            title={
              <>
                Priced by the <em className="text-gold-deep">Tray.</em>
              </>
            }
            intro="Our catering menu. Each dish is priced by tray size, so you pay for the group you are feeding."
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
              <li key={item.slug} className="group flex flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white/70">
                <div className="aspect-[4/3] overflow-hidden bg-sand">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-[1.4s] ease-(--ease-soft) group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-gold-deep/50" aria-hidden="true">
                      <Utensils size={34} strokeWidth={1.1} />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-2xl text-ink">{item.name}</h3>
                  <PriceList item={item} className="mt-4" />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-line pt-8 sm:flex-row sm:items-center">
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Trays are priced for the number of people they serve. For other group sizes we combine trays, and your
            exact total is shown before you send a request.
          </p>
          <Link to="/build-thali" className="btn btn-primary shrink-0">
            Build My Catering Order <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </SectionReveal>
  )
}
