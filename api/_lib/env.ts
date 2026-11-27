import { pricing } from '../../src/data/pricing.js'

export class ConfigError extends Error {}

/** A required server-side environment variable; throws ConfigError when missing. */
export function need(name: string): string {
  const value = process.env[name]
  if (!value) throw new ConfigError(`${name} is not set`)
  return value
}

/** True under `npm run dev` / `vercel dev`; false on Vercel preview and production deployments. */
export const isDev = () => !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development'

export const siteUrl = (request: Request) => (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '')

const noStore = { 'cache-control': 'no-store' }

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...noStore } })

export const page = (body: string, status = 200) =>
  new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...noStore } })

/** Maps a thrown error to a JSON response, without leaking internals. */
export function failure(error: unknown) {
  if (error instanceof ConfigError) {
    console.error('[config]', error.message)
    return json({ error: 'not_configured' }, 503)
  }
  console.error('[api]', error)
  return json({ error: 'server_error' }, 500)
}

/**
 * Whether payment links may be created. True once the real prices are set (pricing.confirmed).
 * For local testing only, ALLOW_PLACEHOLDER_PRICING=true in .env.local also opens it; that
 * override is ignored on every deployed environment, so a live site can never charge placeholders.
 */
export const pricingConfirmed = () =>
  pricing.confirmed || (isDev() && process.env.ALLOW_PLACEHOLDER_PRICING === 'true')
