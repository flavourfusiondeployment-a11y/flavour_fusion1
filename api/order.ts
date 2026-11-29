import { dishName } from '../src/lib/order.js'
import { failure, json, need } from './_lib/env.js'
import { verifyToken } from './_lib/token.js'
import type { OrderToken } from './_lib/types.js'

/** GET /api/order?t=...: the order summary behind a payment link, for the /pay page. */
export async function GET(request: Request) {
  try {
    const payload = verifyToken<OrderToken>(new URL(request.url).searchParams.get('t'), need('ORDER_SECRET'))
    if (!payload || payload.kind !== 'pay') return json({ error: 'invalid_link' }, 400)
    const o = payload.order
    return json({
      id: o.id,
      name: o.name,
      baseName: o.baseName,
      lines: o.lines.map((l) => ({ name: dishName(l.slug), detail: l.detail, cents: l.cents })),
      guests: o.guests,
      eventType: o.eventType,
      eventDate: o.eventDate,
      serviceStyle: o.serviceStyle,
      location: o.location,
      totalCents: o.totalCents,
      depositCents: o.depositCents,
      balanceCents: o.balanceCents,
    })
  } catch (error) {
    return failure(error)
  }
}
