import { isDev } from './env.js'

interface Mail {
  to: string
  subject: string
  html: string
  replyTo?: string
}

/**
 * Sends email through Resend. Returns false (and logs) in local dev when RESEND_API_KEY is not
 * set; on a deployed site a missing key or a rejected send throws, so a lost request is never
 * reported to the customer as received.
 */
export async function sendMail({ to, subject, html, replyTo }: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  const from = process.env.MAIL_FROM
  if (!key || !from) {
    if (isDev()) {
      console.log(`[dev] email not sent (RESEND_API_KEY / MAIL_FROM unset)\n  to: ${to}\n  subject: ${subject}`)
      return false
    }
    throw new Error('RESEND_API_KEY and MAIL_FROM must be set to send email')
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  })
  if (!res.ok) throw new Error(`Resend rejected the email (${res.status}): ${await res.text()}`)
  return true
}
