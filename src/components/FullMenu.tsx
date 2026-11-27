import { useMemo, useState } from 'react'
import { fullMenu, fullMenuCategories } from '../data/fullMenu'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

const ALL = 'all'

/** Complete menu carried over from the previous site, filterable by category. */
export function FullMenu() {
  const [active, setActive] = useState<string>(fullMenuCategories[0].slug)

  const items = useMemo(
    () => (active === ALL ? fullMenu : fullMenu.filter((i) => i.categories.includes(active))),
    [active],
  )

  const chips = [...fullMenuCategories, { slug: ALL, name: 'All', count: fullMenu.length }]

  return (
    <SectionReveal id="full-menu" aria-labelledby="full-menu-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHeading
          id="full-menu-title"
          eyebrow="Full Menu"
          title={
            <>
              Everything We <em className="text-gold-deep">Cook.</em>
            </>
          }
          intro="Our complete Indian and Indo-Chinese menu. Prices are for individual orders; catering is quoted per event."
        />

        <div data-reveal role="group" aria-label="Filter menu by category" className="mt-10 flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={c.slug === active}
              onClick={() => setActive(c.slug)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors duration-300 ${
                c.slug === active
                  ? 'border-ink bg-ink text-ivory'
                  : 'border-line bg-white/60 text-charcoal hover:border-ink/40'
              }`}
            >
              {c.name} <span className="opacity-60">{c.count}</span>
            </button>
          ))}
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {items.map((item) => (
            <li key={item.id} className="flex overflow-hidden rounded-[1.25rem] border border-line bg-white/70">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-28 shrink-0 object-cover sm:w-32"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl text-ink">{item.name}</h3>
                  <span className="shrink-0 font-medium text-gold-deep">${item.price.toFixed(2)}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SectionReveal>
  )
}
