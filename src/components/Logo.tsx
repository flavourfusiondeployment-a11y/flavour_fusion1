/** Brand logo image sourced from flavorfusionny.com. */
export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <img
      src="/logo.png"
      alt="Flavor Fusion — Grill · Curry · Wok"
      width={120}
      height={74}
      className={`h-12 w-auto object-contain${tone === 'light' ? ' brightness-0 invert' : ''}`}
    />
  )
}
