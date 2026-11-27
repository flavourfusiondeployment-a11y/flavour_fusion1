import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { photos, type Photo } from '../data/images'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap'
import { Img } from './Img'

interface Station {
  photo: Photo
  title: string
  note: string
}

const STATIONS: Station[] = [
  { photo: photos.longTable, title: 'The long table', note: 'Linen, posies and room for every guest.' },
  { photo: photos.buffetLine, title: 'Serving stations', note: 'Chafing stations arranged for an easy flow.' },
  { photo: photos.florals, title: 'Floral detail', note: 'Soft florals that echo the occasion.' },
  { photo: photos.placeSetting, title: 'Place settings', note: 'Glassware, plates and greenery, set with care.' },
  { photo: photos.desserts, title: 'Dessert display', note: 'Sweet finishes, individually presented.' },
  { photo: photos.banquetHall, title: 'Indoor banquet', note: 'Round tables dressed for the room.' },
  { photo: photos.spread, title: 'Appetizers, plated', note: 'Small plates that start the conversation.' },
]

/** Every station is the same size, so the row reads as one even line. */
const CARD_SIZE = 'h-[44svh] aspect-[4/5] max-md:h-[52svh] max-md:aspect-auto max-md:w-[78vw]'

/**
 * "The Art of Presentation" as a pinned, horizontally scrolling table:
 *  - vertical scroll glides one row of stations sideways
 *  - a gold garland strings itself from photo to photo, lighting a marigold at each
 *  - the station passing the centre comes forward in full colour
 *  - an outlined phrase drifts the opposite way behind everything
 * On small screens and with reduced motion it becomes a native swipeable row with the garland drawn.
 */
export function PresentationGallery() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    const svg = svgRef.current
    const path = pathRef.current
    if (!section || !track || !svg || !path) return

    const anchors = () => Array.from(track.querySelectorAll<HTMLElement>('[data-anchor]'))
    const blossoms = () => Array.from(svg.querySelectorAll<SVGGElement>('[data-blossom]'))

    /** Build the garland: a sagging curve hung between the top-centre of each card. */
    const buildGarland = () => {
      const w = track.scrollWidth
      const h = track.offsetHeight
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
      svg.style.width = `${w}px`
      svg.style.height = `${h}px`
      const pts = anchors().map((el) => {
        const card = el.closest<HTMLElement>('[data-card]')!
        const x = card.offsetLeft + card.offsetWidth / 2
        // offsetTop ignores transforms, so include the vertical "drop" offset by reading the rect.
        const y = el.getBoundingClientRect().top - track.getBoundingClientRect().top - 18
        return { x, y }
      })
      if (pts.length < 2) return
      let d = `M ${pts[0].x - 120} ${pts[0].y + 6} Q ${pts[0].x - 60} ${pts[0].y + 14} ${pts[0].x} ${pts[0].y}`
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]
        const b = pts[i]
        const sag = Math.min(90, (b.x - a.x) * 0.18)
        d += ` Q ${(a.x + b.x) / 2} ${Math.max(a.y, b.y) + sag} ${b.x} ${b.y}`
      }
      const last = pts[pts.length - 1]
      d += ` Q ${last.x + 60} ${last.y + 14} ${last.x + 120} ${last.y + 6}`
      path.setAttribute('d', d)
      blossoms().forEach((g, i) => {
        const p = pts[i]
        if (p) g.setAttribute('transform', `translate(${p.x} ${p.y})`)
      })
      return pts
    }

    const mm = gsap.matchMedia()

    // Small screens: native swipeable row, garland fully drawn.
    mm.add('(max-width: 767px)', () => {

      buildGarland()
      path.style.strokeDasharray = 'none'
      blossoms().forEach((b) => b.classList.add('is-lit'))
      const onResize = () => buildGarland()
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    })

    // Horizontal scene. Like the hero, it is driven entirely by the visitor's own scrolling
    // (nothing moves by itself), so it stays on under reduced motion; only the easing lag is dropped.
    mm.add('(min-width: 768px)', () => {

      const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-card]'))
      const counter = section.querySelector<HTMLElement>('[data-counter]')
      const bar = section.querySelector<HTMLElement>('[data-bar]')
      const phrase = section.querySelector<HTMLElement>('[data-phrase]')
      let pts: { x: number; y: number }[] = []
      let len = 0
      let lastActive = -1

      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)

      const measure = () => {
        gsap.set(track, { x: 0 })
        pts = buildGarland() ?? []
        len = path.getTotalLength()
        path.style.strokeDasharray = `${len}`
        path.style.strokeDashoffset = `${len}`
      }

      const render = (progress: number) => {
        const x = -distance() * progress
        gsap.set(track, { x })
        if (phrase) gsap.set(phrase, { x: x * 0.25 })
        if (bar) bar.style.transform = `scaleX(${progress})`

        // Garland reaches just past the centre of the screen.
        // ...and finishes its last flourish exactly as the scene ends.
        const reachX = -x + window.innerWidth * (0.62 + 0.38 * progress)
        const total = track.scrollWidth || 1
        path.style.strokeDashoffset = `${len * (1 - Math.min(1, Math.max(0, reachX / total)))}`
        blossoms().forEach((b, i) => b.classList.toggle('is-lit', !!pts[i] && pts[i].x < reachX))

        // Centre focus.
        const mid = window.innerWidth / 2
        let active = 0
        let best = Infinity
        cards.forEach((card, i) => {
          const c = card.offsetLeft + card.offsetWidth / 2 + x
          const dist = Math.abs(c - mid)
          const t = Math.min(1, dist / (window.innerWidth * 0.55))
          if (dist < best) {
            best = dist
            active = i
          }
          const media = card.querySelector<HTMLElement>('[data-media]')
          const img = card.querySelector<HTMLElement>('img')
          if (media) {
            media.style.removeProperty('transform')
            media.style.filter = `saturate(${1 - t * 0.55}) brightness(${1 - t * 0.06})`
          }
          if (img) img.style.transform = `translateX(${(c - mid) * -0.06}px) scale(1.12)`
        })
        if (active !== lastActive) {
          lastActive = active
          if (counter) counter.textContent = String(active + 1).padStart(2, '0')
          cards.forEach((c, i) => c.classList.toggle('is-active', i === active))
        }
      }

      // Pinned with CSS (a tall section + sticky stage), exactly like the hero. The section's height
      // is fixed from the row's width, so the page never changes height mid-scroll and every
      // scroll effect further down stays measured correctly.
      const setHeight = () => {
        section.style.height = `${window.innerHeight + distance()}px`
      }
      setHeight()
      measure()
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: prefersReducedMotion() ? true : 0.8,
        invalidateOnRefresh: true,
        onRefreshInit: () => {
          setHeight()
          measure()
        },
        onRefresh: (self) => render(self.progress),
        onUpdate: (self) => render(self.progress),
      })
      render(st.progress)

      return () => {
        section.style.removeProperty('height')
        cards.forEach((card) => {
          card.classList.remove('is-active')
          const media = card.querySelector<HTMLElement>('[data-media]')
          const img = card.querySelector<HTMLElement>('img')
          media?.style.removeProperty('transform')
          media?.style.removeProperty('filter')
          if (img) img.style.removeProperty('transform')
        })
        gsap.set(track, { clearProps: 'transform' })
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="presentation"
      aria-labelledby="presentation-title"
      className="presentation relative overflow-x-clip"
    >
      <div className="relative md:sticky md:top-0 md:h-svh md:overflow-hidden">
      <div className="flex h-full flex-col py-16 md:py-0 md:pt-[max(6.5rem,12svh)]">
        {/* Header */}
        <div className="relative z-10 flex flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:pl-[max(48px,6vw)] md:pr-[max(48px,6vw)]">
          <div>
            <p className="eyebrow">The Art of Presentation</p>
            <h2 id="presentation-title" className="display mt-4 text-[2.4rem] sm:text-5xl lg:text-[3.6rem]">
              Beautifully Arranged. <em className="text-gold-deep">Thoughtfully Served.</em>
            </h2>
          </div>
          <div className="hidden min-w-[12rem] md:block" aria-hidden="true">
            <p className="flex items-baseline justify-end gap-2 font-serif text-ink">
              <span data-counter className="text-4xl">
                01
              </span>
              <span className="text-muted">/ {String(STATIONS.length).padStart(2, '0')}</span>
            </p>
            <span className="mt-3 block h-px w-full bg-line">
              <span data-bar className="block h-full w-full origin-left scale-x-0 bg-gold" />
            </span>
            <p className="mt-2 text-right text-[0.62rem] uppercase tracking-[0.26em] text-muted">Scroll to walk the table</p>
          </div>
        </div>

        {/* Drifting outlined phrase */}
        <div
          data-phrase
          aria-hidden="true"
          className="presentation-phrase pointer-events-none absolute left-0 top-[52%] z-0 -translate-y-1/2 whitespace-nowrap font-serif text-[22vw] leading-none md:text-[15vw]"
        >
          Arranged · Served · Celebrated · Arranged · Served
        </div>

        {/* Track */}
        <div className="relative z-10 mt-10 flex-1 md:mt-0 md:flex md:items-center md:pt-[max(2.5rem,6svh)]">
          <div
            className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:overflow-visible"
            role="region"
            aria-label="Presentation details — scroll sideways"
            tabIndex={0}
          >
            <div
              ref={trackRef}
              className="relative flex w-max snap-x snap-mandatory items-start gap-6 px-5 pb-4 pt-16 will-change-transform md:snap-none md:gap-[4vw] md:pl-[max(48px,6vw)] md:pr-[30vw] md:pt-0"
            >
              {/* Garland */}
              <svg ref={svgRef} className="pointer-events-none absolute left-0 top-0 z-20 overflow-visible" aria-hidden="true">
                <path
                  ref={pathRef}
                  fill="none"
                  stroke="var(--color-gold)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeDasharray="0"
                />
                {STATIONS.map((s) => (
                  <g key={s.title} data-blossom className="presentation-blossom">
                    <g className="presentation-blossom-inner">
                      {[0, 60, 120, 180, 240, 300].map((r) => (
                        <ellipse key={r} cx="0" cy="-6" rx="3.6" ry="6" fill="#e0a03c" transform={`rotate(${r})`} />
                      ))}
                      <circle r="3.4" fill="#b8641e" />
                      <path d="M0 6 L0 20" stroke="var(--color-olive)" strokeWidth="1" />
                    </g>
                  </g>
                ))}
              </svg>

              {/* Intro card */}
              <div className="hidden w-[min(22vw,18rem)] shrink-0 md:block">
                <p className="text-sm leading-relaxed text-muted">
                  Long tables, polished serving stations, linen, florals and displays — every arrangement is composed
                  to suit the room and the occasion.
                </p>
                <svg viewBox="0 0 120 70" className="mt-8 h-16 w-28 text-gold-deep" aria-hidden="true">
                  <path d="M10 56h100M18 56c0-24 18-40 42-40s42 16 42 40" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <circle cx="60" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M30 62h60" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </div>

              {STATIONS.map((s, i) => (
                <figure
                  key={s.title}
                  data-card
                  className="presentation-card shrink-0 snap-center"
                >
                  <div data-anchor className="h-px w-full" aria-hidden="true" />
                  <div
                    data-media
                    className={`relative overflow-hidden rounded-[1.25rem] bg-sand shadow-[0_30px_60px_-40px_rgb(27_25_22/0.45)] ${CARD_SIZE}`}
                  >
                    <Img photo={s.photo} width={900} sizes="(min-width: 768px) 34vw, 80vw" />
                  </div>
                  <figcaption className="mt-4 max-w-[19rem]">
                    <p className="flex items-baseline gap-3">
                      <span className="font-serif text-sm text-gold-deep">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-serif text-xl text-ink">{s.title}</span>
                    </p>
                    <p className="presentation-note mt-1 pl-7 text-sm text-muted">{s.note}</p>
                  </figcaption>
                </figure>
              ))}

              {/* End card */}
              <div className="flex w-[78vw] shrink-0 snap-center flex-col justify-center md:w-[min(26vw,22rem)]">
                <p className="eyebrow">Your table, next</p>
                <p className="display mt-4 text-[2rem] md:text-[2.4rem]">
                  Every detail, <em className="text-gold-deep">set for your guests.</em>
                </p>
                <a href="#quote" className="btn btn-primary mt-7 self-start">
                  Plan Your Event <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
        <p className="px-5 text-xs text-muted/80 md:hidden">Swipe to walk the table · Representative imagery.</p>
      </div>
      </div>
    </section>
  )
}
