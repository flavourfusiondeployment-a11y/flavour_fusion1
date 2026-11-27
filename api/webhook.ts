import Stripe from 'stripe'
import { formatMoney } from '../src/lib/order.js'
import { failure, json, need } from './_lib/env.js'
import { sendMail } from './_lib/mail.js'
import { emailLayout, esc } from './_lib/templates.js'

/**
 * POST /api/webhook: Stripe tells us a deposit was paid. Register this URL in the Stripe
 * dashboard for the checkout.session.completed event and put its signing secret in
 * STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  try {
    const stripe = new Stripe(need('STRIPE_SECRET_KEY'))
    const signature = request.headers.get('stripe-signature')
    if (!signature) return json({ error: 'missing_signature' }, 400)

    let event: Stripe.Event
    try {
      event = await stripe.webhooks.constructEventAsync(await request.text(), signature, need('STRIPE_WEBHOOK_SECRET'))
    } catch {
      return json({ error: 'bad_signature' }, 400)
    }

    if (event.type === 'checkout.session.completed' && event.data.object.payment_status === 'paid') {
      const s = event.data.object
      const m = s.metadata ?? {}
      const paid = formatMoney(s.amount_total ?? 0)
      const balance = formatMoney(Number(m.balanceCents ?? 0))
      const inbox = process.env.NOTIFY_EMAIL
      if (inbox) {
        await sendMail({
          to: inbox,
          subject: `Deposit paid: ${m.orderId} (${paid})`,
          html: emailLayout(
            'Deposit received',
            `<p><strong>${esc(paid)}</strong> was paid for order <strong>${esc(m.orderId ?? '')}</strong>: ${esc(m.thali ?? '')}, ${esc(m.guests ?? '')} guests on ${esc(m.eventDate ?? '')}.</p>
<p>Customer: ${esc(s.customer_details?.name ?? '')} · ${esc(s.customer_details?.email ?? '')}</p>
<p>Balance still due: ${esc(balance)}</p>`,
          ),
        })
      }
      const to = s.customer_details?.email
      if (to) {
        await sendMail({
          to,
          subject: `Booking confirmed (${m.orderId})`,
          html: emailLayout(
            'Your booking is confirmed',
            `<p>Thank you. We received your ${esc(paid)} deposit for order ${esc(m.orderId ?? '')}. The remaining ${esc(balance)} is due closer to your event, and we will be in touch to finalise the details.</p>`,
          ),
        })
      }
    }
    return json({ received: true })
  } catch (error) {
    return failure(error)
  }
}
