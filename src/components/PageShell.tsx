import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { whatsappHref } from '../data/business'
import { Footer } from './Footer'
import { Logo } from './Logo'
import { WhatsAppIcon } from './SocialIcons'

/** Frame for the standalone pages (menu, thali builder, payment): slim header + footer. */
export function PageShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <div className="min-h-screen bg-ivory">
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border border-line bg-ivory/90 py-2.5 pl-5 pr-2.5 shadow-sm backdrop-blur-md md:pl-7">
          <Link to="/" aria-label="Back to home" className="shrink-0">
            <Logo />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden items-center gap-2 rounded-full border border-line bg-white/60 px-4 py-2 text-[0.78rem] text-charcoal transition-colors hover:border-ink/40 hover:text-ink sm:flex"
            >
              <ArrowLeft size={13} strokeWidth={1.8} />
              Back to Home
            </Link>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noreferrer"
              aria-label="Connect on WhatsApp"
              className="hidden h-10 w-10 place-items-center rounded-full border border-ink/10 text-olive transition-colors hover:border-olive hover:bg-olive hover:text-ivory sm:grid"
            >
              <WhatsAppIcon size={18} />
            </a>
            <Link
              to="/build-thali"
              className="btn btn-primary min-h-10 px-4 text-[0.68rem] md:min-h-11 md:px-6 md:text-[0.72rem]"
            >
              Build a Thali
            </Link>
          </div>
        </div>
      </header>

      <main id="main">{children}</main>
      <Footer />
    </div>
  )
}
