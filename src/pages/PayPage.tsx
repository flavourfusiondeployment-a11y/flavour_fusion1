import { useEffect, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Lock } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { business } from '../data/business'
import { formatMoney } from '../lib/order'

interface OrderSummary {
  id: string
  name: string
  baseName: string
  lines: { name: string; detail: string; cents: number }[]
  guests: number
  eventType: string
  eventDate: string
  serviceStyle: string
  location: string
  totalCents: number
  depositCents: number
  balanceCents: number
}

type Load = { state: 'loading' } | { state: 'error' } | { state: 'ready'; order: OrderSummary }

/** Landing page of the emailed payment link: shows the approved order and opens Stripe Checkout. */
export default function PayPage() {
  const [params] = useSearchParams()
  const token = params.get('t')
  const status = params.get('status')
  const [load, setLoad] = useState<Load>({ state: token ? 'loading' : 'error' })
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')

  useEffect(() => {
    if (status === 'success' || !token) return
    const controller = new AbortController()
    fetch(`/api/order?t=${encodeURIComponent(token)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('bad link'))))
      .then((order: OrderSummary) => setLoad({ state: 'ready', order }))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === 'AbortError')) setLoad({ state: 'error' })
      })
    return () => controller.abort()
  }, [token, status])

  const pay = async () => {
    setPaying(true)
    setPayError('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ t: token }),
      })
      const data = await res.json().catch(() => null)
      if (res.ok && data?.url) {
        window.location.assign(data.url)
        return
      }
      setPayError(
        res.status === 409
          ? 'Online payment is not open yet. Please contact us to pay your deposit.'
          : 'We could not open the payment page. Please try again, or call us.',
      )
    } catch {
      setPayError('We could not open the payment page. Please try again, or call us.')
    }
    setPaying(false)
  }

  return (
    <PageShell>
      <div className="bg-ink pb-14 pt-32 text-center text-ivory md:pb-16 md:pt-40">
        <p className="eyebrow text-gold">Secure checkout</p>
        <h1 className="display mx-auto mt-4 max-w-3xl px-5 text-[2.4rem] text-ivory sm:text-5xl">
          {status === 'success' ? 'Deposit received' : <>Confirm Your <em className="text-gold-deep">Booking.</em></>}
        </h1>
      </div>

      <section className="px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-2xl">
          {status === 'success' ? (
            <Panel>
              <CheckCircle2 size={44} strokeWidth={1.3} className="mx-auto text-olive" aria-hidden="true" />
              <h2 className="display mt-5 text-center text-3xl">Thank you!</h2>
              <p className="mt-3 text-center text-sm leading-relaxed text-muted">
                Your deposit went through and your booking is confirmed. A receipt is on its way to your inbox, and we will be in touch to finalise the details.
              </p>
              <div className="mt-8 flex justify-center">
                <Link to="/" className="btn btn-primary">Back to home</Link>
              </div>
            </Panel>
          ) : load.state === 'loading' ? (
            <Panel><p className="text-center text-muted">Loading your order…</p></Panel>
          ) : load.state === 'error' ? (
            <Panel>
              <h2 className="display text-center text-3xl">This link is not valid</h2>
              <p className="mt-3 text-center text-sm leading-relaxed text-muted">
                It may have expired, or it may be incomplete. Please check the link in your email, or call us on{' '}
                <a href={business.phoneHref} className="underline">{business.phoneDisplay}</a>.
              </p>
              <div className="mt-8 flex justify-center">
                <Link to="/build-thali" className="btn btn-ghost">Start a new request</Link>
              </div>
            </Panel>
          ) : (
            <Panel>
              <p className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-gold-deep">Order {load.order.id}</p>
              <h2 className="mt-1 font-serif text-3xl text-ink">{load.order.baseName}</h2>
              <p className="mt-1 text-sm text-muted">
                {load.order.eventType} on {load.order.eventDate} · {load.order.guests} guests · {load.order.serviceStyle}
              </p>

              <ul className="mt-6 divide-y divide-line text-sm">
                {load.order.lines.map((l, i) => (
                  <li key={`${l.name}-${i}`} className="flex items-start justify-between gap-4 py-2.5">
                    <span>
                      <span className="block text-charcoal">{l.name}</span>
                      <span className="block text-xs text-muted">{l.detail}</span>
                    </span>
                    <span className="shrink-0 font-medium text-ink">{formatMoney(l.cents)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-8 space-y-3 border-t border-line pt-6 text-sm">
                <Row label="Total">{formatMoney(load.order.totalCents)}</Row>
                <Row label="Balance, due closer to the event">{formatMoney(load.order.balanceCents)}</Row>
                <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                  <dt className="font-medium text-ink">Deposit due now</dt>
                  <dd className="font-serif text-3xl text-ink">{formatMoney(load.order.depositCents)}</dd>
                </div>
              </dl>

              {status === 'cancelled' && (
                <p className="mt-5 rounded-lg bg-cream px-4 py-3 text-sm text-charcoal">
                  Payment was cancelled and nothing was charged. You can try again below.
                </p>
              )}
              {payError && <p role="alert" className="mt-5 rounded-lg bg-[#b0562f]/10 px-4 py-3 text-sm text-[#9a4a2c]">{payError}</p>}

              <button type="button" onClick={pay} disabled={paying} className="btn btn-primary mt-7 w-full disabled:opacity-60">
                <Lock size={15} strokeWidth={1.6} aria-hidden="true" />
                {paying ? 'Opening secure checkout…' : `Pay ${formatMoney(load.order.depositCents)} deposit`}
              </button>
              <p className="mt-3 text-center text-xs text-muted">Payments are processed securely by Stripe. We never see your card details.</p>
            </Panel>
          )}
        </div>
      </section>
    </PageShell>
  )
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="rounded-[1.5rem] border border-line bg-white/80 p-7 sm:p-10">{children}</div>
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  )
}
