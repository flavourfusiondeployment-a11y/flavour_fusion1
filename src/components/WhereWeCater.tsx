import { useState } from 'react'
import { Home, Map as MapIcon, MapPin } from 'lucide-react'
import { business } from '../data/business'
import { LOCAL_TOWNS } from '../data/locations'
import { SectionReveal } from './SectionReveal'
import { ServiceMap, type MapView } from './ServiceMap'

const VIEWS: { id: MapView; label: string; icon: typeof MapIcon }[] = [
  { id: 'region', label: 'Our Region', icon: MapIcon },
  { id: 'local', label: 'Around Our Kitchen', icon: Home },
]

export function WhereWeCater() {
  const [view, setView] = useState<MapView>('region')

  return (
    <SectionReveal id="locations" aria-labelledby="locations-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p data-reveal className="eyebrow">
              Coverage
            </p>
            <h2 id="locations-title" data-reveal className="display mt-5 text-[2.4rem] sm:text-5xl">
              Where <em className="text-gold-deep">We Cater.</em>
            </h2>
            <p data-reveal className="mt-6 max-w-sm leading-relaxed text-muted">
              Our kitchen is in {business.address.line2.split(',')[0]}, New York. We cater events across{' '}
              {business.coverageStates.length} states — zoom in to see the neighbourhoods closest to us.
            </p>

            <div data-reveal role="group" aria-label="Map view" className="mt-8 inline-flex rounded-full border border-line bg-white/70 p-1">
              {VIEWS.map((v) => {
                const on = view === v.id
                const Icon = v.icon
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setView(v.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm transition-colors duration-300 ${
                      on ? 'bg-ink text-ivory' : 'text-charcoal hover:text-ink'
                    }`}
                  >
                    <Icon size={15} strokeWidth={1.5} aria-hidden="true" /> {v.label}
                  </button>
                )
              })}
            </div>

            <div data-reveal className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h3 className="text-[0.64rem] font-medium uppercase tracking-[0.22em] text-olive">States we serve</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {business.coverageStates.map((s) => (
                    <li key={s} className="rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-sm text-ink">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[0.64rem] font-medium uppercase tracking-[0.22em] text-olive">Closest to our kitchen</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {LOCAL_TOWNS.map((t) => (
                    <li key={t.name} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-sm text-ink">
                      <MapPin size={13} strokeWidth={1.5} className="text-gold-deep" aria-hidden="true" />
                      {t.name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div data-reveal className="lg:col-span-8">
            <div className="relative h-[26rem] overflow-hidden rounded-[1.75rem] border border-line shadow-[0_40px_80px_-50px_rgb(27_25_22/0.5)] md:h-[34rem]">
              <ServiceMap view={view} />
            </div>
          </div>
        </div>
      </div>
    </SectionReveal>
  )
}
