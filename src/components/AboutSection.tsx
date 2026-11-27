import { HandHeart, MapPin, Users } from 'lucide-react'
import { business, serviceStyles } from '../data/business'
import { photos } from '../data/images'
import { Img } from './Img'
import { MotionIcon } from './MotionIcon'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

/**
 * Brand story. Only facts confirmed in existing material are used here (cuisine, location,
 * service area, service styles, catering minimum). Add the founders' story, history or any
 * milestones once the client supplies them — do not invent them.
 */
export function AboutSection() {
  return (
    <SectionReveal id="about" aria-labelledby="about-title" className="py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <div data-reveal-mask className="aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-sand">
            <Img photo={photos.plating} width={1000} sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-10">
          <SectionHeading
            id="about-title"
            eyebrow="About Fusion Flavour"
            title={
              <>
                A Passion for <em className="text-gold-deep">Bringing People Together.</em>
              </>
            }
          />
          <div data-reveal className="mt-8 max-w-xl space-y-5 text-base leading-relaxed text-muted md:text-lg">
            <p>
              Fusion Flavour is an {business.cuisine} caterer based in {business.address.line2.split(',')[0]}, New
              York. We believe a great occasion is about more than the menu: it is the way food is presented, the
              care taken in serving it, and the feeling of a room coming together around a shared table.
            </p>
            <p>
              Every menu starts from one of our cuisine collections and is shaped around your guests. Catering is
              available as {serviceStyles.map((s) => s.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')}.
            </p>
          </div>

          <ul className="mt-12 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
            <li data-reveal className="flex flex-col gap-4">
              <MotionIcon icon={HandHeart} size={52} />
              <div>
                <h3 className="font-serif text-xl text-ink">Hospitality first</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">Presentation and service treated with the same care as the cooking.</p>
              </div>
            </li>
            <li data-reveal data-reveal-delay="0.08" className="flex flex-col gap-4">
              <MotionIcon icon={MapPin} size={52} />
              <div>
                <h3 className="font-serif text-xl text-ink">Local to you</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">Serving {business.serviceAreas.slice(0, 4).join(', ')}, Queens and Long Island.</p>
              </div>
            </li>
            <li data-reveal data-reveal-delay="0.16" className="flex flex-col gap-4">
              <MotionIcon icon={Users} size={52} />
              <div>
                <h3 className="font-serif text-xl text-ink">Made for groups</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Catering for gatherings of {business.cateringMinimumGuests} guests and up.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </SectionReveal>
  )
}
