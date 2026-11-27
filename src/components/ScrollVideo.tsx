import type { CSSProperties, RefObject } from 'react'
import type { VideoStatus } from '../hooks/useScrollScrubVideo'

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>
  loadBarRef: RefObject<HTMLSpanElement | null>
  poster: string
  status: VideoStatus
  className?: string
  style?: CSSProperties
}

/**
 * The scrubbed video plus its poster and loading line. The poster stays on top until the first
 * frame is decoded, and remains as the fallback if the video fails.
 */
export function ScrollVideo({ videoRef, loadBarRef, poster, status, className = '', style }: Props) {
  const ready = status === 'ready'
  return (
    <div className={`absolute overflow-hidden bg-white ${className}`} style={style}>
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
        src={poster}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        data-hero-poster
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          ready ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <span
        className={`absolute inset-x-0 bottom-0 h-px bg-ink/5 transition-opacity duration-700 ${
          status === 'loading' ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <span ref={loadBarRef} className="block h-full w-full origin-left scale-x-0 bg-gold transition-transform duration-300" />
      </span>
      {status === 'loading' && <span className="sr-only">Loading the Fusion Flavour film</span>}
    </div>
  )
}
