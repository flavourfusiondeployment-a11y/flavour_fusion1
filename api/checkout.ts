import Stripe from 'stripe'
import { pricing } from '../src/data/pricing.js'
import { failure, json, need, pricingConfirmed, siteUrl } from './_lib/env.js'
import { verifyToken } from './_lib/token.js'
import type { OrderToken } from './_lib/types.js'

/** POST /api/checkout {t}: opens a Stripe Checkout page for the approved order's deposit. */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { t?: unknown } | null
    const payload = verifyToken<OrderToken>(body?.t, need('ORDER_SECRET'))
    if (!payload || payload.kind !== 'pay') return json({ error: 'invalid_link' }, 400)
    if (!pricingConfirmed()) return json({ error: 'pricing_not_confirmed' }, 409)

    const { order } = payload
    const stripe = new Stripe(need('STRIPE_SECRET_KEY'))
    const site = siteUrl(request)
    const metadata = {
      orderId: order.id,
      thali: order.baseName,
      guests: String(order.guests),
      eventDate: order.eventDate,
      totalCents: String(order.totalCents),
      balanceCents: String(order.balanceCents),
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: order.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: pricing.currency,
            unit_amount: order.depositCents,
            product_data: {
              name: `Catering deposit: ${order.baseName}`,
              description: `${order.guests} guests · ${order.eventDate} · order ${order.id}`,
            },
          },
        },
      ],
      metadata,
      payment_intent_data: { description: `Catering deposit ${order.id}`, metadata },
      success_url: `${site}/pay?status=success&o=${order.id}`,
      cancel_url: `${site}/pay?status=cancelled&t=${encodeURIComponent(String(body?.t))}`,
    })

    return json({ url: session.url })
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError) {
      console.error('[checkout] stripe', error.message)
      return json({ error: 'payment_provider_error' }, 502)
    }
    return failure(error)
  }
}
