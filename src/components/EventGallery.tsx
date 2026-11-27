import { useCallback, useState } from 'react'
import { Expand } from 'lucide-react'
import { photos } from '../data/images'
import { Img } from './Img'
import { Lightbox } from './Lightbox'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

const ITEMS = [
  { photo: photos.banquetHall, caption: 'Indoor banquet', aspect: 'aspect-[4/5]' },
  { photo: photos.wedding, caption: 'Garden ceremony florals', aspect: 'aspect-[4/3]' },
  { photo: photos.diningHands, caption: 'Private dining', aspect: 'aspect-[3/4]' },
  { photo: photos.buffetLine, caption: 'Buffet presentation', aspect: 'aspect-square' },
  { photo: photos.tableFlorals, caption: 'Table styling', aspect: 'aspect-[4/5]' },
  { photo: photos.corporate, caption: 'Corporate setting', aspect: 'aspect-[4/3]' },
  { photo: photos.desserts, caption: 'Dessert display', aspect: 'aspect-[3/4]' },
  { photo: photos.sharedTable, caption: 'Shared plates', aspect: 'aspect-[4/3]' },
  { photo: photos.specialEvent, caption: 'Outdoor terrace dining', aspect: 'aspect-[4/5]' },
  { photo: photos.toast, caption: 'A toast to the hosts', aspect: 'aspect-[4/3]' },
  { photo: photos.platedDish, caption: 'Plated service', aspect: 'aspect-square' },
  { photo: photos.florals, caption: 'Floral details', aspect: 'aspect-[3/4]' },
]

export function EventGallery() {
  const [index, setIndex] = useState<number | null>(null)
  const close = useCallback(() => setIndex(null), [])

  return (
    <SectionReveal id="gallery" aria-labelledby="gallery-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="gallery-title"
            eyebrow="Event Gallery"
            title={
              <>
                A Glimpse Into the <em className="text-gold-deep">Experiences We Create.</em>
              </>
            }
          />
          <p data-reveal className="max-w-xs text-xs leading-relaxed text-muted">
            Representative imagery shown while Fusion Flavour event photography is being prepared.
          </p>
        </div>

        <ul className="mt-14 columns-2 gap-3 md:mt-20 md:columns-3 md:gap-5 lg:columns-4">
          {ITEMS.map((item, i) => (
            <li key={item.caption} data-reveal className="mb-3 break-inside-avoid md:mb-5">
              <button
                type="button"
                onClick={() => setIndex(i)}
                className="group relative block w-full overflow-hidden rounded-2xl bg-sand text-left"
                aria-label={`Open image: ${item.caption}`}
              >
                <div className={item.aspect}>
                  <Img
                    photo={item.photo}
                    width={700}
                    sizes="(min-width: 1024px) 24vw, (min-width: 768px) 32vw, 50vw"
                    className="transition-transform duration-[1.4s] ease-(--ease-soft) group-hover:scale-[1.06]"
                  />
                </div>
                <span className="absolute inset-0 flex items-end justify-between bg-linear-to-t from-ink/60 to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="text-[0.66rem] uppercase tracking-[0.2em] text-ivory">{item.caption}</span>
                  <Expand size={16} strokeWidth={1.4} className="text-ivory" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Lightbox items={ITEMS} index={index} onClose={close} onIndex={setIndex} />
    </SectionReveal>
  )
}
