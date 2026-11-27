import { Clock3, Leaf, MapPinned, NotebookPen, UsersRound } from 'lucide-react'
import { business } from '../data/business'
import { MotionIcon } from './MotionIcon'
import { SectionReveal } from './SectionReveal'

/**
 * Mirrors the reference "Why choose us" points. Figures from the reference (e.g. guest counts
 * served) are left out until the client confirms them.
 */
const POINTS = [
  { icon: Leaf, title: 'Quality Food', copy: 'Fresh ingredients and consistent taste, every time.' },
  { icon: NotebookPen, title: 'Customised Menus', copy: 'Menus designed around your event and your guests.' },
  {
    icon: UsersRound,
    title: 'Bulk Specialists',
    copy: `Catering from gatherings of ${business.cateringMinimumGuests} guests through large-scale events.`,
  },
  { icon: Clock3, title: 'On-Time Service', copy: 'Reliable preparation, delivery and setup.' },
  {
    icon: MapPinned,
    title: 'Wide Coverage',
    copy: `Serving customers across ${business.coverageStates.length} states.`,
  },
]

export function WhyChooseUs() {
  return (
    <SectionReveal id="why" aria-labelledby="why-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p data-reveal className="eyebrow">
              Why Choose Us
            </p>
            <h2 id="why-title" data-reveal className="display mt-5 text-[2.4rem] sm:text-5xl">
              Built for bulk &amp; <em className="text-gold-deep">event catering.</em>
            </h2>
            <p data-reveal className="mt-6 max-w-sm leading-relaxed text-muted">
              {business.tagline} — one kitchen, a flavour for every guest, and a team that plans around your
              occasion.
            </p>
          </div>

          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {POINTS.map((p, i) => (
              <li key={p.title} data-reveal data-reveal-delay={i * 0.06} className="border-t border-line pt-6">
                <MotionIcon icon={p.icon} size={52} />
                <h3 className="mt-5 font-serif text-2xl text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionReveal>
  )
}
