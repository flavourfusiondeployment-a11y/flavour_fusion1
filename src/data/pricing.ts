/**
 * Ordering rules shared by the website (live estimates) and the server (api/*, which recomputes
 * every price itself and never trusts the browser).
 *
 * Dish prices are NOT here: they come from Catering_Menu.xlsx via data/cateringMenu.ts. What is
 * here are the business rules around an order, and two of them are assumptions to confirm:
 *   - depositPercent: the share paid online to confirm a booking (assumed 30%).
 *   - minLeadDays: how much notice an event needs (assumed 3 days).
 */
export const pricing = {
  /**
   * Payment links only work while this is true. Dish prices now come from the client's own
   * spreadsheet, so it is on. Set it to false to switch online deposits off again.
   */
  confirmed: true,
  currency: 'usd',

  /** Share of the total paid online as a deposit once the team approves the quote. ASSUMPTION. */
  depositPercent: 30,
  /** Earliest event date, in days from today. ASSUMPTION. */
  minLeadDays: 3,
  maxGuests: 2000,
} as const
