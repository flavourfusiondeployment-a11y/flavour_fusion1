import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import { whatsappHref } from '../data/business'
import { cateringMenu, type CateringItem } from '../data/cateringMenu'
import { thalis, type Thali } from '../data/thalis'
import { prefersReducedMotion } from '../lib/gsap'
import { formatMoney, fromPriceCents } from '../lib/order'
import { HScroll } from './HScroll'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

const menuBySlug = new Map<string, CateringItem>(cateringMenu.map((i) => [i.slug, i]))

/** Selection per thali: course label -> the dishes chosen for it (several allowed, empty when skipped). */
type Selection = Record<string, string[]>

const defaultSelection = (t: Thali): Selection =>
  Object.fromEntries(
    t.courses.map((c) => {
      const first = c.options.find((s) => menuBySlug.has(s))
      return [c.label, first ? [first] : []]
    }),
  )

export function PopularThalis() {
  const trackRef = useRef<HTMLUListElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  const [openId, setOpenId] = useState<string | null>(null)
  // Auto-slide: on by default, off for visitors who prefer reduced motion, and user-pausable.
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const holdUntil = useRef(0) // auto-slide waits while the visitor hovers, focuses or touches
  const onScreen = useRef(false)
  const [selections, setSelections] = useState<Record<string, Selection>>(() =>
    Object.fromEntries(thalis.map((t) => [t.id, defaultSelection(t)])),
  )

  const thali = thalis.find((t) => t.id === openId) ?? null
  const selection = thali ? selections[thali.id] : null

  // Slider: keep the arrow state and progress bar in sync with the scroll position.
  const sync = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const ratio = max > 0 ? el.scrollLeft / max : 0
    if (barRef.current) {
      barRef.current.style.width = `${Math.max(0.12, el.clientWidth / el.scrollWidth) * 100}%`
      barRef.current.style.transform = `translateX(${ratio * (1 / Math.max(0.12, el.clientWidth / el.scrollWidth) - 1) * 100}%)`
    }
    const start = el.scrollLeft <= 4
    const end = el.scrollLeft >= max - 4
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
  }, [])

  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [sync])

  const slide = (dir: 1 | -1) => {
    const el = trackRef.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    el.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: 'smooth' })
  }

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Auto-slide: one card every few seconds, right to left. At the last card it eases back to the first.
  useEffect(() => {
    if (!playing || openId) return
    const id = window.setInterval(() => {
      const el = trackRef.current
      const card = el?.firstElementChild as HTMLElement | null
      if (!el || !card || !onScreen.current || document.hidden || Date.now() < holdUntil.current) return
      const max = el.scrollWidth - el.clientWidth
      if (el.scrollLeft >= max - 4) el.scrollTo({ left: 0, behavior: 'smooth' })
      else el.scrollBy({ left: card.offsetWidth + 24, behavior: 'smooth' })
    }, 3500)
    return () => window.clearInterval(id)
  }, [playing, openId])

  const hold = (ms: number) => {
    holdUntil.current = ms === Infinity ? Infinity : Date.now() + ms
  }

  // Dialog: native <dialog> so focus trapping and Escape come for free.
  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (openId && !dlg.open) dlg.showModal()
    if (!openId && dlg.open) dlg.close()
  }, [openId])

  /** Adds the dish to the course, or removes it if it is already chosen. */
  const toggleDish = (courseLabel: string, slug: string) => {
    if (!thali) return
    setSelections((prev) => {
      const current = prev[thali.id][courseLabel]
      const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]
      return { ...prev, [thali.id]: { ...prev[thali.id], [courseLabel]: next } }
    })
  }

  const skipCourse = (courseLabel: string) => {
    if (!thali) return
    setSelections((prev) => ({ ...prev, [thali.id]: { ...prev[thali.id], [courseLabel]: [] } }))
  }

  const reset = () => {
    if (!thali) return
    setSelections((prev) => ({ ...prev, [thali.id]: defaultSelection(thali) }))
  }

  // The builder opens with this thali and exactly the dishes picked here.
  const builderHref = useMemo(() => {
    if (!thali || !selection) return '/build-thali'
    const picked = thali.courses.flatMap((c) => selection[c.label])
    return `/build-thali?thali=${thali.id}&items=${picked.join(',')}`
  }, [thali, selection])

  const message = useMemo(() => {
    if (!thali || !selection) return ''
    const lines = thali.courses
      .filter((c) => selection[c.label].length > 0)
      .map((c) => `• ${c.label}: ${selection[c.label].map((s) => menuBySlug.get(s)?.name).join(', ')}`)
    return `Hello! I'd like to request a customised ${thali.name}:\n${lines.join('\n')}`
  }, [thali, selection])

  return (
    <SectionReveal id="thalis" aria-labelledby="thalis-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            id="thalis-title"
            eyebrow="Treat Yourself to Our Must-Try List"
            title={
              <>
                Our Most Popular <em className="text-gold-deep">Thalis.</em>
              </>
            }
            intro="Pick a thali, then swap any dish to make it your own."
          />

          <div data-reveal className="flex shrink-0 gap-3">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause automatic sliding' : 'Play automatic sliding'}
              className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white/70 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
            >
              {playing ? <Pause size={17} strokeWidth={1.5} /> : <Play size={17} strokeWidth={1.5} />}
            </button>
            <button
              type="button"
              onClick={() => slide(-1)}
              disabled={edges.start}
              aria-label="Previous thalis"
              className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white/70 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory disabled:pointer-events-none disabled:opacity-35"
            >
              <ChevronLeft size={20} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              disabled={edges.end}
              aria-label="Next thalis"
              className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white/70 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory disabled:pointer-events-none disabled:opacity-35"
            >
              <ChevronRight size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <ul
          ref={trackRef}
          onScroll={sync}
          onMouseEnter={() => hold(Infinity)}
          onMouseLeave={() => hold(1000)}
          onFocus={() => hold(Infinity)}
          onBlur={() => hold(1000)}
          onTouchStart={() => hold(6000)}
          aria-label="Thalis"
          className="-mx-5 mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] md:-mx-10 md:px-10 [&::-webkit-scrollbar]:hidden"
        >
          {thalis.map((t) => (
            <li
              key={t.id}
              className="w-[82%] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
            >
              <button
                type="button"
                onClick={() => setOpenId(t.id)}
                aria-haspopup="dialog"
                className="group flex h-full w-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white/70 text-left transition-shadow duration-500 hover:shadow-xl"
              >
                <span className="block aspect-[5/3] overflow-hidden bg-sand">
                  <img
                    src={t.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[1.4s] ease-(--ease-soft) group-hover:scale-[1.06]"
                  />
                </span>
                <span className="flex flex-1 flex-col p-6">
                  <span className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
                    {t.courses.length} courses · customisable
                  </span>
                  <span className="mt-2 font-serif text-2xl text-ink">{t.name}</span>
                  <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{t.blurb}</span>
                  <span className="mt-5 inline-flex items-center gap-2 pt-1 text-sm font-medium text-ink">
                    Build your thali
                    <ArrowRight
                      size={15}
                      strokeWidth={1.6}
                      className="transition-transform duration-300 group-hover:translate-x-1.5"
                    />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div data-reveal className="mt-8 h-px overflow-hidden bg-line" aria-hidden="true">
          <span ref={barRef} className="block h-full w-1/3 bg-gold-deep transition-transform duration-200" />
        </div>

        <div data-reveal className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[1.25rem] border border-line bg-white/60 p-6 sm:flex-row sm:items-center md:p-8">
          <div>
            <h3 className="font-serif text-2xl text-ink">Want something different?</h3>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
              Build your own order from our full catering menu, see the price for your group size, then request a quote for your event.
            </p>
          </div>
          <Link to="/build-thali" className="btn btn-primary shrink-0">
            Build your own <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setOpenId(null)}
        onClick={(e) => e.target === e.currentTarget && setOpenId(null)}
        aria-labelledby="thali-title"
        className="m-auto w-[min(46rem,calc(100vw-1.5rem))] overflow-hidden rounded-[1.5rem] bg-ivory p-0 text-charcoal backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
      >
        {thali && selection && (
          <div className="scroll-thin max-h-[92dvh] overflow-y-auto">
            <div className="relative h-44 overflow-hidden bg-sand sm:h-52">
              <img src={thali.image} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <p className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-ivory/75">
                  Customise your thali
                </p>
                <h3 id="thali-title" className="mt-1 font-serif text-3xl text-ivory md:text-4xl">
                  {thali.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label="Close"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-ivory/90 text-ink transition-colors hover:bg-white"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-7 p-6 md:p-8">
              <p className="text-sm leading-relaxed text-muted">
                Tap dishes to add or remove them. Choose as many as you like in each course.
              </p>
              {thali.courses.map((course) => {
                const options = course.options.map((s) => menuBySlug.get(s)).filter((i): i is CateringItem => !!i)
                const chosen = selection[course.label]
                return (
                  <fieldset key={course.label} className="min-w-0">
                    <legend className="flex w-full items-baseline justify-between gap-4">
                      <span className="font-serif text-xl text-ink">{course.label}</span>
                      <span className="text-xs text-muted">
                        {chosen.length === 0
                          ? 'Skipped'
                          : chosen.length === 1
                            ? menuBySlug.get(chosen[0])?.name
                            : `${chosen.length} selected`}
                      </span>
                    </legend>
                    <HScroll label={`${course.label} dishes`} className="-mx-6 mt-3 md:-mx-8" trackClassName="gap-2.5 px-6 md:px-8">
                      {options.map((item) => {
                        const on = chosen.includes(item.slug)
                        return (
                          <button
                            key={item.slug}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggleDish(course.label, item.slug)}
                            className={`relative w-28 shrink-0 overflow-hidden rounded-xl border text-left transition-colors ${
                              on ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink/40'
                            }`}
                          >
                            <span className="block aspect-[4/3] bg-sand">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </span>
                            <span className="block min-h-[3.4rem] bg-white/70 px-2.5 py-2 text-[0.72rem] leading-tight text-charcoal">
                              {item.name}
                              <span className="mt-0.5 block text-[0.64rem] text-muted">
                                from {formatMoney(fromPriceCents(item))}
                                {item.pricing.kind === 'piece' ? ' / pc' : ''}
                              </span>
                            </span>
                            {on && (
                              <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-ivory">
                                <Check size={12} strokeWidth={2.4} />
                              </span>
                            )}
                          </button>
                        )
                      })}
                      <button
                        type="button"
                        aria-pressed={chosen.length === 0}
                        onClick={() => skipCourse(course.label)}
                        className={`grid w-20 shrink-0 place-items-center rounded-xl border px-2 text-xs transition-colors ${
                          chosen.length === 0 ? 'border-ink bg-ink text-ivory' : 'border-line text-muted hover:border-ink/40'
                        }`}
                      >
                        Skip
                      </button>
                    </HScroll>
                  </fieldset>
                )
              })}

              <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={reset}
                  className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  Reset to default
                </button>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link to={builderHref} className="btn btn-primary justify-center">
                    Customise &amp; order <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                  <a href={whatsappHref(message)} target="_blank" rel="noreferrer" className="btn btn-ghost justify-center">
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-muted">
                Add any dish from our catering menu, set your guest count to see your price, then request a quote. Nothing is charged until we confirm your date.
              </p>
            </div>
          </div>
        )}
      </dialog>
    </SectionReveal>
  )
}
