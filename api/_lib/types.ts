import type { PricedOrder } from '../../src/lib/order.js'

/** What a signed link carries: a quote (sent to the team) or an approved order (sent to the customer). */
export interface OrderToken {
  kind: 'quote' | 'pay'
  order: PricedOrder
}

export const FOURTEEN_DAYS = 14 * 24 * 60 * 60
