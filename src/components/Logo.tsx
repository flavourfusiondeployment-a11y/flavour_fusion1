/**
 * Typographic wordmark. No logo file was found in the project; replace the SVG mark with the
 * official Fusion Flavour logo (e.g. /public/images/logo.svg) when it is supplied.
 */
export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const ink = tone === 'dark' ? 'text-ink' : 'text-ivory'
  return (
    <span className={`flex items-center gap-3 ${ink}`}>
      <svg viewBox="0 0 40 40" className="hidden h-9 w-9 shrink-0 sm:block" aria-hidden="true">
        <circle cx="20" cy="20" r="18.5" fill="none" stroke="var(--color-gold)" strokeWidth="1" />
        <path d="M11 26.5c3.5-1.6 14.5-1.6 18 0" fill="none" stroke="var(--color-gold)" strokeWidth="1" />
        <text
          x="20"
          y="22.5"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize="13"
          fill="currentColor"
          letterSpacing="0.5"
        >
          FF
        </text>
      </svg>
      <span className="leading-none">
        <span className="block font-serif text-[1.2rem] sm:text-[1.35rem] tracking-[0.02em]">Fusion Flavour</span>
        <span className="mt-1 block text-[0.58rem] font-medium uppercase tracking-[0.34em] opacity-60">
          Catering
        </span>
      </span>
    </span>
  )
}
