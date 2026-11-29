import type { CateringItem } from '../data/cateringMenu'
import { formatMoney } from '../lib/order'

/** A dish's prices as on the catering menu: one price per tray size, or a per-piece price. */
export function PriceList({ item, className = '' }: { item: CateringItem; className?: string }) {
  if (item.pricing.kind === 'piece') {
    return (
      <p className={`text-sm text-ink ${className}`}>
        <span className="font-medium text-gold-deep">{formatMoney(item.pricing.price * 100)}</span>
        <span className="text-muted"> per piece</span>
      </p>
    )
  }
  const { tiers } = item.pricing
  return (
    <div className={className}>
      <p className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-muted">Price by tray, serves</p>
      <dl className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}>
        {tiers.map((t) => (
          <div key={t.people} className="rounded-lg bg-cream/70 px-1 py-1.5 text-center" title={t.label ? `${t.label} tray` : undefined}>
            <dt className="text-[0.62rem] text-muted">{t.people} people</dt>
            <dd className="mt-0.5 text-sm font-medium text-gold-deep">{formatMoney(t.price * 100)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
