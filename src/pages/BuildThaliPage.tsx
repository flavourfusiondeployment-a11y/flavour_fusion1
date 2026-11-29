import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronUp, Plus, Search, Utensils, X } from 'lucide-react'
import { Field } from '../components/Field'
import { PageShell } from '../components/PageShell'
import { business, eventTypes, serviceStyles, whatsappHref } from '../data/business'
import { cateringCategories, cateringMenu, type CateringItem } from '../data/cateringMenu'
import { pricing } from '../data/pricing'
import { thalis } from '../data/thalis'
import { clearDraft, loadDraft, unservedCuisines, type QuoteDraft } from '../lib/draft'
import {
  CUSTOM_BASE,
  baseName,
  dishName,
  earliestEventDate,
  formatMoney,
  pieceCount,
  priceLine,
  priceOrder,
  thaliDefaultItems,
  validateOrder,
  type OrderErrors,
  type OrderLine,
} from '../lib/order'

const STEPS = ['Choose dishes', 'Event details', 'Review & send'] as const
const ALL = 'all'
const MAX_PIECES = 10000

const menuBySlug = new Map<string, CateringItem>(cateringMenu.map((i) => [i.slug, i]))

const emptyForm = {
  guests: String(business.cateringMinimumGuests),
  eventType: '',
  serviceStyle: '',
  eventDate: '',
  location: '',
  notes: '',
  name: '',
  email: '',
  phone: '',
  // Spam trap, hidden from people. The name is deliberately meaningless so browser autofill
  // never fills it (a filled trap makes the server discard the request).
  hp_field: '',
}

type Status = 'idle' | 'sending' | 'done' | 'error'

/** Pre-fills the event form from the home-page quote wizard. Service style is asked here. */
function formFromDraft(d: QuoteDraft): typeof emptyForm {
  return {
    ...emptyForm,
    guests: d.guests >= business.cateringMinimumGuests ? String(d.guests) : emptyForm.guests,
    eventType: (eventTypes as readonly string[]).includes(d.eventType) ? d.eventType : '',
    eventDate: d.eventDate,
    location: [d.venue, d.state].filter(Boolean).join(', '),
    notes: d.notes,
    name: d.name,
    email: d.email,
    phone: d.phone,
  }
}

export default function BuildThaliPage() {
  const [params] = useSearchParams()
  const topRef = useRef<HTMLDivElement>(null)

  // Coming from the home-page quote wizard (?from=quote): event details and a suggested thali.
  const [draft, setDraft] = useState<QuoteDraft | null>(() => (params.get('from') === 'quote' ? loadDraft() : null))

  // A thali (and the dishes already picked in its dialog) can arrive through the URL.
  const [initial] = useState(() => {
    if (draft) return { base: draft.base, items: draft.items }
    const thali = params.get('thali') ?? ''
    const base = thalis.some((t) => t.id === thali) ? thali : CUSTOM_BASE
    const fromUrl = (params.get('items') ?? '').split(',').filter((s) => menuBySlug.has(s))
    const items = fromUrl.length > 0 ? [...new Set(fromUrl)] : base === CUSTOM_BASE ? [] : thaliDefaultItems(base)
    return { base, items }
  })

  const [step, setStep] = useState(1)
  const [sheetOpen, setSheetOpen] = useState(false) // phone: slide-up list of the selected dishes
  const [base, setBase] = useState(initial.base)
  const [items, setItems] = useState<string[]>(initial.items)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [category, setCategory] = useState(ALL)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(() => (draft ? formFromDraft(draft) : emptyForm))
  const [errors, setErrors] = useState<OrderErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<{ orderId: string; totalCents: number; depositCents: number } | null>(null)

  const go = (next: number) => {
    setStep(next)
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const setField = (key: keyof typeof emptyForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const chooseBase = (id: string) => {
    setBase(id)
    setItems(id === CUSTOM_BASE ? [] : thaliDefaultItems(id))
    setQuantities({})
  }

  const toggle = (slug: string) =>
    setItems((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))

  /** Sets pieces for a per-piece dish; an empty box goes back to the default of one per guest. */
  const setPieces = (slug: string, raw: string) =>
    setQuantities((prev) => {
      const next = { ...prev }
      const n = parseInt(raw, 10)
      if (Number.isNaN(n)) delete next[slug]
      else next[slug] = Math.min(Math.max(n, 1), MAX_PIECES)
      return next
    })

  const guests = Number(form.guests)
  const guestsValid = Number.isInteger(guests) && guests >= business.cateringMinimumGuests
  const pricedGuests = guestsValid ? guests : business.cateringMinimumGuests

  // What every dish would cost for this group, shown on the cards and in the selected list.
  const priceBySlug = useMemo(
    () => new Map<string, OrderLine>(cateringMenu.map((i) => [i.slug, priceLine(i, pricedGuests, quantities)])),
    [pricedGuests, quantities],
  )
  const quote = priceOrder(items, quantities, pricedGuests)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cateringMenu.filter((i) => (category === ALL || i.category === category) && (!q || i.name.toLowerCase().includes(q)))
  }, [category, query])

  const orderQuantities = Object.fromEntries(Object.entries(quantities).filter(([s]) => items.includes(s)))
  const payload = { base, items, quantities: orderQuantities, ...form, guests }

  const startOver = () => {
    clearDraft()
    setDraft(null)
    setBase(CUSTOM_BASE)
    setItems([])
    setQuantities({})
    setForm(emptyForm)
    setErrors({})
  }

  const continueToEvent = () => {
    if (items.length === 0) return
    if (!guestsValid) {
      setErrors({ guests: `Catering starts at ${business.cateringMinimumGuests} guests.` })
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setSheetOpen(false)
    go(2)
  }

  const continueToReview = () => {
    const v = validateOrder(payload)
    if (v.ok) {
      setErrors({})
      go(3)
    } else {
      setErrors(v.errors)
    }
  }

  const submit = async () => {
    setStatus('sending')
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => null)
      if (res.ok && data?.ok) {
        clearDraft()
        setResult(data)
        setStatus('done')
        topRef.current?.scrollIntoView({ block: 'start' })
        return
      }
      if (res.status === 422 && data?.errors) {
        setErrors(data.errors)
        setStatus('idle')
        go(data.errors.items || data.errors.quantities ? 1 : 2)
        return
      }
      setStatus('error')
    } catch {
      setStatus('error')
    }
  }

  const whatsappMessage = [
    `Hello! I'd like to request a catering order (${baseName(base)}) for my ${form.eventType || 'event'}.`,
    `Dishes: ${items.map(dishName).join(', ')}`,
    `Guests: ${form.guests}${form.eventDate ? ` · Date: ${form.eventDate}` : ''} · Estimated total: ${formatMoney(quote.totalCents)}`,
  ].join('\n')

  const selectedList = (compact: boolean) => (
    <SelectedList
      items={items}
      priceBySlug={priceBySlug}
      quantities={quantities}
      guests={pricedGuests}
      compact={compact}
      onRemove={toggle}
      onPieces={setPieces}
    />
  )

  return (
    <PageShell>
      <div className="bg-ink pb-14 pt-32 text-center text-ivory md:pb-16 md:pt-40">
        <p className="eyebrow text-gold">Catering</p>
        <h1 className="display mx-auto mt-4 max-w-3xl px-5 text-[2.6rem] text-ivory sm:text-5xl lg:text-[4rem]">
          Build Your <em className="text-gold-deep">Thali.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xl px-5 text-base text-ivory/70 md:text-lg">
          Start from one of our thalis or from scratch, choose every dish, see the price for your group, then request a
          quote for your event.
        </p>
      </div>

      <section className="px-5 py-12 pb-32 md:px-10 md:py-16 lg:pb-16">
        <div ref={topRef} className="mx-auto max-w-7xl scroll-mt-24">
          {status === 'done' && result ? (
            <Done result={result} email={form.email} />
          ) : (
            <>
              <Stepper step={step} onGo={(n) => n < step && go(n)} />

              {draft && step === 1 && <DraftBanner draft={draft} count={items.length} onClear={startOver} />}

              {step === 1 && (
                <div className="mt-10">
                  <div className="grid gap-8 md:grid-cols-[15rem_1fr] md:items-start md:gap-10">
                    <Field
                      label="Number of guests"
                      error={errors.guests}
                      hint={draft ? `You chose ${draft.guestRange} in your quote. Enter your exact count.` : 'Prices depend on your group size.'}
                    >
                      {(p) => (
                        <input
                          {...p}
                          type="number"
                          inputMode="numeric"
                          min={business.cateringMinimumGuests}
                          value={form.guests}
                          onChange={(e) => setField('guests', e.target.value)}
                        />
                      )}
                    </Field>

                    <div>
                      <p className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink">Start from</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[{ id: CUSTOM_BASE, name: 'Build from scratch' }, ...thalis].map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            aria-pressed={base === t.id}
                            onClick={() => chooseBase(t.id)}
                            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                              base === t.id
                                ? 'border-ink bg-ink text-ivory'
                                : 'border-line bg-white/60 text-charcoal hover:border-ink/40'
                            }`}
                          >
                            {t.name}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-muted">Choosing a thali replaces your current dishes. You can add or remove any dish after.</p>
                    </div>
                  </div>

                  <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
                    <div className="min-w-0 lg:col-span-8">
                      <div className="relative">
                        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                        <input
                          type="search"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder={`Search all ${cateringMenu.length} dishes`}
                          aria-label="Search dishes"
                          className="w-full rounded-full border border-line bg-white py-3 pl-11 pr-4 text-base text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none focus:ring-2 focus:ring-gold/40"
                        />
                      </div>

                      <div role="group" aria-label="Filter dishes by category" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
                        {[{ slug: ALL, name: 'All' }, ...cateringCategories].map((c) => (
                          <button
                            key={c.slug}
                            type="button"
                            aria-pressed={category === c.slug}
                            onClick={() => setCategory(c.slug)}
                            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors ${
                              category === c.slug
                                ? 'border-gold-deep bg-gold-deep text-ivory'
                                : 'border-line bg-white/60 text-charcoal hover:border-ink/40'
                            }`}
                          >
                            {c.name}
                          </button>
                        ))}
                      </div>

                      {visible.length === 0 ? (
                        <p className="mt-10 rounded-2xl border border-dashed border-line p-8 text-center text-muted">
                          No dishes match your search.
                        </p>
                      ) : (
                        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                          {visible.map((item) => {
                            const on = items.includes(item.slug)
                            const line = priceBySlug.get(item.slug)!
                            return (
                              <li key={item.slug}>
                                <button
                                  type="button"
                                  aria-pressed={on}
                                  onClick={() => toggle(item.slug)}
                                  className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                    on ? 'border-ink bg-white ring-1 ring-ink' : 'border-line bg-white/70 hover:border-ink/40'
                                  }`}
                                >
                                  <span className="relative block aspect-[4/3] overflow-hidden bg-sand">
                                    {item.image ? (
                                      <img
                                        src={item.image}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                      />
                                    ) : (
                                      <span className="grid h-full w-full place-items-center text-gold-deep/50" aria-hidden="true">
                                        <Utensils size={28} strokeWidth={1.1} />
                                      </span>
                                    )}
                                    <span
                                      className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full shadow-sm transition-colors ${
                                        on ? 'bg-ink text-ivory' : 'bg-ivory/95 text-ink'
                                      }`}
                                    >
                                      {on ? <Check size={16} strokeWidth={2.2} /> : <Plus size={16} strokeWidth={2} />}
                                    </span>
                                  </span>
                                  <span className="flex flex-1 flex-col p-3.5 sm:p-4">
                                    <span className="font-serif text-lg leading-tight text-ink">{item.name}</span>
                                    <span className="mt-2 text-sm font-medium text-gold-deep">{formatMoney(line.cents)}</span>
                                    <span className="mt-0.5 text-[0.7rem] leading-snug text-muted">{line.detail}</span>
                                  </span>
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </div>

                    <aside className="hidden min-w-0 lg:col-span-4 lg:block">
                      <div className="rounded-[1.5rem] border border-line bg-white/80 p-6 lg:sticky lg:top-28">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-gold-deep">Your order</p>
                          {items.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setItems([])}
                              className="text-xs text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
                            >
                              Clear all
                            </button>
                          )}
                        </div>
                        <h2 className="mt-1 font-serif text-2xl text-ink">{baseName(base)}</h2>

                        {items.length === 0 ? (
                          <p className="mt-5 text-sm text-muted">Nothing added yet. Tap any dish to add it.</p>
                        ) : (
                          <div className="scroll-thin mt-5 max-h-[24rem] overflow-y-auto pr-1">{selectedList(false)}</div>
                        )}

                        <div className="mt-5 border-t border-line pt-5">
                          <div className="flex items-baseline justify-between">
                            <span className="text-sm text-muted">{items.length} dishes</span>
                            <span className="font-serif text-3xl text-ink">{items.length > 0 ? formatMoney(quote.totalCents) : '—'}</span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-muted">
                            Estimated total for {pricedGuests} guests. For group sizes between trays we combine trays to fit.
                          </p>
                        </div>

                        <button type="button" onClick={continueToEvent} disabled={items.length === 0} className="btn btn-primary mt-6 w-full disabled:pointer-events-none disabled:opacity-40">
                          Continue <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    </aside>
                  </div>

                  <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
                    {sheetOpen && (
                      <div
                        role="region"
                        aria-label="Your selected dishes"
                        className="scroll-thin max-h-[55dvh] overflow-y-auto rounded-t-[1.5rem] border-t border-line bg-ivory px-5 pb-2 pt-5 shadow-[0_-20px_40px_-24px_rgb(0_0_0/0.35)]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h2 className="font-serif text-xl text-ink">{baseName(base)}</h2>
                          {items.length > 0 && (
                            <button type="button" onClick={() => setItems([])} className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline">
                              Clear all
                            </button>
                          )}
                        </div>
                        {items.length === 0 ? (
                          <p className="py-6 text-sm text-muted">Nothing added yet. Tap any dish to add it.</p>
                        ) : (
                          <div className="mt-3">{selectedList(true)}</div>
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-4 border-t border-line bg-ivory/95 px-5 py-3 backdrop-blur">
                      <button
                        type="button"
                        onClick={() => setSheetOpen((o) => !o)}
                        aria-expanded={sheetOpen}
                        className="flex min-h-11 items-center gap-2 text-left text-sm"
                      >
                        <span>
                          <span className="block font-medium text-ink">{items.length} dishes</span>
                          <span className="block text-xs text-muted">
                            {items.length > 0 ? `${formatMoney(quote.totalCents)} for ${pricedGuests} guests` : 'Tap a dish to add'}
                          </span>
                        </span>
                        <ChevronUp size={16} strokeWidth={1.8} aria-hidden="true" className={`text-muted transition-transform ${sheetOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <button type="button" onClick={continueToEvent} disabled={items.length === 0} className="btn btn-primary min-h-11 disabled:pointer-events-none disabled:opacity-40">
                        Continue <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="mx-auto mt-10 max-w-3xl rounded-[1.5rem] border border-line bg-white/80 p-6 sm:p-8 md:p-10">
                  <h2 className="font-serif text-3xl text-ink">Tell us about your event</h2>
                  <div className="relative mt-8 grid gap-6 sm:grid-cols-2">
                    <Field label="Number of guests" error={errors.guests} hint="Your price updates with your group size.">
                      {(p) => <input {...p} type="number" inputMode="numeric" min={business.cateringMinimumGuests} value={form.guests} onChange={(e) => setField('guests', e.target.value)} />}
                    </Field>
                    <Field label="Event date" error={errors.eventDate}>
                      {(p) => <input {...p} type="date" min={earliestEventDate()} value={form.eventDate} onChange={(e) => setField('eventDate', e.target.value)} />}
                    </Field>
                    <Field label="Type of event" error={errors.eventType}>
                      {(p) => (
                        <select {...p} value={form.eventType} onChange={(e) => setField('eventType', e.target.value)}>
                          <option value="">Select…</option>
                          {eventTypes.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      )}
                    </Field>
                    <Field label="Service style" error={errors.serviceStyle}>
                      {(p) => (
                        <select {...p} value={form.serviceStyle} onChange={(e) => setField('serviceStyle', e.target.value)}>
                          <option value="">Select…</option>
                          {serviceStyles.map((s) => (
                            <option key={s.name}>{s.name}</option>
                          ))}
                        </select>
                      )}
                    </Field>
                    <Field label="Event address or town" error={errors.location} className="sm:col-span-2">
                      {(p) => <input {...p} autoComplete="street-address" value={form.location} onChange={(e) => setField('location', e.target.value)} />}
                    </Field>
                    <Field label="Your name" error={errors.name}>
                      {(p) => <input {...p} autoComplete="name" value={form.name} onChange={(e) => setField('name', e.target.value)} />}
                    </Field>
                    <Field label="Phone" error={errors.phone}>
                      {(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" placeholder="(516) 555-0123" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />}
                    </Field>
                    <Field label="Email" error={errors.email} hint="We email your quote and payment link here." className="sm:col-span-2">
                      {(p) => <input {...p} type="email" inputMode="email" autoComplete="email" placeholder="you@email.com" value={form.email} onChange={(e) => setField('email', e.target.value)} />}
                    </Field>
                    <Field label="Notes (optional)" error={errors.notes} hint="Allergies, dietary needs, timings…" className="sm:col-span-2">
                      {(p) => <textarea {...p} rows={3} value={form.notes} onChange={(e) => setField('notes', e.target.value)} />}
                    </Field>
                    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <input type="text" name="hp_field" tabIndex={-1} autoComplete="off" value={form.hp_field} onChange={(e) => setField('hp_field', e.target.value)} />
                    </div>
                  </div>
                  <Nav onBack={() => go(1)} onNext={continueToReview} nextLabel="Review request" />
                </div>
              )}

              {step === 3 && (
                <div className="mt-10 grid gap-8 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-7">
                    <Card title="Your dishes" action={<button type="button" onClick={() => go(1)} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">Edit dishes</button>}>
                      <ul className="divide-y divide-line text-sm">
                        {quote.lines.map((l) => (
                          <li key={l.slug} className="flex items-start justify-between gap-4 py-2.5">
                            <span>
                              <span className="block text-charcoal">{dishName(l.slug)}</span>
                              <span className="block text-xs text-muted">{l.detail}</span>
                            </span>
                            <span className="shrink-0 font-medium text-ink">{formatMoney(l.cents)}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                    <Card title="Event" action={<button type="button" onClick={() => go(2)} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">Edit details</button>}>
                      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                        <Detail label="Event">{form.eventType} on {form.eventDate}</Detail>
                        <Detail label="Guests">{form.guests}</Detail>
                        <Detail label="Service">{form.serviceStyle}</Detail>
                        <Detail label="Location">{form.location}</Detail>
                        <Detail label="Contact">{form.name}</Detail>
                        <Detail label="Email / phone">{form.email} · {form.phone}</Detail>
                        {form.notes && <Detail label="Notes">{form.notes}</Detail>}
                      </dl>
                    </Card>
                  </div>

                  <aside className="lg:col-span-5">
                    <div className="rounded-[1.5rem] bg-ink p-7 text-ivory lg:sticky lg:top-28">
                      <p className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-gold">Estimated total</p>
                      <dl className="mt-5 space-y-3 text-sm">
                        <Line label={`${quote.lines.length} dishes for ${guests} guests`} value={formatMoney(quote.totalCents)} strong />
                        <Line label={`Deposit after approval (${pricing.depositPercent}%)`} value={formatMoney(quote.depositCents)} />
                        <Line label="Balance, due closer to the event" value={formatMoney(quote.balanceCents)} />
                      </dl>

                      <ol className="mt-6 space-y-2 border-t border-ivory/15 pt-5 text-xs leading-relaxed text-ivory/70">
                        <li><span className="text-gold">1.</span> You send this request. Nothing is charged yet.</li>
                        <li><span className="text-gold">2.</span> We confirm we can serve your date and approve the quote.</li>
                        <li><span className="text-gold">3.</span> You get an email with a secure link to pay the deposit.</li>
                      </ol>

                      {status === 'error' && (
                        <div role="alert" className="mt-5 rounded-lg bg-[#b0562f]/20 p-3 text-xs leading-relaxed text-ivory">
                          We could not send your request. Please try again, or{' '}
                          <a href={whatsappHref(whatsappMessage)} target="_blank" rel="noreferrer" className="underline">send it to us on WhatsApp</a>{' '}
                          or call {business.phoneDisplay}.
                        </div>
                      )}

                      <button type="button" onClick={submit} disabled={status === 'sending'} className="btn btn-light mt-6 w-full disabled:opacity-60">
                        {status === 'sending' ? 'Sending…' : 'Send request'} <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => go(2)} className="mt-3 flex w-full items-center justify-center gap-2 text-sm text-ivory/70 hover:text-ivory">
                        <ArrowLeft size={14} aria-hidden="true" /> Back
                      </button>
                    </div>
                  </aside>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PageShell>
  )
}

/** The dishes picked so far with what each costs, and a pieces box for per-piece dishes. */
function SelectedList({
  items,
  priceBySlug,
  quantities,
  guests,
  compact,
  onRemove,
  onPieces,
}: {
  items: string[]
  priceBySlug: Map<string, OrderLine>
  quantities: Record<string, number>
  guests: number
  compact: boolean
  onRemove: (slug: string) => void
  onPieces: (slug: string, raw: string) => void
}) {
  return (
    <ul className="space-y-1">
      {items.map((slug) => {
        const line = priceBySlug.get(slug)
        const piece = menuBySlug.get(slug)?.pricing.kind === 'piece'
        return (
          <li key={slug} className="rounded-lg px-2 py-2 text-sm hover:bg-cream">
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-charcoal">{dishName(slug)}</span>
                {line && <span className="block text-xs text-muted">{line.detail}</span>}
              </span>
              <span className="flex shrink-0 items-start gap-2">
                {line && <span className="pt-0.5 font-medium text-ink">{formatMoney(line.cents)}</span>}
                <button
                  type="button"
                  onClick={() => onRemove(slug)}
                  aria-label={`Remove ${dishName(slug)}`}
                  className={`grid shrink-0 place-items-center rounded-full text-muted hover:bg-ink hover:text-ivory ${
                    compact ? 'h-9 w-9 border border-line active:bg-ink active:text-ivory' : 'h-6 w-6'
                  }`}
                >
                  <X size={compact ? 14 : 13} strokeWidth={2} />
                </button>
              </span>
            </div>
            {piece && (
              <label className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                Pieces
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_PIECES}
                  value={pieceCount(quantities, slug, guests)}
                  onChange={(e) => onPieces(slug, e.target.value)}
                  aria-label={`Pieces of ${dishName(slug)}`}
                  className="w-20 rounded-md border border-line bg-white px-2 py-1 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </label>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function DraftBanner({ draft, count, onClear }: { draft: QuoteDraft; count: number; onClear: () => void }) {
  const missing = unservedCuisines(draft.cuisines)
  return (
    <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-gold/40 bg-gold/10 p-5 text-sm leading-relaxed text-charcoal">
      <p className="font-medium text-ink">Continuing your quote request</p>
      <p className="mt-1">
        {draft.eventType || 'Your event'} on {draft.eventDate} · {draft.guestRange} guests · {draft.cuisines.join(', ')}.{' '}
        {count > 0
          ? `We suggested ${count} dishes from your choices. Add or remove any.`
          : 'Pick the dishes you want below.'}
      </p>
      {missing.length > 0 && (
        <p className="mt-1 text-muted">
          We do not have {missing.join(' or ')} dishes on our menu yet, so choose from the dishes below.
        </p>
      )}
      <button type="button" onClick={onClear} className="mt-2 text-xs text-muted underline-offset-4 hover:text-ink hover:underline">
        Start over instead
      </button>
    </div>
  )
}

function Stepper({ step, onGo }: { step: number; onGo: (n: number) => void }) {
  return (
    <ol aria-label="Progress" className="mx-auto grid max-w-3xl grid-cols-3 gap-2">
      {STEPS.map((label, i) => {
        const n = i + 1
        const done = n < step
        const current = n === step
        return (
          <li key={label} aria-current={current ? 'step' : undefined}>
            <button
              type="button"
              disabled={!done}
              onClick={() => onGo(n)}
              className="block w-full border-t-2 pt-3 text-left disabled:cursor-default"
              style={{ borderColor: done || current ? 'var(--color-gold-deep)' : 'var(--color-line)' }}
            >
              <span className={`flex items-center gap-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] ${current ? 'text-ink' : done ? 'text-gold-deep' : 'text-muted'}`}>
                {done ? <Check size={12} strokeWidth={2.2} aria-hidden="true" /> : <span>{n}</span>}
                {label}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function Nav({ onBack, onNext, nextLabel }: { onBack: () => void; onNext: () => void; nextLabel: string }) {
  return (
    <div className="mt-9 flex items-center justify-between gap-4 border-t border-line pt-6">
      <button type="button" onClick={onBack} className="btn btn-ghost">
        <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" /> Back
      </button>
      <button type="button" onClick={onNext} className="btn btn-primary">
        {nextLabel} <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  )
}

function Card({ title, action, children }: { title: string; action: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-[1.5rem] border border-line bg-white/80 p-6 sm:p-7">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-serif text-2xl text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-charcoal">{children}</dd>
    </div>
  )
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ivory/70">{label}</dt>
      <dd className={strong ? 'font-serif text-2xl text-ivory' : 'text-ivory'}>{value}</dd>
    </div>
  )
}

function Done({ result, email }: { result: { orderId: string; totalCents: number; depositCents: number }; email: string }) {
  return (
    <div className="mx-auto max-w-2xl rounded-[1.5rem] border border-line bg-white/80 p-8 text-center md:p-12">
      <CheckCircle2 size={44} strokeWidth={1.3} className="mx-auto text-olive" aria-hidden="true" />
      <h2 className="display mt-5 text-4xl">Request received</h2>
      <p className="mt-2 text-sm text-muted">
        Order <span className="font-medium text-ink">{result.orderId}</span> · estimated {formatMoney(result.totalCents)}
      </p>
      <ol className="mx-auto mt-8 max-w-md space-y-4 text-left text-sm leading-relaxed text-charcoal">
        <li className="flex gap-3"><span className="font-serif text-xl text-gold-deep">1</span>We check we can serve your date and review your order.</li>
        <li className="flex gap-3"><span className="font-serif text-xl text-gold-deep">2</span>Once approved, we email {email} a secure link to pay the {formatMoney(result.depositCents)} deposit.</li>
        <li className="flex gap-3"><span className="font-serif text-xl text-gold-deep">3</span>Your booking is confirmed when the deposit is paid.</li>
      </ol>
      <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/" className="btn btn-primary">Back to home</Link>
        <Link to="/menu" className="btn btn-ghost">Browse the menu</Link>
      </div>
    </div>
  )
}
