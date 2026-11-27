/**
 * Catering pricing for thali orders. Shared by the website (estimates) and the server
 * (api/*, which recomputes every price itself and never trusts the browser).
 *
 * !! PLACEHOLDER VALUES !!
 * The previous site had no catering or per-guest pricing, so every number below is a stand-in.
 * Replace them with the real per-guest prices, then set `confirmed` to true. While `confirmed`
 * is false the site labels every estimate as placeholder pricing and the server refuses to
 * create a payment link, so nobody can be charged a made-up price.
 */
export const pricing = {
  confirmed: false,
  currency: 'usd',

  /** Price per guest for each thali, in dollars. Keys are thali ids from data/thalis.ts. */
  perGuest: {
    punjabi: 24,
    bengali: 26,
    chicken: 28,
    seafood: 32,
    'indo-chinese': 22,
    /** A thali built from scratch. */
    custom: 25,
  } as Record<string, number>,

  /** Dishes a built-from-scratch thali includes in its per-guest price. */
  customIncludedDishes: 5,
  /** Extra per guest for every dish beyond the thali's included dishes, in dollars. */
  extraDishPerGuest: 3,

  /** Share of the total paid online as a deposit once the team approves the quote. */
  depositPercent: 30,
  /** Earliest event date, in days from today. */
  minLeadDays: 3,
  maxGuests: 2000,
} as const
