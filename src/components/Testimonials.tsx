import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

interface Testimonial {
  quote: string
  name: string
  event?: string
}

/**
 * Add only verified testimonials that the client has permission to publish.
 * While this list is empty the section is not rendered.
 */
const TESTIMONIALS: Testimonial[] = []

export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null
  return (
    <SectionReveal id="testimonials" aria-labelledby="testimonials-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHeading
          id="testimonials-title"
          align="center"
          eyebrow="Kind Words"
          title={
            <>
              Celebrations <em className="text-gold-deep">Worth Remembering.</em>
            </>
          }
        />
        <ul className="mt-16 grid gap-10 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <li key={t.name} data-reveal>
              <figure>
                <blockquote className="font-serif text-2xl leading-snug text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-xs uppercase tracking-[0.22em] text-muted">
                  {t.name}
                  {t.event && <span className="text-gold-deep"> · {t.event}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </SectionReveal>
  )
}
