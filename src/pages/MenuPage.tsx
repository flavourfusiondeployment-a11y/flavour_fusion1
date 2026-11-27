import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SampleMenu } from '../components/SampleMenu'
import { Footer } from '../components/Footer'
import { Logo } from '../components/Logo'
import { whatsappHref } from '../data/business'
import { WhatsAppIcon } from '../components/SocialIcons'

export default function MenuPage() {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <div className="min-h-screen bg-ivory">

      {/* ── Minimal fixed header ── */}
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
              to="/#quote"
              className="btn btn-primary min-h-10 px-4 text-[0.68rem] md:min-h-11 md:px-6 md:text-[0.72rem]"
            >
              Request a Quote
            </Link>
          </div>
        </div>
      </header>

      {/* ── Page hero banner ── */}
      <div className="bg-ink pt-32 pb-16 text-center text-ivory md:pt-40 md:pb-20">
        <p className="eyebrow text-gold">Our Menu</p>
        <h1 className="display mx-auto mt-4 max-w-2xl text-[2.6rem] text-ivory sm:text-5xl lg:text-[4rem]">
          Everything We <em className="text-gold-deep">Cook.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xl px-5 text-base text-ivory/70 md:text-lg">
          138 dishes across 20 categories — Indian &amp; Indo-Chinese. Browse by category or scroll through the full menu.
        </p>
      </div>

      {/* ── Menu component (tabs + cards) ── */}
      <main id="main">
        <SampleMenu />
      </main>

      <Footer />
    </div>
  )
}
