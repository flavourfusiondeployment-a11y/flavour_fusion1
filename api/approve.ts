import { pricing } from '../src/data/pricing.js'
import { formatMoney } from '../src/lib/order.js'
import { failure, need, page, siteUrl } from './_lib/env.js'
import { sendMail } from './_lib/mail.js'
import { button, emailLayout, esc, pageHtml, summaryHtml } from './_lib/templates.js'
import { signToken, verifyToken } from './_lib/token.js'
import { FOURTEEN_DAYS, type OrderToken } from './_lib/types.js'

const invalid = () =>
  page(pageHtml('Link expired or invalid', '<p>This approval link is no longer valid. Ask the customer to submit a new request.</p>'), 400)

const errorPage = (error: unknown) => {
  const res = failure(error)
  return page(pageHtml('Something went wrong', '<p>The server is not fully configured or hit an error. Check the server logs.</p>'), res.status)
}

/**
 * GET shows the request and a confirm button; the email is only sent on POST. Email security
 * scanners open every link in a message, so a GET must never trigger an action.
 */
export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get('t')
    const payload = verifyToken<OrderToken>(token, need('ORDER_SECRET'))
    if (!payload || payload.kind !== 'quote') return invalid()
    const { order } = payload

    const warning = pricing.confirmed
      ? ''
      : '<p style="background:#fdf1e3;border:1px solid #e8c9a0;padding:12px;border-radius:8px"><strong>Pricing is not confirmed.</strong> The per-guest prices in src/data/pricing.ts are still placeholders, so approval is disabled. Set the real prices and <code>confirmed: true</code>, then redeploy.</p>'

    return page(
      pageHtml(
        `Approve ${order.id}`,
        `${warning}${summaryHtml(order)}
<p>Approving emails <strong>${esc(order.email)}</strong> a secure link to pay the <strong>${formatMoney(order.depositCents)}</strong> deposit.</p>
<form method="post" action="/api/approve"><input type="hidden" name="t" value="${esc(token)}">
<button type="submit" ${pricing.confirmed ? '' : 'disabled'} style="background:#1b1916;color:#faf7f1;border:0;padding:13px 26px;border-radius:999px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer">Approve &amp; send payment link</button></form>`,
      ),
    )
  } catch (error) {
    return errorPage(error)
  }
}

export async function POST(request: Request) {
  try {
    const secret = need('ORDER_SECRET')
    const form = await request.formData().catch(() => null)
    const payload = verifyToken<OrderToken>(form?.get('t'), secret)
    if (!payload || payload.kind !== 'quote') return invalid()
    if (!pricing.confirmed)
      return page(
        pageHtml('Pricing not confirmed', '<p>Set the real prices in src/data/pricing.ts and <code>confirmed: true</code> before sending payment links.</p>'),
        409,
      )

    const { order } = payload
    const payToken = signToken({ kind: 'pay', order } satisfies OrderToken, secret, FOURTEEN_DAYS)
    const payUrl = `${siteUrl(request)}/pay?t=${payToken}`

    const sent = await sendMail({
      to: order.email,
      subject: `Your thali request is approved (${order.id})`,
      html: emailLayout(
        `Good news, ${order.name.split(' ')[0]}`,
        `<p>We can cater your ${esc(order.eventType.toLowerCase())} on ${esc(order.eventDate)}. Pay the ${formatMoney(order.depositCents)} deposit to confirm your booking. The remaining ${formatMoney(order.balanceCents)} is due closer to the event.</p>
${summaryHtml(order)}
${button(payUrl, 'Pay deposit')}
<p style="font-size:12px;color:#6a645b">This secure link is valid for 14 days.</p>`,
      ),
    })

    return page(
      pageHtml(
        'Payment link sent',
        `<p>${sent ? `Emailed to <strong>${esc(order.email)}</strong>.` : 'Email is not configured, so nothing was emailed.'} The customer's payment link is below if you want to send it yourself:</p>
<p style="word-break:break-all;font-size:12px"><a href="${esc(payUrl)}">${esc(payUrl)}</a></p>`,
      ),
    )
  } catch (error) {
    return errorPage(error)
  }
}
