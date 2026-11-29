/**
 * Catering order model, validation and pricing. Pure TypeScript with no browser APIs: it runs in
 * the browser (live estimates, form validation) and on the server (api/*), which re-validates
 * and re-prices everything. Relative imports use the .js extension so Node can load this file.
 *
 * How an order is priced (from Catering_Menu.xlsx):
 *  - Tray dishes have one price per tray size (for example 7, 14, 20, 30 or 50 people). For the
 *    guest count, we take the cheapest combination of that dish's trays that serves everyone.
 *  - Per-piece dishes (naan, samosa, fish fry...) cost price x pieces. Pieces default to one per
 *    guest and the customer can change them.
 */
import { business, eventTypes, serviceStyles } from '../data/business.js'
import { cateringMenu, type CateringItem, type PriceTier } from '../data/cateringMenu.js'
import { pricing } from '../data/pricing.js'
import { thalis } from '../data/thalis.js'

export const CUSTOM_BASE = 'custom'
const MAX_PIECES = 10000

export interface OrderInput {
  /** A thali id from data/thalis.ts the order started from, or "custom". Only used for naming. */
  base: string
  /** Menu slugs, in the order the customer picked them. */
  items: string[]
  /** Pieces for per-piece dishes the customer changed. Others default to one per guest. */
  quantities: Record<string, number>
  guests: number
  eventType: string
  serviceStyle: string
  /** YYYY-MM-DD */
  eventDate: string
  location: string
  notes: string
  name: string
  email: string
  phone: string
}

export type OrderErrors = Partial<Record<keyof OrderInput, string>>

/** One priced dish. The line is stored in the signed link so a quote keeps its price. */
export interface OrderLine {
  slug: string
  cents: number
  /** What the price covers, e.g. "1 × 50-person tray" or "60 pcs × $3". */
  detail: string
}

export interface OrderPricing {
  lines: OrderLine[]
  totalCents: number
  depositCents: number
  balanceCents: number
}

export interface PricedOrder extends OrderInput, OrderPricing {
  id: string
  baseName: string
}

const menuBySlug = new Map<string, CateringItem>(cateringMenu.map((i) => [i.slug, i]))

export const menuItem = (slug: string) => menuBySlug.get(slug)
export const dishName = (slug: string) => menuBySlug.get(slug)?.name ?? slug

export function baseName(base: string): string {
  return base === CUSTOM_BASE ? 'Custom Order' : (thalis.find((t) => t.id === base)?.name ?? 'Custom Order')
}

/** The default dish in every course of a thali. */
export function thaliDefaultItems(id: string): string[] {
  const t = thalis.find((x) => x.id === id)
  if (!t) return []
  return t.courses.map((c) => c.options.find((s) => menuBySlug.has(s))).filter((s): s is string => !!s)
}

// ---------- pricing ----------

const trayName = (t: PriceTier) =>
  t.label ? `${/tray$/i.test(t.label) ? t.label : t.label + ' tray'} (${t.people})` : `${t.people}-person tray`

export interface TrayPlan {
  cents: number
  picks: { tier: PriceTier; count: number }[]
}

/**
 * The cheapest set of trays serving at least `guests` people. Ties go to the plan with fewer
 * trays. With tiers of 7/14/20/30/50 people, 40 guests is one 50-person tray, not 30 + 14.
 */
export function trayPlan(tiers: PriceTier[], guests: number): TrayPlan {
  const cost: number[] = [0]
  const trays: number[] = [0]
  const pick: number[] = [-1]
  for (let n = 1; n <= guests; n++) {
    let bestCost = Infinity
    let bestTrays = Infinity
    let bestPick = -1
    tiers.forEach((tier, i) => {
      const from = Math.max(0, n - tier.people)
      const c = cost[from] + tier.price * 100
      const t = trays[from] + 1
      if (c < bestCost || (c === bestCost && t < bestTrays)) {
        bestCost = c
        bestTrays = t
        bestPick = i
      }
    })
    cost[n] = bestCost
    trays[n] = bestTrays
    pick[n] = bestPick
  }
  const counts = new Map<number, number>()
  for (let n = guests; n > 0; n = Math.max(0, n - tiers[pick[n]].people)) {
    counts.set(pick[n], (counts.get(pick[n]) ?? 0) + 1)
  }
  const picks = [...counts].map(([i, count]) => ({ tier: tiers[i], count })).sort((a, b) => b.tier.people - a.tier.people)
  return { cents: cost[guests], picks }
}

/** Pieces ordered for a per-piece dish: the customer's number, or one per guest. */
export const pieceCount = (quantities: Record<string, number>, slug: string, guests: number) =>
  quantities[slug] ?? guests

export function priceLine(item: CateringItem, guests: number, quantities: Record<string, number> = {}): OrderLine {
  if (item.pricing.kind === 'piece') {
    const pieces = pieceCount(quantities, item.slug, guests)
    return {
      slug: item.slug,
      cents: Math.round(pieces * item.pricing.price * 100),
      detail: `${pieces} pcs × ${formatMoney(item.pricing.price * 100)}`,
    }
  }
  const plan = trayPlan(item.pricing.tiers, guests)
  return {
    slug: item.slug,
    cents: plan.cents,
    detail: plan.picks.map((p) => `${p.count} × ${trayName(p.tier)}`).join(' + '),
  }
}

export function priceOrder(items: string[], quantities: Record<string, number>, guests: number): OrderPricing {
  const lines = items
    .map((s) => menuBySlug.get(s))
    .filter((i): i is CateringItem => !!i)
    .map((i) => priceLine(i, guests, quantities))
  const totalCents = lines.reduce((sum, l) => sum + l.cents, 0)
  const depositCents = Math.round((totalCents * pricing.depositPercent) / 100)
  return { lines, totalCents, depositCents, balanceCents: totalCents - depositCents }
}

/** The lowest price shown for a dish on the menu: its smallest tray, or its per-piece price. */
export function fromPriceCents(item: CateringItem): number {
  return item.pricing.kind === 'piece'
    ? Math.round(item.pricing.price * 100)
    : Math.min(...item.pricing.tiers.map((t) => t.price)) * 100
}

export function formatMoney(cents: number): string {
  const whole = cents % 100 === 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

// ---------- dates and validation ----------

const pad = (n: number) => String(n).padStart(2, '0')
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Earliest bookable event date (YYYY-MM-DD). */
export function earliestEventDate(now = new Date()): string {
  const d = new Date(now)
  d.setDate(d.getDate() + pricing.minLeadDays)
  return toISO(d)
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export type Validation = { ok: true; value: OrderInput } | { ok: false; errors: OrderErrors }

/** Validates untrusted input (a request body or the form state) into a clean OrderInput. */
export function validateOrder(raw: unknown, now = new Date()): Validation {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const errors: OrderErrors = {}

  const base = str(r.base)
  if (base !== CUSTOM_BASE && !thalis.some((t) => t.id === base)) errors.base = 'Choose a thali to start from.'

  const items = Array.isArray(r.items) ? r.items.filter((s): s is string => typeof s === 'string') : []
  const uniqueItems = [...new Set(items)]
  if (uniqueItems.length === 0) errors.items = 'Add at least one dish to your order.'
  else if (uniqueItems.length > 40) errors.items = 'An order can have at most 40 dishes.'
  else if (uniqueItems.some((s) => !menuBySlug.has(s))) errors.items = 'One of the selected dishes is no longer on the menu.'

  // Piece counts only matter for selected per-piece dishes; anything else is dropped.
  const quantities: Record<string, number> = {}
  const rawQty = r.quantities && typeof r.quantities === 'object' ? (r.quantities as Record<string, unknown>) : {}
  for (const slug of uniqueItems) {
    if (menuBySlug.get(slug)?.pricing.kind !== 'piece' || !(slug in rawQty)) continue
    const n = Number(rawQty[slug])
    if (!Number.isInteger(n) || n < 1 || n > MAX_PIECES) errors.quantities = `Enter between 1 and ${MAX_PIECES} pieces.`
    else quantities[slug] = n
  }

  const guests = typeof r.guests === 'number' ? r.guests : Number(str(r.guests))
  if (!Number.isInteger(guests) || guests < business.cateringMinimumGuests)
    errors.guests = `Catering starts at ${business.cateringMinimumGuests} guests.`
  else if (guests > pricing.maxGuests) errors.guests = `For more than ${pricing.maxGuests} guests, please contact us directly.`

  const eventType = str(r.eventType)
  if (!(eventTypes as readonly string[]).includes(eventType)) errors.eventType = 'Select the type of event.'

  const serviceStyle = str(r.serviceStyle)
  if (!serviceStyles.some((s) => s.name === serviceStyle)) errors.serviceStyle = 'Select how you want it served.'

  const eventDate = str(r.eventDate)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || Number.isNaN(Date.parse(eventDate))) errors.eventDate = 'Choose the event date.'
  else if (eventDate < earliestEventDate(now))
    errors.eventDate = `We need at least ${pricing.minLeadDays} days' notice. Please call us for sooner events.`

  const location = str(r.location)
  if (location.length < 3 || location.length > 160) errors.location = 'Enter the event address or town.'

  const notes = str(r.notes)
  if (notes.length > 1000) errors.notes = 'Please keep notes under 1000 characters.'

  const name = str(r.name)
  if (name.length < 2 || name.length > 80) errors.name = 'Enter your name.'

  const email = str(r.email)
  if (!EMAIL.test(email) || email.length > 120) errors.email = 'Enter a valid email address.'

  const phone = str(r.phone)
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15 || phone.length > 30) errors.phone = 'Enter a valid phone number.'

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: { base, items: uniqueItems, quantities, guests, eventType, serviceStyle, eventDate, location, notes, name, email, phone },
  }
}
