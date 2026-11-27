import { useEffect, useRef } from 'react'
import { whatsappHref } from '../data/business'
import { WhatsAppIcon } from './SocialIcons'

/**
 * Persistent quick actions that only appear once the cinematic hero has finished, so they never
 * sit over the film:
 *  - mobile: a bottom "Get Your Catering Quote" bar (hidden while the quote wizard is on screen)
 *  - desktop: a floating WhatsApp button
 * Visibility is toggled with a data attribute; no React re-renders on scroll.
 */
export function StickyActions() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let raf = 0
    const update = () => {
      raf = 0
      const hero = document.getElementById('hero')
      const quote = document.getElementById('quote')
      const pastHero = hero ? hero.getBoundingClientRect().bottom < window.innerHeight * 0.5 : true
      let quoteVisible = false
      if (quote) {
        const r = quote.getBoundingClientRect()
        quoteVisible = r.top < window.innerHeight * 0.8 && r.bottom > window.innerHeight * 0.2
      }
      root.dataset.show = String(pastHero)
      root.dataset.quote = String(quoteVisible)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={rootRef} data-show="false" data-quote="false" className="sticky-actions">
      <div className="sticky-quote-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-3">
          <a href="#quote" className="btn btn-primary flex-1">
            Get Your Catering Quote
          </a>
          <a
            href={whatsappHref('Hello, I’d like to ask about catering for an event.')}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line text-olive"
          >
            <WhatsAppIcon size={20} />
          </a>
        </div>
      </div>

      <a
        href={whatsappHref('Hello, I’d like to ask about catering for an event.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Connect with us on WhatsApp"
        className="sticky-whatsapp fixed bottom-6 right-6 z-40 hidden h-14 items-center gap-2.5 rounded-full bg-ink pl-4 pr-5 text-sm text-ivory shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)] transition-colors hover:bg-olive md:inline-flex"
      >
        <WhatsAppIcon size={20} />
        <span>Connect on WhatsApp</span>
      </a>
    </div>
  )
}
