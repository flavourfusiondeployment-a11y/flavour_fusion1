import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Pencil } from 'lucide-react'
import { business, cuisines, eventTypes, guestRanges, menuCategories } from '../data/business'
import { guestsFromRange, saveDraft, suggestFromWizard, type QuoteDraft } from '../lib/draft'
import { onSelectEventType } from '../lib/events'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { SectionReveal } from './SectionReveal'

/**
 * The home-page quote wizard collects the event and rough food preferences. Finishing it does not
 * send anything: it hands the answers to the thali builder (/build-thali), which pins down the
 * exact dishes and guest count and submits the request to the order system (api/quote).
 */
type Data = {
  eventType: string
  date: string
  guests: string
  cuisines: string[]
  menu: string[]
  name: string
  phone: string
  email: string
  state: string
  location: string
  notes: string
}

const EMPTY: Data = {
  eventType: '',
  date: '',
  guests: '',
  cuisines: [],
  menu: [],
  name: '',
  phone: '',
  email: '',
  state: '',
  location: '',
  notes: '',
}

const STEPS = ['Date', 'Guests', 'Cuisine', 'Menu', 'Details'] as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function todayISO() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

function formatDate(iso: string) {
  if (!iso) return '—'
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function validPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
  return national.length === 10
}

function stepError(step: number, d: Data): Partial<Record<keyof Data, string>> {
  const e: Partial<Record<keyof Data, string>> = {}
  if (step === 0) {
    if (!d.date) e.date = 'Please pick your catering date.'
    else if (d.date < todayISO()) e.date = 'Please choose a date in the future.'
  }
  if (step === 1 && !d.guests) e.guests = 'Please choose a guest range.'
  if (step === 2 && d.cuisines.length === 0) e.cuisines = 'Select at least one cuisine.'
  if (step === 3 && d.menu.length === 0) e.menu = 'Select at least one menu category.'
  if (step === 4) {
    if (d.name.trim().length < 2) e.name = 'Please enter your name.'
    if (!validPhone(d.phone)) e.phone = 'Please enter a valid 10-digit mobile number.'
    if (!EMAIL_RE.test(d.email.trim())) e.email = 'Please enter a valid email address.'
    if (!d.state) e.state = 'Please select the state of your event.'
  }
  return e
}

/** Short answer shown under each completed step number. */
function stepValue(i: number, d: Data) {
  if (i === 0) return d.date ? formatDate(d.date).replace(/^\w+, /, '') : ''
  if (i === 1) return d.guests
  if (i === 2) return d.cuisines.join(', ')
  if (i === 3) return d.menu.join(', ')
  return d.name
}

function toDraft(d: Data): QuoteDraft {
  const { base, items } = suggestFromWizard(d.cuisines, d.menu)
  return {
    eventType: d.eventType,
    eventDate: d.date,
    guestRange: d.guests,
    guests: guestsFromRange(d.guests),
    name: d.name.trim(),
    phone: d.phone.trim(),
    email: d.email.trim(),
    state: d.state,
    venue: d.location.trim(),
    notes: d.notes.trim(),
    cuisines: d.cuisines,
    menu: d.menu,
    base,
    items,
  }
}

export function QuoteWizard() {
  const navigate = useNavigate()
  const [data, setData] = useState<Data>(EMPTY)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({})
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  const stageRef = useRef<HTMLDivElement>(null)
  const prevStep = useRef(0)

  // Slide each new step in from the direction of travel.
  useLayoutEffect(() => {
    const stage = stageRef.current
    const dir = step >= prevStep.current ? 1 : -1
    prevStep.current = step
    if (!stage || prefersReducedMotion() || firstRender.current) return
    const tween = gsap.fromTo(
      stage,
      { autoAlpha: 0, x: 28 * dir },
      { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
    )
    return () => {
      tween.kill()
    }
  }, [step])

  useEffect(
    () =>
      onSelectEventType((type) => {
        setData((d) => ({ ...d, eventType: type }))
      }),
    [],
  )

  // Move focus to the new step's heading (not on first render, so the page doesn't jump).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus({ preventScroll: true })
  }, [step])

  const set = <K extends keyof Data>(key: K, value: Data[K]) => {
    setData((d) => ({ ...d, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }
  const toggle = (key: 'cuisines' | 'menu', value: string) =>
    set(key, data[key].includes(value) ? data[key].filter((v) => v !== value) : [...data[key], value])

  const next = () => {
    const e = stepError(step, data)
    setErrors(e)
    if (Object.keys(e).length) return false
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
    return true
  }

  function submit() {
    const e = stepError(4, data)
    setErrors(e)
    if (Object.keys(e).length) return
    saveDraft(toDraft(data))
    navigate('/build-thali?from=quote')
  }

  return (
    <SectionReveal id="quote" aria-labelledby="quote-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-3 sm:px-5 md:px-10">
        <div
          data-reveal
          className="relative overflow-hidden rounded-[2rem] bg-ink px-5 py-12 text-ivory sm:px-8 md:px-12 md:py-16 lg:rounded-[2.5rem]"
        >
          {/* soft warm glow so the dark panel feels lit rather than blocked-in */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-gold/15 blur-3xl"
          />
          <div className="relative">
            {/* Heading */}
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow text-gold">Get a Quote</p>
                <h2 id="quote-title" className="display mt-5 text-[2.3rem] text-ivory sm:text-5xl lg:text-[3.6rem]">
                  Plan Your Catering in <em className="text-gold">5 Simple Steps.</em>
                </h2>
              </div>
              <p className="max-w-sm leading-relaxed text-ivory/65 md:pb-2">
                Tell us about your event, then choose your exact dishes. We confirm your date, and you pay a
                small deposit online to book.
              </p>
            </div>

            {/* Stepper — the numbers are the section's headline act */}
            <ol aria-label="Quote steps" className="relative mt-12 grid grid-cols-5 border-t border-ivory/15 md:mt-16">
              <span
                aria-hidden="true"
                className="absolute -top-px left-0 h-[2px] bg-gold transition-[width] duration-700 ease-(--ease-soft)"
                style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
              />
              {STEPS.map((label, i) => {
                const done = i < step
                const current = i === step
                const value = stepValue(i, data)
                const editable = done
                const inner = (
                  <>
                    <span
                      className={`stepper-num block font-serif text-[clamp(2.2rem,7vw,5.4rem)] leading-[0.9] transition-colors duration-500 ${
                        current ? 'is-current' : done ? 'is-done' : 'is-future'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`mt-3 flex items-center gap-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] md:text-[0.68rem] ${
                        current ? 'text-gold' : done ? 'text-ivory' : 'text-ivory/40'
                      }`}
                    >
                      {done && <Check size={12} strokeWidth={2} className="text-gold" aria-hidden="true" />}
                      {label}
                    </span>
                    {done && value && (
                      <span className="mt-1 hidden max-w-full truncate text-xs text-ivory/55 sm:block">
                        {value}
                        {editable && <Pencil size={10} strokeWidth={1.6} className="ml-1.5 inline text-gold" aria-hidden="true" />}
                      </span>
                    )}
                  </>
                )
                return (
                  <li key={label} className="min-w-0 pr-2 pt-5 md:pr-6 md:pt-7" aria-current={current ? 'step' : undefined}>
                    {editable ? (
                      <button
                        type="button"
                        onClick={() => setStep(i)}
                        className="block w-full min-w-0 text-left"
                        aria-label={`Edit step ${i + 1}, ${label}${value ? `: ${value}` : ''}`}
                      >
                        {inner}
                      </button>
                    ) : (
                      inner
                    )}
                  </li>
                )
              })}
            </ol>

            <div className="mt-10 grid gap-6 md:mt-12 lg:grid-cols-12 lg:gap-8">
            {/* Card */}
            <div className="min-w-0 lg:col-span-8">
              <div className="relative rounded-[1.5rem] bg-ivory p-6 text-charcoal shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)] sm:p-8 md:p-10">
                <div ref={stageRef}>
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (step < STEPS.length - 1) next()
                    else submit()
                  }}
                >

                  {step === 0 && (
                    <Step headingRef={headingRef} title="When’s your event?" hint="Pick your catering date.">
                      <div className="grid gap-6 sm:grid-cols-2">
                        <Field label="Event / Catering Date" error={errors.date}>
                          {(p) => (
                            <input {...p} type="date" min={todayISO()} value={data.date} onChange={(e) => set('date', e.target.value)} />
                          )}
                        </Field>
                        <Field label="Occasion (optional)">
                          {(p) => (
                            <select {...p} value={data.eventType} onChange={(e) => set('eventType', e.target.value)}>
                              <option value="">Select an occasion</option>
                              {eventTypes.map((t) => (
                                <option key={t}>{t}</option>
                              ))}
                            </select>
                          )}
                        </Field>
                      </div>
                    </Step>
                  )}

                  {step === 1 && (
                    <Step headingRef={headingRef} title="How many guests?" hint="Choose the range that fits your event. You will confirm the exact number next." error={errors.guests}>
                      <div role="radiogroup" aria-label="Guest count" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {guestRanges.map((g) => (
                          <Choice
                            key={g.value}
                            type="radio"
                            name="guests"
                            checked={data.guests === g.value}
                            onChange={() => set('guests', g.value)}
                            title={g.value}
                            sub={g.label}
                          />
                        ))}
                      </div>
                    </Step>
                  )}

                  {step === 2 && (
                    <Step headingRef={headingRef} title="Pick your cuisine" hint="Select one or more." error={errors.cuisines}>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {cuisines.map((c) => (
                          <Choice
                            key={c}
                            type="checkbox"
                            name="cuisines"
                            checked={data.cuisines.includes(c)}
                            onChange={() => toggle('cuisines', c)}
                            title={c}
                          />
                        ))}
                      </div>
                    </Step>
                  )}

                  {step === 3 && (
                    <Step
                      headingRef={headingRef}
                      title="Build your menu"
                      hint="Select the courses you want. We will suggest dishes for them next, and you can change every one."
                      error={errors.menu}
                    >
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {menuCategories.map((m) => (
                          <Choice
                            key={m.name}
                            type="checkbox"
                            name="menu"
                            checked={data.menu.includes(m.name)}
                            onChange={() => toggle('menu', m.name)}
                            title={m.name}
                            sub={m.desc}
                          />
                        ))}
                      </div>
                    </Step>
                  )}

                  {step === 4 && (
                    <Step headingRef={headingRef} title="A few details" hint="So we can prepare and send your quote.">
                      <div className="grid gap-6 sm:grid-cols-2">
                        <Field label="Name" error={errors.name}>
                          {(p) => <input {...p} name="name" autoComplete="name" value={data.name} onChange={(e) => set('name', e.target.value)} />}
                        </Field>
                        <Field label="Mobile Number" error={errors.phone}>
                          {(p) => (
                            <input {...p} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(516) 555-0123" value={data.phone} onChange={(e) => set('phone', e.target.value)} />
                          )}
                        </Field>
                        <Field label="Email" error={errors.email}>
                          {(p) => (
                            <input {...p} name="email" type="email" inputMode="email" autoComplete="email" placeholder="you@email.com" value={data.email} onChange={(e) => set('email', e.target.value)} />
                          )}
                        </Field>
                        <Field label="Event Location" error={errors.state}>
                          {(p) => (
                            <select {...p} name="state" value={data.state} onChange={(e) => set('state', e.target.value)}>
                              <option value="">Select a state</option>
                              {business.coverageStates.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          )}
                        </Field>
                        <Field label="Venue or town (optional)" className="sm:col-span-2">
                          {(p) => <input {...p} name="location" autoComplete="address-level2" value={data.location} onChange={(e) => set('location', e.target.value)} />}
                        </Field>
                        <Field label="Anything else? (optional)" className="sm:col-span-2" hint="Dietary needs, service style, timings…">
                          {(p) => <textarea {...p} name="notes" rows={3} value={data.notes} onChange={(e) => set('notes', e.target.value)} />}
                        </Field>
                      </div>
                      <p className="mt-6 text-xs leading-relaxed text-muted">
                        We use your details only to prepare your quote and contact you about this event. A quote is
                        not a confirmed booking.
                      </p>
                    </Step>
                  )}

                  <div className="mt-9 flex items-center justify-between gap-4 border-t border-line pt-6">
                    {step > 0 ? (
                      <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-ghost">
                        <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" /> Back
                      </button>
                    ) : (
                      <span className="text-xs text-muted">Step 1 of {STEPS.length}</span>
                    )}
                    <button type="submit" className="btn btn-primary">
                      {step < STEPS.length - 1 ? 'Next' : 'Choose My Dishes'} <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </form>
                </div>
              </div>
            </div>

            {/* Live invitation — writes itself as the visitor answers */}
            <aside aria-label="Your event so far" className="min-w-0 lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <Invitation data={data} />
              </div>
            </aside>
            </div>
          </div>
        </div>
      </div>
    </SectionReveal>
  )
}

/* ---------- pieces ---------- */

function Step({
  title,
  hint,
  error,
  headingRef,
  children,
}: {
  title: string
  hint: string
  error?: string
  headingRef: RefObject<HTMLHeadingElement | null>
  children: ReactNode
}) {
  return (
    <fieldset>
      <legend className="contents">
        <h3 ref={headingRef} tabIndex={-1} className="display text-[2rem] outline-none md:text-[2.4rem]">
          {title}
        </h3>
      </legend>
      <p className="mt-2 text-sm text-muted">{hint}</p>
      <div className="mt-7">{children}</div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-[#9a4a2c]">
          {error}
        </p>
      )}
    </fieldset>
  )
}

function Choice({
  type,
  name,
  checked,
  onChange,
  title,
  sub,
}: {
  type: 'radio' | 'checkbox'
  name: string
  checked: boolean
  onChange: () => void
  title: string
  sub?: string
}) {
  return (
    <label
      className={`relative flex cursor-pointer flex-col justify-center rounded-2xl border px-4 py-4 transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-deep ${
        checked ? 'border-ink bg-ink text-ivory' : 'border-line bg-white/70 text-ink hover:border-ink/40'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="font-serif text-xl leading-tight">{title}</span>
      {sub && <span className={`mt-1 text-xs ${checked ? 'text-ivory/70' : 'text-muted'}`}>{sub}</span>}
      {checked && (
        <Check size={14} strokeWidth={2} className="absolute right-3 top-3 text-gold" aria-hidden="true" />
      )}
    </label>
  )
}

function Field({
  label,
  error,
  hint,
  className = '',
  children,
}: {
  label: string
  error?: string
  hint?: string
  className?: string
  children: (p: { id: string; className: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode
}) {
  const id = `qw-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined,
        className: `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/40 ${
          error ? 'border-[#b0562f]' : 'border-line focus:border-ink'
        }`,
      })}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-xs text-[#9a4a2c]">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * A printed-invitation style card that fills in as the visitor answers each step.
 * Purely a preview of their own answers — no pricing or availability is implied.
 */
function Invitation({ data }: { data: Data }) {
  const line = (value: string, placeholder: string) =>
    value ? (
      <span key={value} className="invite-fill text-ink">
        {value}
      </span>
    ) : (
      <span className="italic text-muted/60">{placeholder}</span>
    )

  const occasion = data.eventType && data.eventType !== 'Other' ? data.eventType : 'Your Celebration'
  const where = [data.location, data.state].filter(Boolean).join(', ')

  return (
    <div className="relative rounded-[1.5rem] bg-[#fbf6ec] p-2 text-center text-charcoal shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)]">
      <div className="rounded-[1.1rem] border border-gold/50 p-1.5">
        <div className="rounded-[0.8rem] border border-gold/25 px-6 py-9">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.34em] text-gold-deep">Your event, so far</p>

          <p className="mt-5 font-serif text-[2.1rem] italic leading-tight text-ink">
            <span key={occasion} className="invite-fill inline-block">
              {occasion}
            </span>
          </p>

          <svg viewBox="0 0 120 12" className="mx-auto mt-4 h-3 w-28 text-gold" aria-hidden="true">
            <path d="M2 6h44M74 6h44" stroke="currentColor" strokeWidth="0.8" />
            <path d="M60 1l5 5-5 5-5-5z" fill="none" stroke="currentColor" strokeWidth="0.8" />
          </svg>

          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt className="sr-only">Date</dt>
              <dd className="font-serif text-xl">{line(data.date ? formatDate(data.date) : '', 'date to be chosen')}</dd>
            </div>
            <div>
              <dt className="text-[0.6rem] uppercase tracking-[0.26em] text-muted">Guests</dt>
              <dd className="mt-1">{line(data.guests, 'how many are coming?')}</dd>
            </div>
            <div>
              <dt className="text-[0.6rem] uppercase tracking-[0.26em] text-muted">Cuisine</dt>
              <dd className="mt-1">{line(data.cuisines.join(' · '), 'flavours to pick')}</dd>
            </div>
            <div>
              <dt className="text-[0.6rem] uppercase tracking-[0.26em] text-muted">On the menu</dt>
              <dd className="mt-1">{line(data.menu.join(' · '), 'courses to choose')}</dd>
            </div>
            <div>
              <dt className="text-[0.6rem] uppercase tracking-[0.26em] text-muted">Hosted by</dt>
              <dd className="mt-1">{line([data.name, where].filter(Boolean).join(' — '), 'you')}</dd>
            </div>
          </dl>

          <div className="mx-auto mt-8 grid h-14 w-14 place-items-center rounded-full bg-gold-deep font-serif text-sm text-ivory shadow-[inset_0_0_0_3px_rgb(255_255_255/0.15)]" aria-hidden="true">
            FF
          </div>
          <p className="mt-3 text-[0.6rem] uppercase tracking-[0.3em] text-muted">Catered by {business.name}</p>
        </div>
      </div>
    </div>
  )
}
