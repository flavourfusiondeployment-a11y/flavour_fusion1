import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  RotateCcw,
  ThumbsDown,
} from 'lucide-react'
import {
  business,
  cuisines,
  eventTypes,
  guestRanges,
  menuCategories,
  whatsappHref,
} from '../data/business'
import { onSelectEventType } from '../lib/events'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { SectionReveal } from './SectionReveal'

/**
 * Where quote requests are sent: any endpoint that accepts a JSON POST and answers 2xx
 * (e.g. a Formspree form URL or your own API route). Set VITE_INQUIRY_ENDPOINT in `.env`.
 * Without it, the wizard still builds the full request and hands it to the team by WhatsApp,
 * email or phone — it never claims a request was sent when it wasn't.
 */
const ENDPOINT = import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined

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
  company: string // honeypot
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
  company: '',
}

const STEPS = ['Date', 'Guests', 'Cuisine', 'Menu', 'Details'] as const

type View = 'steps' | 'sending' | 'result' | 'talk' | 'declined'
type Delivery = 'sent' | 'manual' | 'failed'
type Booking = 'idle' | 'sending' | 'sent' | 'failed'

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

function summaryLines(d: Data) {
  return [
    ['Event', d.eventType || 'Not specified'],
    ['Event date', formatDate(d.date)],
    ['Guests', d.guests],
    ['Cuisine', d.cuisines.join(', ')],
    ['Selected menu', d.menu.join(', ')],
    ['Location', [d.location, d.state].filter(Boolean).join(', ')],
    ['Contact', `${d.name} · ${d.phone} · ${d.email}`],
  ] as const
}

function requestMessage(d: Data, intro: string) {
  const lines = summaryLines(d).map(([k, v]) => `${k}: ${v || '—'}`)
  return [intro, '', ...lines, d.notes ? `Notes: ${d.notes}` : ''].filter((l) => l !== undefined).join('\n').trim()
}

async function post(payload: Record<string, unknown>) {
  if (!ENDPOINT) throw new Error('No endpoint configured')
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...payload, source: 'fusion-flavour-website' }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}

function payloadOf(d: Data) {
  const { company: _honeypot, ...rest } = d
  void _honeypot
  return { ...rest, cuisines: rest.cuisines.join(', '), menu: rest.menu.join(', ') }
}

export function QuoteWizard() {
  const [data, setData] = useState<Data>(EMPTY)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({})
  const [view, setView] = useState<View>('steps')
  const [delivery, setDelivery] = useState<Delivery>('manual')
  const [booking, setBooking] = useState<Booking>('idle')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const inFlight = useRef(false)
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
  }, [step, view])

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
  }, [step, view])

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

  async function submit() {
    const e = stepError(4, data)
    setErrors(e)
    if (Object.keys(e).length || inFlight.current) return
    if (data.company) return // bot
    if (!ENDPOINT) {
      setDelivery('manual')
      setView('result')
      return
    }
    inFlight.current = true
    setView('sending')
    try {
      await post({ type: 'quote-request', ...payloadOf(data) })
      setDelivery('sent')
    } catch {
      setDelivery('failed')
    } finally {
      inFlight.current = false
      setView('result')
    }
  }

  async function requestBooking() {
    if (!ENDPOINT || booking === 'sending' || booking === 'sent') return
    setBooking('sending')
    try {
      await post({ type: 'booking-request', ...payloadOf(data) })
      setBooking('sent')
    } catch {
      setBooking('failed')
    }
  }

  function decline() {
    if (ENDPOINT) post({ type: 'quote-declined', name: data.name, email: data.email, date: data.date }).catch(() => {})
    setView('declined')
  }

  function restart() {
    setData((d) => ({ ...EMPTY, name: d.name, phone: d.phone, email: d.email }))
    setErrors({})
    setStep(0)
    setBooking('idle')
    setView('steps')
  }

  const quoteMessage = requestMessage(data, `Hello ${business.name}, I'd like a catering quote.`)
  const bookingMessage = requestMessage(data, `Hello ${business.name}, I'd like to confirm a catering booking.`)
  const mailto = (subject: string, body: string) =>
    `mailto:${business.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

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
                Tell us about your event and your food preferences — we’ll prepare a personalised catering
                quotation. No phone calls needed to get started.
              </p>
            </div>

            {/* Stepper — the numbers are the section's headline act */}
            <ol aria-label="Quote steps" className="relative mt-12 grid grid-cols-5 border-t border-ivory/15 md:mt-16">
              <span
                aria-hidden="true"
                className="absolute -top-px left-0 h-[2px] bg-gold transition-[width] duration-700 ease-(--ease-soft)"
                style={{ width: `${view === 'steps' ? (step / (STEPS.length - 1)) * 100 : 100}%` }}
              />
              {STEPS.map((label, i) => {
                const done = view !== 'steps' || i < step
                const current = view === 'steps' && i === step
                const value = stepValue(i, data)
                const editable = done && view !== 'sending'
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
                        onClick={() => {
                          setView('steps')
                          setStep(i)
                        }}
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
                {view === 'steps' && (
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
                      <Step headingRef={headingRef} title="How many guests?" hint="Choose the range that fits your event." error={errors.guests}>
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
                        hint="Select food categories to include — exact pricing appears in your personalised quote."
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
                          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                            <input type="text" name="company" tabIndex={-1} autoComplete="off" value={data.company} onChange={(e) => set('company', e.target.value)} />
                          </div>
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
                        {step < STEPS.length - 1 ? 'Next' : 'Get My Quote'} <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                )}

                {view === 'sending' && (
                  <div role="status" className="flex min-h-[22rem] flex-col items-center justify-center gap-5 text-center">
                    <Loader2 size={34} strokeWidth={1.2} className="animate-spin text-gold-deep" aria-hidden="true" />
                    <p className="font-serif text-2xl text-ink">Preparing your personalised catering request…</p>
                  </div>
                )}

                {view === 'result' && (
                  <div>
                    <p className="eyebrow">{delivery === 'sent' ? 'Request received' : 'Catering Quote Summary'}</p>
                    <h3 ref={headingRef} tabIndex={-1} className="display mt-3 text-[2rem] outline-none md:text-[2.6rem]">
                      {delivery === 'sent' ? 'Your quotation request is in.' : 'Your request is ready to send.'}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                      {delivery === 'sent' &&
                        'Our catering team will prepare your personalised pricing based on these requirements and contact you to confirm the details.'}
                      {delivery === 'manual' &&
                        'Send it to our catering team in one tap and we’ll prepare your personalised pricing based on these requirements.'}
                      {delivery === 'failed' &&
                        'We couldn’t send your request automatically. Please send it to our team below — nothing you entered has been lost.'}
                    </p>

                    <dl className="mt-7 divide-y divide-line rounded-2xl border border-line bg-white/70 text-sm">
                      {summaryLines(data).map(([k, v]) => (
                        <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 px-5 py-3">
                          <dt className="text-muted">{k}</dt>
                          <dd className="break-words text-ink">{v || '—'}</dd>
                        </div>
                      ))}
                      <div className="grid grid-cols-[8.5rem_1fr] gap-3 bg-cream/60 px-5 py-4">
                        <dt className="font-medium text-ink">Estimated total</dt>
                        <dd className="text-ink">Prepared by our catering team for your event</dd>
                      </div>
                    </dl>

                    {delivery !== 'sent' && (
                      <div className="mt-6 flex flex-wrap gap-3">
                        <a href={whatsappHref(quoteMessage)} target="_blank" rel="noreferrer" className="btn btn-primary">
                          <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" /> Send on WhatsApp
                        </a>
                        <a href={mailto('Catering quote request', quoteMessage)} className="btn btn-ghost">
                          <Mail size={16} strokeWidth={1.5} aria-hidden="true" /> Send by Email
                        </a>
                      </div>
                    )}

                    <div className="mt-8 grid gap-3 md:grid-cols-3">
                      <Option
                        icon={<CalendarCheck size={20} strokeWidth={1.3} />}
                        title="Confirm Booking"
                        copy="Ready to go ahead? Ask us to hold your date — we’ll confirm availability and the next steps."
                      >
                        {ENDPOINT && delivery === 'sent' ? (
                          <button
                            type="button"
                            onClick={requestBooking}
                            disabled={booking === 'sending' || booking === 'sent'}
                            className="btn btn-primary w-full disabled:opacity-70"
                          >
                            {booking === 'sending' && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
                            {booking === 'sent' ? 'Booking requested' : 'Confirm Booking'}
                          </button>
                        ) : (
                          <a href={whatsappHref(bookingMessage)} target="_blank" rel="noreferrer" className="btn btn-primary w-full">
                            Confirm Booking
                          </a>
                        )}
                        {booking === 'sent' && (
                          <p role="status" className="mt-2 text-xs text-olive">
                            Thank you — we’ll be in touch to confirm availability.
                          </p>
                        )}
                        {booking === 'failed' && (
                          <p role="alert" className="mt-2 text-xs text-[#9a4a2c]">
                            Couldn’t send — please use WhatsApp or call {business.phoneDisplay}.
                          </p>
                        )}
                      </Option>
                      <Option
                        icon={<Phone size={20} strokeWidth={1.3} />}
                        title="Talk to Customer Service"
                        copy="Have questions or want to customise your quotation?"
                      >
                        <button type="button" onClick={() => setView('talk')} className="btn btn-ghost w-full">
                          Talk to Our Team
                        </button>
                      </Option>
                      <Option icon={<ThumbsDown size={20} strokeWidth={1.3} />} title="Decline Quote" copy="Not the right fit? Let us know.">
                        <button type="button" onClick={decline} className="btn btn-ghost w-full">
                          Decline Quote
                        </button>
                      </Option>
                    </div>
                  </div>
                )}

                {view === 'talk' && (
                  <div>
                    <p className="eyebrow">Customer Service</p>
                    <h3 ref={headingRef} tabIndex={-1} className="display mt-3 text-[2rem] outline-none md:text-[2.6rem]">
                      Let’s talk it through.
                    </h3>
                    <p className="mt-3 text-sm text-muted">Choose how you’d like to reach our catering team.</p>
                    <ul className="mt-7 grid gap-3 md:grid-cols-3">
                      <ContactCard icon={<Phone size={20} strokeWidth={1.3} />} title="Call Us" detail={business.phoneDisplay} href={business.phoneHref} cta="Call Now" />
                      <ContactCard
                        icon={<MessageCircle size={20} strokeWidth={1.3} />}
                        title="WhatsApp"
                        detail="Chat with our team"
                        href={whatsappHref(quoteMessage)}
                        cta="Open WhatsApp"
                        external
                      />
                      <ContactCard icon={<Mail size={20} strokeWidth={1.3} />} title="Email Us" detail={business.email} href={mailto('Catering quote — question', quoteMessage)} cta="Send Email" />
                    </ul>
                    <button type="button" onClick={() => setView('result')} className="btn btn-ghost mt-8">
                      <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" /> Back to quote
                    </button>
                  </div>
                )}

                {view === 'declined' && (
                  <div className="flex min-h-[22rem] flex-col items-start justify-center">
                    <p className="eyebrow">Thank you</p>
                    <h3 ref={headingRef} tabIndex={-1} className="display mt-3 text-[2rem] outline-none md:text-[2.6rem]">
                      Thank you for considering us.
                    </h3>
                    <p className="mt-3 max-w-lg leading-relaxed text-muted">
                      We’re sorry we couldn’t serve you this time. If your requirements change, we’d love another
                      chance.
                    </p>
                    <button type="button" onClick={restart} className="btn btn-primary mt-8">
                      <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" /> Build a New Quote
                    </button>
                  </div>
                )}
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

function Option({ icon, title, copy, children }: { icon: ReactNode; title: string; copy: string; children: ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-white/70 p-5">
      <span className="text-gold-deep" aria-hidden="true">
        {icon}
      </span>
      <h4 className="mt-3 font-serif text-xl text-ink">{title}</h4>
      <p className="mb-5 mt-1 flex-1 text-xs leading-relaxed text-muted">{copy}</p>
      {children}
    </div>
  )
}

function ContactCard({
  icon,
  title,
  detail,
  href,
  cta,
  external,
}: {
  icon: ReactNode
  title: string
  detail: string
  href: string
  cta: string
  external?: boolean
}) {
  return (
    <li className="flex flex-col rounded-2xl border border-line bg-white/70 p-5">
      <span className="text-gold-deep" aria-hidden="true">
        {icon}
      </span>
      <h4 className="mt-3 font-serif text-xl text-ink">{title}</h4>
      <p className="mb-5 mt-1 flex-1 break-all text-xs text-muted">{detail}</p>
      <a href={href} className="btn btn-primary w-full" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {cta}
      </a>
    </li>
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
