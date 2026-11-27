import { ArrowRight } from 'lucide-react'

/**
 * Text layers for the cinematic hero. Each layer is tagged with `data-hero` and animated by the
 * hero's scroll timeline, so all copy stays locked to the same progress value as the video.
 *
 * Layout: on desktop the copy sits in the left third, clear of the centred cloche and the
 * right-weighted buffet. On mobile the video occupies the lower ~60% and copy sits above it.
 */
export function CinematicOverlay() {
  return (
    <>
      {/* Phase 01 — first impression */}
      <div
        data-hero="intro"
        className="absolute inset-x-0 top-0 z-10 px-6 pt-28 md:inset-y-0 md:right-auto md:flex md:w-(--intro-w) md:max-w-[min(42rem,var(--intro-w))] md:items-center md:pl-[max(48px,6vw)] md:pr-0 md:pt-(--intro-pt)"
      >
        <div>
          <p data-intro-item className="eyebrow">
            The Art of Catering
          </p>
          <h1
            data-intro-item
            className="display mt-4 text-[clamp(2rem,9vw,2.6rem)] sm:text-5xl md:mt-6 md:text-[clamp(2.2rem,3.6vw,4rem)]"
          >
            Every Gathering Deserves Something <em className="text-gold-deep">Extraordinary.</em>
          </h1>
          <p data-intro-item className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-muted md:mt-6 md:text-base">
            Beautifully presented catering, thoughtful service, and memorable experiences for every occasion.
          </p>
          <div data-intro-item className="mt-6 flex flex-wrap gap-3 md:mt-9">
            <a href="#services" className="btn btn-primary">
              Explore Our Catering <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a href="#quote" className="btn btn-ghost">
              Plan Your Event
            </a>
          </div>
        </div>
      </div>

      {/* Phase 02 — details label */}
      <div
        data-hero="label"
        className="invisible absolute inset-x-0 top-[26%] z-10 px-6 text-center md:top-[14%]"
        aria-hidden="true"
      >
        <p className="eyebrow md:tracking-[0.42em]">The Art of Presentation</p>
        <span className="mx-auto mt-4 block h-10 w-px bg-gold/60" />
      </div>

      {/* Phase 05 — reveal copy */}
      <div
        data-hero="crafted"
        className="invisible absolute inset-x-0 top-0 z-10 px-6 pt-28 md:right-auto md:top-[16%] md:w-(--crafted-w) md:max-w-[min(34rem,var(--crafted-w))] md:pl-[max(48px,6vw)] md:pt-0"
      >
        <p className="eyebrow">Fusion Flavour</p>
        <h2 className="display mt-4 text-[clamp(1.85rem,8vw,2.4rem)] sm:text-5xl md:text-[clamp(2.4rem,3.4vw,3.6rem)]">
          Crafted with Care. <em className="text-gold-deep">Presented Beautifully.</em>
        </h2>
        <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-muted md:text-base">
          Every detail contributes to an experience worth remembering.
        </p>
      </div>

      {/* Scroll cue */}
      <div
        data-hero="cue"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
        aria-hidden="true"
      >
        <span className="text-[0.62rem] uppercase tracking-[0.34em] text-muted">Scroll to unveil</span>
        <span className="relative block h-12 w-px overflow-hidden bg-ink/10">
          <span className="scroll-cue-line absolute inset-0 bg-ink/60" />
        </span>
      </div>
    </>
  )
}
