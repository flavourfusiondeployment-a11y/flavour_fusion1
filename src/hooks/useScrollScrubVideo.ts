import { useEffect, useRef, useState, type RefObject } from 'react'
import { ScrollTrigger } from '../lib/gsap'

export type VideoStatus = 'idle' | 'loading' | 'ready' | 'error'

interface Options {
  /** The tall scroll container; its scroll range drives the video timeline. */
  sectionRef: RefObject<HTMLElement | null>
  videoRef: RefObject<HTMLVideoElement | null>
  src: string
  enabled: boolean
  /** Called inside the animation loop with the smoothed 0–1 progress. Must not set React state. */
  onProgress?: (progress: number) => void
  /** Called as the video file downloads (0–1). Must not set React state. */
  onLoadProgress?: (fraction: number) => void
  /** ScrollTrigger start/end. Defaults map the whole pinned section (the hero). */
  start?: string
  end?: string
  /** Portion of the video to scrub, in seconds. Defaults to the whole clip. */
  fromTime?: number
  toTime?: number
}

/** Lower = smoother/laggier. Per-frame easing factor at 60fps. */
const SMOOTHING = 0.14
const SEEK_EPSILON = 1 / 60

/**
 * Maps the scroll progress of a section to `video.currentTime`.
 *
 * scroll → ScrollTrigger progress (target) → eased progress (current) → currentTime
 *
 * The easing keeps direction changes seamless: the playhead always glides from wherever it is
 * toward the scroll position, so reversing never jumps or restarts. The video is fetched as a
 * blob so every seek is served from memory, and the source file is encoded all-intra
 * (every frame a keyframe) so seeks resolve in a single decode.
 */
export function useScrollScrubVideo({
  sectionRef,
  videoRef,
  src,
  enabled,
  onProgress,
  onLoadProgress,
  start = 'top top',
  end = 'bottom bottom',
  fromTime = 0,
  toTime,
}: Options): VideoStatus {
  const [status, setStatus] = useState<VideoStatus>('idle')

  // Keep callbacks in refs so the effect never re-subscribes on re-render.
  const onProgressRef = useRef(onProgress)
  const onLoadProgressRef = useRef(onLoadProgress)
  useEffect(() => {
    onProgressRef.current = onProgress
    onLoadProgressRef.current = onLoadProgress
  })

  // ---- Load the video ----
  useEffect(() => {
    const video = videoRef.current
    if (!enabled || !video) return

    const controller = new AbortController()
    let objectUrl: string | null = null
    setStatus('loading')

    const onReady = () => {
      setStatus('ready')
      // iOS Safari only paints seeks after the element has "played" once.
      const p = video.play()
      if (p) p.then(() => video.pause()).catch(() => {})
      ScrollTrigger.refresh()
    }
    const onError = () => setStatus('error')
    video.addEventListener('loadeddata', onReady, { once: true })
    video.addEventListener('error', onError)

    const loadDirectSource = () => {
      if (controller.signal.aborted) return
      video.preload = 'auto'
      video.src = src
      video.load()
    }

    ;(async () => {
      try {
        const res = await fetch(src, { signal: controller.signal })
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
        const total = Number(res.headers.get('content-length')) || 0
        const reader = res.body.getReader()
        const chunks: Uint8Array[] = []
        let received = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          chunks.push(value)
          received += value.length
          if (total) onLoadProgressRef.current?.(received / total)
        }
        const blob = new Blob(chunks as BlobPart[], { type: 'video/mp4' })
        objectUrl = URL.createObjectURL(blob)
        onLoadProgressRef.current?.(1)
        video.src = objectUrl
        video.load()
      } catch (err) {
        if ((err as Error).name !== 'AbortError') loadDirectSource()
      }
    })()

    return () => {
      controller.abort()
      video.removeEventListener('loadeddata', onReady)
      video.removeEventListener('error', onError)
      video.removeAttribute('src')
      video.load()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [enabled, src, videoRef])

  // ---- Scroll → time ----
  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!enabled || !section || !video) return

    let target = 0
    let current = -1 // force the first frame to render
    let rafId = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const k = 1 - Math.pow(1 - SMOOTHING, dt / 16.667)

      if (current < 0) current = target
      else current += (target - current) * k
      const settled = Math.abs(target - current) < 0.0004
      if (settled) current = target

      onProgressRef.current?.(current)

      const duration = video.duration
      if (Number.isFinite(duration) && duration > 0 && video.readyState >= 1) {
        // Stay a hair before the end: some browsers paint black on the exact final timestamp.
        const last = Math.max(0, duration - 0.05)
        const to = toTime === undefined ? last : Math.min(toTime, last)
        const t = fromTime + current * Math.max(0, to - fromTime)
        if (!video.seeking && Math.abs(video.currentTime - t) > SEEK_EPSILON / 2) {
          video.currentTime = t
        }
      }

      // Sleep when idle; ScrollTrigger wakes the loop on the next scroll.
      if (settled && !video.seeking) rafId = 0
      else rafId = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (!rafId) {
        last = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }

    const st = ScrollTrigger.create({
      trigger: section,
      start,
      end,
      onUpdate: (self) => {
        target = self.progress
        wake()
      },
      onRefresh: (self) => {
        target = self.progress
        wake()
      },
    })
    target = st.progress

    // Once the media can seek, render the frame for the current scroll position.
    const onMeta = () => wake()
    video.addEventListener('loadedmetadata', onMeta)
    video.addEventListener('seeked', onMeta)
    wake()

    return () => {
      cancelAnimationFrame(rafId)
      rafId = 0
      st.kill()
      video.removeEventListener('loadedmetadata', onMeta)
      video.removeEventListener('seeked', onMeta)
    }
  }, [enabled, sectionRef, videoRef, start, end, fromTime, toTime])

  return status
}
