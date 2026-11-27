import type { ReactNode } from 'react'

interface Props {
  id?: string
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({ id, eyebrow, title, intro, align = 'left', className = '' }: Props) {
  const center = align === 'center'
  return (
    <div className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      <p data-reveal className="eyebrow">
        {eyebrow}
      </p>
      <h2 id={id} data-reveal className="display mt-5 text-[2.5rem] sm:text-5xl lg:text-[4rem]">
        {title}
      </h2>
      {intro && (
        <p
          data-reveal
          className={`mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg ${center ? 'mx-auto' : ''}`}
        >
          {intro}
        </p>
      )}
    </div>
  )
}
