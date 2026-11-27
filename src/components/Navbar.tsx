import { useEffect, useRef, useState, type Ref } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { whatsappHref } from '../data/business'
import { Logo } from './Logo'
import { WhatsAppIcon } from './SocialIcons'

export const NAV_LINKS = [
  { href: '#hero', label: 'Home' },
  { href: '#services', label: 'Occasions' },
  { href: '/menu', label: 'Menu' },
  { href: '#experience', label: 'Experience' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#locations', label: 'Locations' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
] as const

type NavState = 'intro' | 'cinema' | 'peek' | 'solid'

/**
 * Floating navigation. Its visual state follows the hero:
 *  intro  – translucent over the opening frame
 *  cinema – tucked away while the camera moves through the cloche and smoke
 *  peek   – brought back whenever the visitor scrolls upward mid-film
 *  solid  – white bar once the content sections begin
 * State is written to a data attribute so scrolling never re-renders React.
 */
export function Navbar() {
  const shellRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    let lastY = window.scrollY
    let state: NavState | null = null
    let raf = 0

    const compute = () => {
      raf = 0
      const y = window.scrollY
      const dir = y < lastY ? -1 : y > lastY ? 1 : 0
      lastY = y
      const hero = document.getElementById('hero')
      const range = hero ? hero.offsetHeight - window.innerHeight : 0
      const p = range > 0 ? y / range : y > 8 ? 1 : 0

      let next: NavState
      if (p >= 0.985) next = 'solid'
      else if (p < 0.08) next = 'intro'
      else if (dir < 0 || (dir === 0 && state === 'peek')) next = 'peek'
      else next = 'cinema'

      if (next !== state && shellRef.current) {
        state = next
        shellRef.current.dataset.state = next
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute)
    }
    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Mobile menu: lock scroll, focus first link, close on Escape.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (shellRef.current) shellRef.current.dataset.state = 'solid'
    firstLinkRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <div
        ref={shellRef}
        data-state="intro"
        className="nav-shell mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border py-2.5 pl-5 pr-2.5 backdrop-blur-md md:pl-7"
      >
        <a href="#hero" aria-label="Fusion Flavour — home" className="shrink-0">
          <Logo />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-7">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                {l.href.startsWith('/') ? (
                  <Link
                    to={l.href}
                    className="relative py-2 text-[0.8rem] tracking-[0.04em] text-charcoal transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:text-ink hover:after:scale-x-100"
                  >
                    {l.label}
                  </Link>
                ) : (
                  <a
                    href={l.href}
                    className="relative py-2 text-[0.8rem] tracking-[0.04em] text-charcoal transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:text-ink hover:after:scale-x-100"
                  >
                    {l.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noreferrer"
            aria-label="Connect with us on WhatsApp"
            className="hidden h-10 w-10 place-items-center rounded-full border border-ink/10 text-olive transition-colors hover:border-olive hover:bg-olive hover:text-ivory sm:grid"
          >
            <WhatsAppIcon size={18} />
          </a>
          <a href="#quote" className="btn btn-primary min-h-10 px-4 text-[0.68rem] md:min-h-11 md:px-6 md:text-[0.72rem]">
            <span className="sm:hidden">Quote</span>
            <span className="hidden sm:inline">Request a Quote</span>
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-ink/5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} strokeWidth={1.4} /> : <Menu size={20} strokeWidth={1.4} />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-0 -z-10 bg-ivory transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <nav aria-label="Mobile" className="flex h-full flex-col justify-center px-8">
          <ul className="space-y-1">
            {NAV_LINKS.map((l, i) => (
              <li key={l.href}>
                {l.href.startsWith('/') ? (
                  <Link
                    ref={i === 0 ? (firstLinkRef as Ref<HTMLAnchorElement>) : undefined}
                    to={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-2 font-serif text-4xl text-ink"
                  >
                    {l.label}
                  </Link>
                ) : (
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-2 font-serif text-4xl text-ink"
                  >
                    {l.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <a href="#quote" onClick={() => setOpen(false)} className="btn btn-primary mt-10 self-start">
            Request a Quote
          </a>
        </nav>
      </div>
    </header>
  )
}
