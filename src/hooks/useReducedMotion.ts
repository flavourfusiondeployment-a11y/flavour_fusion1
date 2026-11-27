import { forceFullMotion, REDUCED_MOTION_QUERY } from '../lib/gsap'
import { useMediaQuery } from './useMediaQuery'

export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY) && !forceFullMotion
}
