import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

interface Props {
  as?: ElementType
  id?: string
  className?: string
  children: ReactNode
  'aria-labelledby'?: string
}

/**
 * Section wrapper that reveals its `[data-reveal]` descendants as they enter the viewport,
 * and unmasks `[data-reveal-mask]` images with a clip-path wipe. Content is fully visible
 * when reduced motion is requested or JavaScript animation is unavailable.
 */
export function SectionReveal({ as: Tag = 'section', children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]', root).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: 36,
          duration: 1.1,
          ease: 'power3.out',
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal-mask]', root).forEach((el) => {
        const img = el.querySelector('img')
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
        tl.fromTo(
          el,
          { clipPath: 'inset(12% 8% 12% 8%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut' },
        )
        if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0)
      })
      gsap.utils.toArray<HTMLElement>('[data-motion-icon]', root).forEach((el) => {
        const ring = el.querySelector('circle')
        const glyph = el.querySelector('[data-glyph]')
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
        if (ring) tl.fromTo(ring, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
        if (glyph) tl.from(glyph, { autoAlpha: 0, y: 8, rotate: -12, duration: 0.8, ease: 'back.out(2)' }, 0.5)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  )
}
