import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useScrollScrubVideo } from '../hooks/useScrollScrubVideo'

const VIDEO_DESKTOP = '/videos/fusion-flavour-flow.mp4'
const VIDEO_MOBILE = '/videos/fusion-flavour-flow-mobile.mp4'
const POSTER = '/images/hero-poster.jpg'

/**
 * The closing scene bookends the film: the same silver cloche from the opening frame returns,
 * and its lid lifts — smoke and all — as the visitor scrolls in. "Your turn."
 * Uses the hero's own footage (first ~2.3s), loaded only when the section approaches.
 */
export function FinalCTA() {
  const rootRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [near, setNear] = useState(false)

  // Start loading the clip a screen or two before it is needed.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const status = useScrollScrubVideo({
    sectionRef: frameRef,
    videoRef,
    src: isMobile ? VIDEO_MOBILE : VIDEO_DESKTOP,
    enabled: near,
    start: 'top 85%',
    end: 'center 45%',
    fromTime: 0,
    toTime: 2.3,
  })

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-cta-frame]',
        { clipPath: 'inset(8% 5% 8% 5% round 40px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 32px)',
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top 85%', end: 'top 20%', scrub: 0.8 },
        },
      )
      gsap.from('[data-cta-copy] > *', {
        autoAlpha: 0,
        y: 30,
        stagger: 0.12,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 55%', once: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={rootRef} aria-labelledby="final-cta-title" className="px-3 pb-6 pt-10 sm:px-5 md:px-10 md:pb-10">
      <div
        ref={frameRef}
        data-cta-frame
        className="relative mx-auto flex min-h-[86svh] max-w-[100rem] flex-col overflow-hidden rounded-[2rem] bg-white md:min-h-[80svh] md:flex-row md:items-center"
      >
        {/* The cloche returns */}
        <div className="relative h-[46svh] w-full md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[66%]">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            tabIndex={-1}
          />
          <img
            src={POSTER}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              status === 'ready' ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {/* feather the film into the copy side */}
          <div className="absolute inset-y-0 left-0 hidden w-1/3 bg-linear-to-r from-white to-white/0 md:block" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-white to-white/0 md:hidden" aria-hidden="true" />
        </div>

        <div data-cta-copy className="relative w-full px-6 pb-14 pt-2 md:max-w-xl md:py-24 md:pl-[max(48px,6vw)]">
          <p className="eyebrow">Your turn</p>
          <h2 id="final-cta-title" className="display mt-5 text-5xl sm:text-6xl lg:text-[5.2rem]">
            Let’s Make It <em className="text-gold-deep">Memorable.</em>
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-charcoal/80 md:text-lg">
            Beautiful arrangements. Thoughtful service. A celebration designed around you.
          </p>
          <a href="#quote" className="btn btn-primary mt-10">
            Plan Your Event <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
