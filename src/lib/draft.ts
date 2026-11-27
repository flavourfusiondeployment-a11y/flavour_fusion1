import { fullMenu } from '../data/fullMenu'
import { thalis } from '../data/thalis'
import { CUSTOM_BASE, thaliDefaultItems } from './order'

/**
 * Hand-off from the home-page quote wizard to the thali builder. The wizard collects the event
 * and rough food preferences; the builder needs exact dishes, so the wizard's answers are stored
 * here (sessionStorage, so personal details never travel in a URL) and the builder reads them.
 */
export interface QuoteDraft {
  eventType: string
  /** YYYY-MM-DD */
  eventDate: string
  /** The range the visitor picked, e.g. "50–100". */
  guestRange: string
  /** Lower bound of the range, used as a starting guest count. */
  guests: number
  name: string
  phone: string
  email: string
  state: string
  venue: string
  notes: string
  cuisines: string[]
  menu: string[]
  /** Suggested starting thali and dishes, derived from cuisines + menu. */
  base: string
  items: string[]
}

const KEY = 'ff:quote-draft'
const menuSlugs = new Set(fullMenu.map((i) => i.slug))

export function saveDraft(draft: QuoteDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    /* storage blocked: the builder simply starts empty */
  }
}

export function loadDraft(): QuoteDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as QuoteDraft) : null
  } catch {
    return null
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

/** "25–50" -> 25, "500+" -> 500. */
export function guestsFromRange(range: string): number {
  const n = Number(/\d+/.exec(range)?.[0])
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** Wizard cuisines that have a thali behind them. Others (South Indian, Continental, ...) have no dishes on the menu. */
const CUISINE_THALI: Record<string, string> = {
  Indian: 'punjabi',
  'North Indian': 'punjabi',
  'Indo-Chinese': 'indo-chinese',
}

export const unservedCuisines = (cuisines: string[]) => cuisines.filter((c) => !CUISINE_THALI[c])

/** Which wizard "menu" choice each thali course answers. */
const COURSE_MENU: Record<string, string> = {
  Starter: 'Starters',
  Soup: 'Starters',
  Curry: 'Main Course',
  Main: 'Main Course',
  Dal: 'Main Course',
  Side: 'Main Course',
  Noodles: 'Main Course',
  Bread: 'Breads',
  Rice: 'Rice',
  Dessert: 'Desserts',
}

/**
 * Suggests a starting thali from the wizard's answers: the default dish of every thali course
 * that matches a chosen menu category, for each cuisine that has a thali. The visitor can change
 * every dish in the builder, so this is only a head start.
 */
export function suggestFromWizard(cuisines: string[], menu: string[]): { base: string; items: string[] } {
  const bases = [...new Set(cuisines.map((c) => CUISINE_THALI[c]).filter((b): b is string => !!b))]
  const items: string[] = []

  for (const id of bases) {
    const thali = thalis.find((t) => t.id === id)
    if (!thali) continue
    for (const course of thali.courses) {
      const wanted = COURSE_MENU[course.label]
      const dish = course.options.find((s) => menuSlugs.has(s))
      if (wanted && menu.includes(wanted) && dish) items.push(dish)
    }
  }
  if (menu.includes('Beverages')) items.push('mango-lassi')

  const unique = [...new Set(items)]
  const base = bases.length === 1 ? bases[0] : CUSTOM_BASE
  // Nothing matched but there is a single thali: start from its standard dishes instead of empty.
  if (unique.length === 0 && bases.length === 1) return { base, items: thaliDefaultItems(base) }
  return { base, items: unique }
}
