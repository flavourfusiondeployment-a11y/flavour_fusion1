import { useLayoutEffect, useRef } from 'react'
import { ChefHat, Flower2, HandPlatter, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { photos, type Photo } from '../data/images'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap'
import { Img } from './Img'
import { MotionIcon } from './MotionIcon'
import { SectionHeading } from './SectionHeading'
import { SectionReveal } from './SectionReveal'

interface Step {
  title: string
  copy: string
  photo: Photo
  icon: LucideIcon
}

const STEPS: Step[] = [
  {
    title: 'Thoughtful Preparation',
    copy: 'Every detail contributes to a polished presentation — it begins in the kitchen, long before the first guest arrives.',
    photo: photos.prep,
    icon: ChefHat,
  },
  {
    title: 'Beautiful Presentation',
    copy: 'Catering arrangements designed to complement the occasion, from serving stations to the final garnish.',
    photo: photos.buffetLine,
    icon: UtensilsCrossed,
  },
  {
    title: 'Considered Details',
    copy: 'Linen, glassware and florals arranged so the table feels as considered as the menu.',
    photo: photos.tableFlorals,
    icon: Flower2,
  },
  {
    title: 'Professional Service',
    copy: 'With full-service catering, on-site staff handle setup, buffet or plated service and breakdown — a coordinated experience from setup through service.',
    photo: photos.longTable,
    icon: HandPlatter,
  },
]

export function SignatureExperience() {
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const frames = gsap.utils.toArray<HTMLElement>('[data-exp-frame]', root)
      const steps = gsap.utils.toArray<HTMLElement>('[data-exp-step]', root)
      const counter = root.querySelector<HTMLElement>('[data-exp-counter]')
      gsap.set(frames, { autoAlpha: 0, clipPath: 'inset(0% 0% 100% 0%)' })
      gsap.set(frames[0], { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)' })

      let active = 0
      const show = (i: number) => {
        if (i === active) return
        const down = i > active
        const incoming = frames[i]
        gsap.set(incoming, { zIndex: 2, autoAlpha: 1 })
        gsap.set(frames[active], { zIndex: 1 })
        gsap.fromTo(
          incoming,
          { clipPath: down ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', overwrite: true },
        )
        gsap.fromTo(incoming.querySelector('img'), { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power3.out' })
        steps.forEach((s, j) => s.classList.toggle('is-active', j === i))
        if (counter) counter.textContent = String(i + 1).padStart(2, '0')
        active = i
      }
      steps.forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => show(i),
          onEnterBack: () => show(i),
        })
      })
      steps[0]?.classList.add('is-active')
    })
    return () => mm.revert()
  }, [])

  return (
    <SectionReveal id="experience" aria-labelledby="experience-title" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHeading
          id="experience-title"
          eyebrow="Our Signature Experience"
          title={
            <>
              More Than Food. <em className="text-gold-deep">An Entire Experience.</em>
            </>
          }
          intro="A professionally catered event is a sequence of small, careful decisions. Here is how ours come together."
        />

        <div ref={rootRef} className="mt-14 lg:mt-16 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Sticky visual (desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-[18vh] h-[64vh] overflow-hidden rounded-[1.5rem] bg-sand">
              {STEPS.map((s, i) => (
                <div key={s.title} data-exp-frame className="absolute inset-0" style={{ zIndex: i === 0 ? 1 : 0 }}>
                  <Img photo={s.photo} width={1400} sizes="45vw" />
                </div>
              ))}
              <div className="absolute bottom-6 left-6 z-10 flex items-baseline gap-2 rounded-full bg-white/85 px-4 py-2 font-serif text-ink backdrop-blur">
                <span data-exp-counter className="text-xl">
                  01
                </span>
                <span className="text-sm text-muted">/ {String(STEPS.length).padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          {/* Steps */}
          <ol className="space-y-16 lg:col-span-6 lg:space-y-0 lg:py-[14vh]">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                data-exp-step
                className="group/step flex flex-col justify-center lg:min-h-[36vh] lg:opacity-35 lg:transition-opacity lg:duration-700 lg:[&.is-active]:opacity-100"
              >
                <div data-reveal-mask className="mb-8 aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-sand lg:hidden">
                  <Img photo={s.photo} width={900} sizes="100vw" />
                </div>
                <div data-reveal className="flex items-start gap-6">
                  <MotionIcon icon={s.icon} size={58} className="shrink-0" />
                  <div>
                    <p className="font-serif text-lg text-gold-deep">{String(i + 1).padStart(2, '0')}</p>
                    <h3 className="display mt-1 text-[2rem] md:text-[2.6rem]">{s.title}</h3>
                    <p className="mt-4 max-w-md leading-relaxed text-muted">{s.copy}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </SectionReveal>
  )
}
