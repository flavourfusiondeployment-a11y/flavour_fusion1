import { useCallback, useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useScrollScrubVideo } from '../hooks/useScrollScrubVideo'
import { CinematicOverlay } from './CinematicOverlay'
import { HeroProgress, type HeroProgressApi } from './HeroProgress'
import { ScrollVideo } from './ScrollVideo'

const VIDEO_DESKTOP = '/videos/fusion-flavour-flow.mp4'
const VIDEO_MOBILE = '/videos/fusion-flavour-flow-mobile.mp4'
const POSTER = '/images/hero-poster.jpg'

/**
 * Story beats, as fractions of the 8s Flow video (and therefore of hero scroll progress):
 *   0.00–0.18  closed cloche, still               → headline + CTAs
 *   0.18–0.40  lid lifts, smoke spills out         → "The Art of Presentation"
 *   0.40–0.52  smoke fills the frame to white
 *   0.52–0.75  buffet resolves out of the smoke    → "Crafted with Care"
 *   0.75–1.00  camera settles on the final buffet  → overlays clear, hero releases
 */
const BEATS = {
  introOut: 0.12,
  labelIn: 0.2,
  labelOut: 0.34,
  craftedIn: 0.64,
  craftedOut: 0.9,
}

/**
 * Subject positions measured from the source frames (fractions of the 1280×720 frame).
 * Everything outside these boxes is the film's white background.
 */
const FRAME = { w: 1280, h: 720 }
const CLOCHE = { left: 0.33, right: 0.75, cx: 0.54, cy: 0.62 }
const BUFFET = { left: 0.37 }

/**
 * Desktop composition, computed from where `object-fit: cover` actually places the subject:
 *  --shift      how far the opening frame is panned right so the cloche clears the headline
 *  --intro-w    headline column width, ending just short of the (panned) cloche
 *  --crafted-w  reveal-copy column width, ending just short of the buffet's left edge
 *  --intro-pt   top padding that centres the headline on the cloche vertically
 */
function layoutHero(section: HTMLElement) {
  const W = window.innerWidth
  const H = window.innerHeight
  const s = section.style
  if (W < 768) {
    ;['--shift', '--intro-w', '--crafted-w', '--intro-pt'].forEach((p) => s.removeProperty(p))
    return
  }
  const scale = Math.max(W / FRAME.w, H / FRAME.h)
  const dispW = FRAME.w * scale
  const dispH = FRAME.h * scale
  const x = (f: number) => (W - dispW) / 2 + f * dispW
  const y = (f: number) => (H - dispH) / 2 + f * dispH

  const gutter = Math.max(48, W * 0.06)
  const shift = Math.max(0, Math.min(W * 0.42 - x(CLOCHE.left), W - 32 - x(CLOCHE.right)))
  const introW = x(CLOCHE.left) + shift - 40
  const craftedW = x(BUFFET.left) - 32
  const pt = Math.max(96, 2 * y(CLOCHE.cy) - H)

  s.setProperty('--shift', `${shift}px`)
  s.setProperty('--intro-w', `${Math.max(introW, gutter + 300)}px`)
  s.setProperty('--crafted-w', `${Math.max(craftedW, gutter + 280)}px`)
  s.setProperty('--intro-pt', `${pt}px`)
}

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const loadBarRef = useRef<HTMLSpanElement>(null)
  const progressApi = useRef<HeroProgressApi | null>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  // The scrub follows the visitor's own scrolling (nothing moves by itself), so it stays on under
  // reduced motion; only the autonomous entrance animation is dropped.
  const reduced = useReducedMotion()
  const isMobile = useMediaQuery('(max-width: 767px)')

  const onProgress = useCallback((p: number) => {
    timelineRef.current?.progress(p)
    progressApi.current?.update(p)
  }, [])

  const onLoadProgress = useCallback((f: number) => {
    if (loadBarRef.current) loadBarRef.current.style.transform = `scaleX(${f})`
  }, [])

  const status = useScrollScrubVideo({
    sectionRef,
    videoRef,
    src: isMobile ? VIDEO_MOBILE : VIDEO_DESKTOP,
    enabled: true,
    onProgress,
    onLoadProgress,
  })

  // Keep copy aligned to the subject at every viewport size.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let raf = 0
    const run = () => layoutHero(section)
    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Overlay timeline: duration is exactly 1, so timeline.progress === scroll progress.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      tl.to('[data-hero="cue"]', { autoAlpha: 0, duration: 0.04 }, 0.01)
        .to('[data-hero="intro"]', { autoAlpha: 0, y: -48, duration: 0.11 }, BEATS.introOut)
        .fromTo('[data-hero="label"]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.06 }, BEATS.labelIn)
        .to('[data-hero="label"]', { autoAlpha: 0, y: -24, duration: 0.06 }, BEATS.labelOut)
        .fromTo(
          '[data-hero="crafted"]',
          { autoAlpha: 0, y: 48 },
          { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power1.out' },
          BEATS.craftedIn,
        )
        .to('[data-hero="crafted"]', { autoAlpha: 0, y: -32, duration: 0.08, ease: 'power1.in' }, BEATS.craftedOut)

      // Desktop: pan the opening frame back from its offset (--shift) to the film's own framing while
      // the lid lifts, so the buffet resolves exactly as filmed.
      tl.fromTo(sectionRef.current, { '--pan': 1 }, { '--pan': 0, duration: 0.28, ease: 'power1.inOut' }, BEATS.introOut)

      // Portrait crop: follow the subject from the centred cloche to the right-weighted buffet.
      if (isMobile && videoRef.current) {
        tl.fromTo(videoRef.current, { objectPosition: '50% 50%' }, { objectPosition: '68% 50%', duration: 0.3 }, 0.5)
      }
      // Final beat: the bottom of the frame dissolves into white so the film hands over to the page
      // without a hard edge.
      tl.fromTo('[data-hero="dissolve"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, ease: 'power1.in' }, 0.92)
      tl.set({}, {}, 1)
      timelineRef.current = tl

      // Entrance for the opening copy (independent of scroll; skipped for reduced motion).
      if (!reduced) {
        gsap.from('[data-intro-item]', {
        autoAlpha: 0,
        y: 28,
        duration: 1.2,
        ease: 'power3.out',
        stagger: 0.12,
        delay: 0.25,
        })
      }
    }, sectionRef)
    return () => {
      timelineRef.current = null
      ctx.revert()
    }
  }, [isMobile, reduced])

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Fusion Flavour — the art of catering"
      className="relative bg-white"
      style={{ height: isMobile ? '360svh' : '440vh' }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <ScrollVideo
          videoRef={videoRef}
          loadBarRef={loadBarRef}
          poster={POSTER}
          status={status}
          className="inset-x-0 bottom-0 h-[56%] md:inset-0 md:h-full"
          style={{ translate: 'calc(var(--pan, 1) * var(--shift, 0px)) 0' }}
        />
        {/* Mobile: soft white veil so copy above the video stays legible (the film's own background is white). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[44%] h-[18%] bg-linear-to-b from-white via-white/70 to-transparent md:hidden"
        />
        <div
          data-hero="dissolve"
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-x-0 bottom-0 h-[42%] bg-linear-to-b from-white/0 via-white/75 to-white"
        />
        <CinematicOverlay />
        <HeroProgress apiRef={progressApi} />
      </div>
    </section>
  )
}
