import { Mail, MapPin, Phone } from 'lucide-react'
import { business } from '../data/business'
import { cateringMenu } from '../data/cateringMenu'
import { photos } from '../data/images'
import { Img } from './Img'
import { SectionReveal } from './SectionReveal'

const STATS = [
  { value: '2003', label: 'Founded' },
  { value: '2', label: 'Cuisines' },
  { value: String(cateringMenu.length), label: 'Dishes' },
  { value: `${business.cateringMinimumGuests}+`, label: 'Min. Guests' },
]

const VALUES = [
  { title: 'Quality', desc: 'Fresh ingredients and consistent taste in every dish we serve.' },
  { title: 'Creativity', desc: 'Menus shaped around your event, your guests and your occasion.' },
  { title: 'Authenticity', desc: 'Traditional Indian and Indo-Chinese recipes, made with care.' },
]

export function AboutSection() {
  return (
    <SectionReveal id="about" aria-labelledby="about-title" className="py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">

        {/* ── Eyebrow + heading ── */}
        <div data-reveal className="mb-14 text-center">
          <p className="eyebrow">Discover Flavor Fusion</p>
          <h2
            id="about-title"
            className="display mx-auto mt-4 max-w-2xl text-[2.4rem] sm:text-5xl lg:text-[3.5rem]"
          >
            Unveiling the Essence of{' '}
            <em className="text-gold-deep">Flavor Fusion</em>
          </h2>
        </div>

        {/* ── Main grid: LEFT photo col + RIGHT content col ── */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">

          {/* ════ LEFT COLUMN ════ */}
          <div className="flex flex-col gap-6 lg:col-span-5">

            {/* Photo */}
            <div data-reveal-mask className="aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-sand shadow-xl">
              <Img
                photo={photos.plating}
                width={1000}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Stats row under photo */}
            <div data-reveal className="grid grid-cols-4 divide-x divide-line overflow-hidden rounded-2xl border border-line bg-white/70 shadow-sm">
              {STATS.map((s) => (
                <div key={s.label} className="flex flex-col items-center px-3 py-5 text-center">
                  <span className="font-serif text-2xl text-gold-deep leading-none">{s.value}</span>
                  <span className="mt-1.5 text-[0.6rem] font-medium uppercase tracking-[0.16em] text-muted leading-tight">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Journey card */}
            <div data-reveal className="rounded-2xl border border-line bg-white/60 p-6">
              <p className="eyebrow mb-2">Journey Through Time</p>
              <h3 className="font-serif text-xl text-ink mb-3">Tracing Our Flavorful Heritage</h3>
              <p className="text-sm leading-relaxed text-muted">
                Founded in 2003, Flavor Fusion has evolved from a humble eatery to a renowned culinary gem. Our commitment to innovation and culinary excellence has defined our journey, earning us a loyal following across Indian and Indo-Chinese cuisine.
              </p>
            </div>
          </div>

          {/* ════ RIGHT COLUMN ════ */}
          <div className="flex flex-col gap-6 lg:col-span-7">

            {/* Pull quote */}
            <div data-reveal className="rounded-2xl border border-gold/30 bg-gold/5 p-7">
              <p className="font-serif text-xl text-ink leading-snug md:text-2xl">
                "We merge traditional Indian recipes with contemporary flair, delivering exceptional taste experiences."
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Our dedication to quality and authenticity has garnered praise from patrons, setting us apart as a unique culinary destination that excites the senses and satisfies discerning palates.
              </p>
            </div>

            {/* Mission + Values side by side */}
            <div data-reveal className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-white/60 p-6">
                <p className="eyebrow mb-3">Our Mission</p>
                <p className="text-sm leading-relaxed text-muted">
                  To craft exceptional dishes that ignite the senses, blending diverse flavors to create memorable dining experiences — a harmonious fusion of tradition and innovation.
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white/60 p-6">
                <p className="eyebrow mb-3">Core Values</p>
                <ul className="space-y-3">
                  {VALUES.map((v) => (
                    <li key={v.title} className="flex gap-2.5">
                      <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold-deep" />
                      <p className="text-sm text-muted">
                        <span className="font-semibold text-ink">{v.title}. </span>
                        {v.desc}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ── Contact block ── */}
            <div data-reveal className="overflow-hidden rounded-2xl bg-ink text-ivory">
              <div className="px-7 pt-6 pb-3">
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.22em] text-gold-deep">
                  Get in Touch
                </p>
                <h3 className="mt-1 font-serif text-2xl">Visit or Contact Us</h3>
              </div>

              <div className="grid divide-y divide-white/10 sm:divide-x sm:divide-y-0 sm:grid-cols-3">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(business.address.line1 + ', ' + business.address.line2)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 px-6 py-5 transition-colors hover:bg-white/5"
                >
                  <MapPin size={16} className="mt-0.5 shrink-0 text-gold-deep" />
                  <div>
                    <p className="text-[0.6rem] font-medium uppercase tracking-widest text-ivory/40 mb-1">Address</p>
                    <p className="text-sm leading-snug text-ivory/90">
                      {business.address.line1}<br />{business.address.line2}
                    </p>
                  </div>
                </a>

                <a
                  href={business.phoneHref}
                  className="flex items-start gap-3 px-6 py-5 transition-colors hover:bg-white/5"
                >
                  <Phone size={16} className="mt-0.5 shrink-0 text-gold-deep" />
                  <div>
                    <p className="text-[0.6rem] font-medium uppercase tracking-widest text-ivory/40 mb-1">Phone</p>
                    <p className="text-sm text-ivory/90">{business.phoneDisplay}</p>
                  </div>
                </a>

                <a
                  href={`mailto:${business.email}`}
                  className="flex items-start gap-3 px-6 py-5 transition-colors hover:bg-white/5"
                >
                  <Mail size={16} className="mt-0.5 shrink-0 text-gold-deep" />
                  <div>
                    <p className="text-[0.6rem] font-medium uppercase tracking-widest text-ivory/40 mb-1">Email</p>
                    <p className="text-sm break-all text-ivory/90">{business.email}</p>
                  </div>
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </SectionReveal>
  )
}
