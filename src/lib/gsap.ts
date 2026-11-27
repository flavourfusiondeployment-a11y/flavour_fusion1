import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * `?motion=full` forces the full experience even when the OS asks for reduced motion
 * (useful for reviewing the site on machines with animation effects turned off).
 */
export const forceFullMotion =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('motion') === 'full'

export const prefersReducedMotion = () =>
  !forceFullMotion && typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches
