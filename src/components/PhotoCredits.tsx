import { photoCredits } from '../data/photoCredits'

/**
 * Credits for photos whose licence asks for attribution (Creative Commons BY / BY-SA). Photos that
 * are public domain or CC0 need no credit and are not listed here.
 */
export function PhotoCredits() {
  const credits = photoCredits.filter((c) => c.requiresCredit)
  if (credits.length === 0) return null

  return (
    <section aria-labelledby="photo-credits-title" className="px-5 pb-16 md:px-10">
      <div className="mx-auto max-w-7xl border-t border-line pt-8">
        <details className="group text-sm text-muted">
          <summary
            id="photo-credits-title"
            className="cursor-pointer select-none text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink marker:text-gold-deep"
          >
            Photo credits
          </summary>
          <p className="mt-4 max-w-2xl leading-relaxed">
            Some dish photos are shared under Creative Commons licences. Thank you to the photographers. Photos are
            resized for this site.
          </p>
          <ul className="mt-4 grid gap-x-8 gap-y-2 md:grid-cols-2">
            {credits.map((c) => (
              <li key={c.slug} className="leading-relaxed">
                <span className="text-charcoal">{c.dish}</span>: photo by {c.author},{' '}
                <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                  {c.license}
                </a>
                ,{' '}
                <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                  source
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}
