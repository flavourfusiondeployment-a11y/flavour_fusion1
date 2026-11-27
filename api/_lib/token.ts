import { createHmac, timingSafeEqual } from 'node:crypto'

const sign = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest()

/**
 * Stateless signed token: base64url(JSON payload) + "." + HMAC-SHA256 signature. With no
 * database, the quote and payment links carry the whole order, and the signature stops anyone
 * editing the dishes, price or recipient.
 */
export function signToken(payload: object, secret: string, ttlSeconds: number): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url')
  return `${body}.${sign(body, secret).toString('base64url')}`
}

export function verifyToken<T extends object>(token: unknown, secret: string): (T & { exp: number }) | null {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null
  const [body, signature] = parts
  const expected = sign(body, secret)
  const given = Buffer.from(signature, 'base64url')
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T & { exp: number }
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}
