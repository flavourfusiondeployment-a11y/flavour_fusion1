import { useId, type ReactNode } from 'react'

interface InputProps {
  id: string
  className: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

/** Labelled form control with an inline error. `children` receives the props to spread on the input. */
export function Field({
  label,
  error,
  hint,
  className = '',
  children,
}: {
  label: string
  error?: string
  hint?: string
  className?: string
  children: (p: InputProps) => ReactNode
}) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined,
        className: `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/40 ${
          error ? 'border-[#b0562f]' : 'border-line focus:border-ink'
        }`,
      })}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs text-[#9a4a2c]">
          {error}
        </p>
      )}
    </div>
  )
}
