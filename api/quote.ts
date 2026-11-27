import { randomBytes } from 'node:crypto'
import { baseName, formatMoney, priceOrder, validateOrder, type PricedOrder } from '../src/lib/order.js'
import { ConfigError, failure, isDev, json, need, siteUrl } from './_lib/env.js'
import { sendMail } from './_lib/mail.js'
import { button, emailLayout, esc, summaryHtml } from './_lib/templates.js'
import { signToken } from './_lib/token.js'
import { FOURTEEN_DAYS, type OrderToken } from './_lib/types.js'

// Unambiguous characters only (no 0/O, 1/I).
const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newOrderId = () => 'FF-' + [...randomBytes(6)].map((b) => ID_CHARS[b % ID_CHARS.length]).join('')

/** POST /api/quote: a customer submits a thali request. Emails the team an approval link. */
export async function POST(request: Request) {
  try {
    let raw: unknown
    try {
      raw = await request.json()
    } catch {
      return json({ error: 'invalid_json' }, 400)
    }

    // Honeypot: real visitors never see this field. Pretend success so bots don't retry.
    const trap = (raw as { hp_field?: unknown } | null)?.hp_field
    if (typeof trap === 'string' && trap.trim()) return json({ ok: true })

    const parsed = validateOrder(raw)
    if (!parsed.ok) return json({ error: 'validation', errors: parsed.errors }, 422)

    const secret = need('ORDER_SECRET')
    const inbox = process.env.NOTIFY_EMAIL
    if (!inbox && !isDev()) throw new ConfigError('NOTIFY_EMAIL is not set')

    const input = parsed.value
    const order: PricedOrder = {
      ...input,
      id: newOrderId(),
      baseName: baseName(input.base),
      ...priceOrder(input.base, input.items.length, input.guests),
    }

    const token = signToken({ kind: 'quote', order } satisfies OrderToken, secret, FOURTEEN_DAYS)
    const approveUrl = `${siteUrl(request)}/api/approve?t=${token}`

    const delivered = inbox
      ? await sendMail({
          to: inbox,
          replyTo: order.email,
          subject: `New thali request ${order.id}: ${order.baseName}, ${order.guests} guests, ${order.eventDate}`,
          html: emailLayout(
            'New thali request',
            `${summaryHtml(order)}
<p>Check you can serve this date. Then review the request and send the customer their deposit link:</p>
${button(approveUrl, 'Review & approve')}
<p style="font-size:12px;color:#6a645b">The link is valid for 14 days. You can reply to this email to reach the customer.</p>`,
          ),
        })
      : false
    if (!delivered) console.log(`[dev] approve link for ${order.id}:\n${approveUrl}`)

    // The customer's copy is best effort: the request already reached the team.
    try {
      await sendMail({
        to: order.email,
        subject: `We received your thali request (${order.id})`,
        html: emailLayout(
          `Thank you, ${order.name.split(' ')[0]}`,
          `<p>We received your request and will check availability for ${esc(order.eventDate)}. Once approved you will get an email with a secure link to pay a ${formatMoney(order.depositCents)} deposit and confirm your booking.</p>
${summaryHtml(order)}
<p style="font-size:12px;color:#6a645b">The total is an estimate until we confirm your request.</p>`,
        ),
      })
    } catch (error) {
      console.error('[quote] customer email failed', error)
    }

    return json({ ok: true, orderId: order.id, totalCents: order.totalCents, depositCents: order.depositCents })
  } catch (error) {
    return failure(error)
  }
}
