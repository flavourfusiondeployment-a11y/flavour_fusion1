import { business } from '../../src/data/business.js'
import { dishName, formatMoney, type PricedOrder } from '../../src/lib/order.js'

export const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 16px 6px 0;color:#6a645b;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:6px 0;color:#1b1916">${value}</td></tr>`

/** The order as an HTML table, used in emails and on the approval page. */
export function summaryHtml(o: PricedOrder): string {
  const dishes = `<table style="border-collapse:collapse;font-size:13px;width:100%">${o.lines
    .map(
      (l) =>
        `<tr><td style="padding:3px 12px 3px 0">${esc(dishName(l.slug))}<br><span style="color:#6a645b;font-size:12px">${esc(l.detail)}</span></td><td style="padding:3px 0;text-align:right;vertical-align:top;white-space:nowrap">${formatMoney(l.cents)}</td></tr>`,
    )
    .join('')}</table>`
  return `<table style="border-collapse:collapse;font-size:14px;line-height:1.5">
${row('Order', esc(o.id))}
${row('Started from', esc(o.baseName))}
${row('Dishes', dishes)}
${row('Guests', String(o.guests))}
${row('Event', `${esc(o.eventType)} on ${esc(o.eventDate)}`)}
${row('Service', esc(o.serviceStyle))}
${row('Location', esc(o.location))}
${o.notes ? row('Notes', esc(o.notes).split('\n').join('<br>')) : ''}
${row('Contact', `${esc(o.name)} · ${esc(o.email)} · ${esc(o.phone)}`)}
${row('Total', `<strong>${formatMoney(o.totalCents)}</strong>`)}
${row('Deposit', formatMoney(o.depositCents))}
${row('Balance', formatMoney(o.balanceCents))}
</table>`
}

export function emailLayout(heading: string, body: string): string {
  return `<div style="font-family:Georgia,serif;background:#faf7f1;padding:24px">
<div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e2d9c8;border-radius:12px;padding:28px;font-family:Arial,sans-serif;color:#2b2824">
<h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:0 0 16px;color:#1b1916">${esc(heading)}</h1>
${body}
<p style="margin-top:28px;font-size:12px;color:#6a645b">${esc(business.name)} · ${esc(business.address.line1)}, ${esc(business.address.line2)} · ${esc(business.phoneDisplay)}</p>
</div></div>`
}

export const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#1b1916;color:#faf7f1;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:13px;letter-spacing:.12em;text-transform:uppercase">${esc(label)}</a></p>`

/** A small standalone page (approval confirmation, errors). */
export function pageHtml(title: string, body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;background:#faf7f1;font-family:Arial,sans-serif;color:#2b2824"><div style="max-width:620px;margin:40px auto;padding:0 20px">
<div style="background:#fff;border:1px solid #e2d9c8;border-radius:14px;padding:28px"><h1 style="font-family:Georgia,serif;font-weight:400;margin:0 0 16px">${esc(title)}</h1>${body}</div></div></body></html>`
}
