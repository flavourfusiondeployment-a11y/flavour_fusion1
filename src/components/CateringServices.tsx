import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  ArrowRight,
  BriefcaseBusiness,
  Cake,
  Gem,
  HeartHandshake,
  ShoppingBag,
  Sparkles,
  Truck,
  UsersRound,
  UtensilsCrossed,
  Wine,
  type LucideIcon,
} from 'lucide-react'
import { serviceStyles, type EventType } from '../data/business'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { selectEventType } from '../lib/events'
import { SectionReveal } from './SectionReveal'

interface Occasion {
  title: string
  copy: string
  guests: string
  picks: string[]
  icon: LucideIcon
  eventType: EventType
}

/**
 * Popular picks come from the sample menu; guest sizes are typical ranges from the quote wizard,
 * shown as guidance (not limits).
 */
const OCCASIONS: Occasion[] = [
  {
    title: 'Weddings',
    copy: 'Generous menus and elegant buffet stations for the day that matters most.',
    guests: '100–500+ guests',
    picks: ['Mutton Biryani', 'Tandoori Chicken', 'Festive Sweets'],
    icon: Gem,
    eventType: 'Wedding',
  },
  {
    title: 'Corporate Events',
    copy: 'Polished catering for meetings, launches, offsites and office functions.',
    guests: '50–250 guests',
    picks: ['Hakka Noodles', 'Paneer Tikka Masala', 'Bread Basket'],
    icon: BriefcaseBusiness,
    eventType: 'Corporate Event',
  },
  {
    title: 'Birthday Parties',
    copy: 'Crowd-pleasing spreads for milestone birthdays and family parties alike.',
    guests: '25–100 guests',
    picks: ['Honey Garlic Wings', 'Chole Bhature', 'Festive Sweets'],
    icon: Cake,
    eventType: 'Birthday Party',
  },
  {
    title: 'Family Functions',
    copy: 'Home-style warmth for poojas, reunions, anniversaries and get-togethers.',
    guests: '25–100 guests',
    picks: ['Sarson Ka Saag', 'Dal Baati Churma', 'Bengali Thali'],
    icon: HeartHandshake,
    eventType: 'Family Function',
  },
  {
    title: 'Festivals',
    copy: 'Festive menus for Diwali, Eid, Navratri and community celebrations.',
    guests: '100–500+ guests',
    picks: ['Mutton Biryani', 'Chole Bhature', 'Festive Sweets'],
    icon: Sparkles,
    eventType: 'Festival',
  },
  {
    title: 'Private Parties',
    copy: 'Intimate gatherings at home or a venue, with menus shaped around your guests.',
    guests: '25–50 guests',
    picks: ['Grilled Seafood Platter', 'Coastal Fish Curry', 'Tomato Basil Soup'],
    icon: Wine,
    eventType: 'Private Party',
  },
]

const STYLE_ICON: Record<string, LucideIcon> = {
  'Full-Service': UtensilsCrossed,
  Delivery: Truck,
  Pickup: ShoppingBag,
}

/**
 * The first chapter after the film. It continues the hero on the same white ground, with the
 * story counter picking up at 06 after the hero's 05 "Celebrate". The film dissolves into this
 * section at the end of its scroll (see CinematicHero).
 *
 * Layout: a centred editorial headline (a gold swash draws under "yours"), then an occasion
 * picker — names on the left, a detail card on the right that follows the selection.
 */
export function CateringServices() {
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  const occasion = OCCASIONS[active]

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-swash]',
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.6,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: '[data-swash]', start: 'top 85%', once: true },
        },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  // Soft cross-fade of the detail card whenever the selection changes.
  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || prefersReducedMotion()) return
    const tween = gsap.fromTo(
      card.querySelectorAll('[data-detail]'),
      { autoAlpha: 0, y: 14 },
      { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.05 },
    )
    return () => {
      tween.kill()
    }
  }, [active])

  const onKey = (e: KeyboardEvent) => {
    const n = OCCASIONS.length
    let next = active
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (active + 1) % n
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (active - 1 + n) % n
    else return
    e.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  const Icon = occasion.icon

  return (
    <SectionReveal id="services" aria-labelledby="services-title" className="relative pb-20 md:pb-28">
      <div ref={rootRef} className="mx-auto max-w-7xl px-5 pt-14 md:px-10 md:pt-24">
        {/* Centred editorial headline */}
        <div className="mx-auto max-w-4xl text-center">
          <p data-reveal className="eyebrow inline-flex items-center gap-3">
            <span className="font-serif text-sm normal-case tracking-normal text-gold">06</span>
            <span className="h-px w-6 bg-gold/60" aria-hidden="true" />
            Catering for Every Occasion
            <span className="h-px w-6 bg-gold/60" aria-hidden="true" />
          </p>
          <h2
            id="services-title"
            data-reveal
            className="mt-7 font-serif text-[clamp(2.6rem,7.5vw,3.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-ink md:text-[clamp(3.6rem,6.4vw,6.4rem)]"
          >
            Now, let’s set the table
            <span className="relative mt-1 block italic text-gold-deep">
              for yours.
              <svg
                viewBox="0 0 320 30"
                preserveAspectRatio="none"
                className="absolute -bottom-3 left-1/2 h-4 w-[min(70%,22rem)] -translate-x-1/2 md:-bottom-4 md:h-5"
                aria-hidden="true"
              >
                <path
                  data-swash
                  d="M6 20 C 70 6, 140 4, 200 12 S 290 26, 314 10"
                  fill="none"
                  stroke="var(--color-gold)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                />
              </svg>
            </span>
          </h2>
          <p data-reveal className="mx-auto mt-10 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            Every occasion asks for something different. Choose yours — we’ll shape the menu, the quantities and
            the service around your guests.
          </p>
        </div>

        {/* Occasion picker */}
        <div data-reveal className="mt-14 grid gap-6 md:mt-20 lg:grid-cols-12 lg:gap-12">
          <div
            role="tablist"
            aria-label="Occasions"
            aria-orientation="vertical"
            onKeyDown={onKey}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:col-span-5 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0"
          >
            {OCCASIONS.map((o, i) => {
              const on = i === active
              return (
                <button
                  key={o.title}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  id={`occasion-tab-${i}`}
                  aria-selected={on}
                  aria-controls="occasion-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className={`group flex shrink-0 items-baseline gap-4 rounded-full border px-5 py-2.5 text-left transition-colors duration-300 lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-0 lg:py-5 ${
                    on ? 'border-ink bg-ink text-ivory lg:bg-transparent lg:text-ink' : 'border-line text-charcoal lg:text-ink/45 lg:hover:text-ink'
                  }`}
                >
                  <span className={`hidden font-serif text-sm lg:inline ${on ? 'text-gold-deep' : 'text-ink/30'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-nowrap text-sm lg:font-serif lg:text-[2.6rem] lg:leading-none lg:transition-transform lg:duration-500 lg:group-aria-selected:translate-x-2">
                    {o.title}
                  </span>
                  <ArrowRight
                    size={22}
                    strokeWidth={1.2}
                    className={`ml-auto hidden self-center text-gold-deep transition-all duration-500 lg:block ${on ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'}`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>

          {/* Detail card */}
          <div
            ref={cardRef}
            id="occasion-panel"
            role="tabpanel"
            aria-labelledby={`occasion-tab-${active}`}
            className="relative overflow-hidden rounded-[1.75rem] border border-line bg-ivory/70 p-7 md:p-10 lg:col-span-7"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-10 font-serif text-[11rem] leading-none text-gold/10 md:text-[14rem]"
            >
              {String(active + 1).padStart(2, '0')}
            </span>
            <div className="relative">
              <span data-detail className="grid h-16 w-16 place-items-center rounded-full border border-gold/50 text-gold-deep">
                <Icon size={26} strokeWidth={1.1} aria-hidden="true" />
              </span>
              <h3 data-detail className="display mt-6 text-[2.2rem] md:text-[3rem]">
                {occasion.title}
              </h3>
              <p data-detail className="mt-3 max-w-md leading-relaxed text-muted">
                {occasion.copy}
              </p>

              <dl data-detail className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
                <div>
                  <dt className="flex items-center gap-2 text-[0.64rem] font-medium uppercase tracking-[0.22em] text-olive">
                    <UsersRound size={14} strokeWidth={1.4} aria-hidden="true" /> Typical size
                  </dt>
                  <dd className="mt-2 font-serif text-2xl text-ink">{occasion.guests}</dd>
                </div>
                <div>
                  <dt className="text-[0.64rem] font-medium uppercase tracking-[0.22em] text-olive">Popular picks</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {occasion.picks.map((p) => (
                      <span key={p} className="rounded-full border border-line bg-white px-3 py-1 text-xs text-charcoal">
                        {p}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              <a
                data-detail
                href="#quote"
                onClick={() => selectEventType(occasion.eventType)}
                className="btn btn-primary mt-9"
              >
                Plan this {occasion.eventType.toLowerCase()} <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* How we serve — real service styles */}
        <div className="mt-16 grid gap-8 md:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p data-reveal className="eyebrow">
              How We Serve
            </p>
            <h3 data-reveal className="display mt-4 text-[2rem] md:text-[2.6rem]">
              Three ways to be <em className="text-gold-deep">served.</em>
            </h3>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            {serviceStyles.map((s, i) => {
              const StyleIcon = STYLE_ICON[s.name]
              return (
                <li
                  key={s.name}
                  data-reveal
                  data-reveal-delay={i * 0.08}
                  className="rounded-[1.25rem] border border-line bg-ivory/50 p-6"
                >
                  <StyleIcon size={22} strokeWidth={1.2} className="text-gold-deep" aria-hidden="true" />
                  <h4 className="mt-4 font-serif text-2xl text-ink">{s.name}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </SectionReveal>
  )
}
