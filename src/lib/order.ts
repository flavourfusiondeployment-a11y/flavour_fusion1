/**
 * Thali order model, validation and pricing. Pure TypeScript with no browser APIs: it runs in
 * the browser (live estimates, form validation) and on the server (api/*), which re-validates
 * and re-prices everything. Relative imports use the .js extension so Node can load this file.
 */
import { business, eventTypes, serviceStyles } from '../data/business.js'
import { fullMenu } from '../data/fullMenu.js'
import { pricing } from '../data/pricing.js'
import { thalis } from '../data/thalis.js'

export const CUSTOM_BASE = 'custom'

export interface OrderInput {
  /** A thali id from data/thalis.ts, or "custom" for a thali built from scratch. */
  base: string
  /** Menu slugs, in the order the customer picked them. */
  items: string[]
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

export interface OrderPricing {
  perGuestCents: number
  includedDishes: number
  extraDishes: number
  totalCents: number
  depositCents: number
  balanceCents: number
}

export interface PricedOrder extends OrderInput, OrderPricing {
  id: string
  baseName: string
}

const menuBySlug = new Map(fullMenu.map((i) => [i.slug, i]))

export const dishName = (slug: string) => menuBySlug.get(slug)?.name ?? slug

export function baseName(base: string): string {
  return base === CUSTOM_BASE ? 'Custom Thali' : (thalis.find((t) => t.id === base)?.name ?? 'Custom Thali')
}

/** The default dish in every course of a thali. */
export function thaliDefaultItems(id: string): string[] {
  const t = thalis.find((x) => x.id === id)
  if (!t) return []
  return t.courses.map((c) => c.options.find((s) => menuBySlug.has(s))).filter((s): s is string => !!s)
}

export function includedDishes(base: string): number {
  if (base === CUSTOM_BASE) return pricing.customIncludedDishes
  return thalis.find((t) => t.id === base)?.courses.length ?? pricing.customIncludedDishes
}

/** Per-guest price in cents for a thali with this many dishes. */
export function perGuestCents(base: string, itemCount: number): number {
  const basePrice = pricing.perGuest[base] ?? pricing.perGuest[CUSTOM_BASE]
  const extra = Math.max(0, itemCount - includedDishes(base))
  return Math.round((basePrice + extra * pricing.extraDishPerGuest) * 100)
}

export function priceOrder(base: string, itemCount: number, guests: number): OrderPricing {
  const perGuest = perGuestCents(base, itemCount)
  const totalCents = perGuest * guests
  const depositCents = Math.round((totalCents * pricing.depositPercent) / 100)
  return {
    perGuestCents: perGuest,
    includedDishes: includedDishes(base),
    extraDishes: Math.max(0, itemCount - includedDishes(base)),
    totalCents,
    depositCents,
    balanceCents: totalCents - depositCents,
  }
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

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
  if (uniqueItems.length === 0) errors.items = 'Add at least one dish to your thali.'
  else if (uniqueItems.length > 40) errors.items = 'A thali can have at most 40 dishes.'
  else if (uniqueItems.some((s) => !menuBySlug.has(s))) errors.items = 'One of the selected dishes is no longer on the menu.'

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
    value: { base, items: uniqueItems, guests, eventType, serviceStyle, eventDate, location, notes, name, email, phone },
  }
}
