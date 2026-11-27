import type { LucideIcon } from 'lucide-react'

interface Props {
  icon: LucideIcon
  size?: number
  className?: string
}

/**
 * Line icon inside a thin ring. Inside a <SectionReveal>, the ring draws itself and the glyph
 * settles in when it scrolls into view; on hover the glyph lifts slightly.
 */
export function MotionIcon({ icon: Icon, size = 64, className = '' }: Props) {
  return (
    <span
      data-motion-icon
      className={`group/icon relative inline-grid place-items-center text-gold-deep ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90">
        <circle
          cx="32"
          cy="32"
          r="31"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="0.75"
          pathLength={1}
          strokeDasharray="1"
        />
      </svg>
      <span
        data-glyph
        className="transition-transform duration-500 ease-(--ease-soft) group-hover/icon:-translate-y-0.5"
      >
        <Icon size={size * 0.36} strokeWidth={1.1} />
      </span>
    </span>
  )
}
