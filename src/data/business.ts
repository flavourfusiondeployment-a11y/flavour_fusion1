/**
 * Business facts and catalogue data used across the site.
 *
 * Sources:
 *  - Contact details, location, service styles and catering minimum: the earlier Flavor Fusion
 *    prototype (../websitev3).
 *  - Coverage states, occasions, wizard options and sample menu: the reference build at
 *    flavorfusionny.tablabs.in.
 * Confirm every value with the client before launch. Do not add unverified prices, reviews,
 * awards or statistics here.
 */
export const business = {
  name: 'Fusion Flavour',
  cuisine: 'Indian & Indo-Chinese',
  tagline: 'Grill · Curry · Wok',
  address: { line1: '24854 Jericho Turnpike', line2: 'Floral Park, NY 11001' },
  phoneDisplay: '516 998 3086',
  phoneHref: 'tel:+15169983086',
  email: 'info.sales@flavorfusionny.com',
  /** WhatsApp number in international format, digits only. Confirm this line is on WhatsApp. */
  whatsapp: '15169983086',
  serviceAreas: ['Floral Park', 'Queens Village', 'Elmont', 'Bellerose', 'Queens', 'Long Island'],
  coverageStates: ['New York', 'New Jersey', 'Connecticut', 'Pennsylvania', 'Massachusetts'],
  /** Smallest tray on the catering menu (the 5-person briyani tray). */
  cateringMinimumGuests: 5,
  /** Add verified profile URLs here; icons only render for links that exist. */
  social: [] as { label: 'Instagram' | 'Facebook' | 'LinkedIn'; href: string }[],
} as const

export function whatsappHref(message?: string) {
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${business.whatsapp}${text}`
}

export const serviceStyles = [
  { name: 'Full-Service', desc: 'On-site staff, plated or buffet setup, service through the event, and breakdown.' },
  { name: 'Delivery', desc: 'Prepared and delivered in presentation packaging at a scheduled time.' },
  { name: 'Pickup', desc: 'Collected from our kitchen at a confirmed time.' },
] as const

export const eventTypes = [
  'Wedding',
  'Corporate Event',
  'Birthday Party',
  'Family Function',
  'Festival',
  'Private Party',
  'Other',
] as const

export type EventType = (typeof eventTypes)[number]

// ---------- Quote wizard ----------

export const guestRanges = [
  { value: '5–25', label: 'Intimate gathering' },
  { value: '25–50', label: 'Small gathering' },
  { value: '50–100', label: 'Family function' },
  { value: '100–250', label: 'Wedding / party' },
  { value: '250–500', label: 'Large event' },
  { value: '500+', label: 'Grand celebration' },
] as const

/** Cuisines the catering menu covers (Catering_Menu.xlsx). */
export const cuisines = ['Indian', 'Bengali', 'Indo-Chinese'] as const

/** Courses the catering menu covers. It has no desserts or drinks. */
export const menuCategories = [
  { name: 'Starters', desc: 'Kebabs, tikkas & more' },
  { name: 'Main Course', desc: 'Curries, gravies & sabzis' },
  { name: 'Breads', desc: 'Naan by the piece' },
  { name: 'Rice', desc: 'Briyani & fried rice' },
] as const
