import { useEffect } from 'react'
import { ScrollTrigger, prefersReducedMotion } from './lib/gsap'
import { Navbar } from './components/Navbar'
import { CinematicHero } from './components/CinematicHero'
import { CateringServices } from './components/CateringServices'
import { WhyChooseUs } from './components/WhyChooseUs'
import { PresentationGallery } from './components/PresentationGallery'
import { SampleMenu } from './components/SampleMenu'
import { FullMenu } from './components/FullMenu'
import { SignatureExperience } from './components/SignatureExperience'
import { QuoteWizard } from './components/QuoteWizard'
import { WhereWeCater } from './components/WhereWeCater'
import { EventGallery } from './components/EventGallery'
import { AboutSection } from './components/AboutSection'
import { Testimonials } from './components/Testimonials'
import { FinalCTA } from './components/FinalCTA'
import { Footer } from './components/Footer'
import { StickyActions } from './components/StickyActions'

export default function App() {
  // In-page anchors: smooth scroll in JS (CSS scroll-behavior fights ScrollTrigger's refresh).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
      const hash = a?.getAttribute('href')
      if (!hash || hash === '#') return
      const target = document.getElementById(hash.slice(1))
      if (!target) return
      e.preventDefault()
      const top = hash === '#hero' ? 0 : target.getBoundingClientRect().top + window.scrollY - 88
      window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      history.replaceState(null, '', hash)
      if (hash !== '#hero') {
        target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      }
    }
    document.addEventListener('click', onClick)

    // Layout settles after web fonts and images; recompute trigger positions.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)

    // Interactive sections (quote steps, menu tabs, the occasion card) change height; when the
    // content below the film grows or shrinks, re-measure every scroll effect after it so pinned
    // scenes and scrubbed video stay in sync with the page.
    const canvas = document.querySelector('.content-canvas')
    let lastHeight = 0
    let timer = 0
    const ro = new ResizeObserver(([entry]) => {
      const h = Math.round(entry.contentRect.height)
      if (Math.abs(h - lastHeight) < 2) return
      lastHeight = h
      window.clearTimeout(timer)
      timer = window.setTimeout(refresh, 150)
    })
    if (canvas) ro.observe(canvas)
    // Heights measured right after a refresh are the new baseline, so the spacer changes a refresh
    // makes itself never trigger another refresh.
    const onRefreshed = () => {
      if (canvas) lastHeight = Math.round(canvas.getBoundingClientRect().height)
    }
    ScrollTrigger.addEventListener('refresh', onRefreshed)

    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('load', refresh)
      ro.disconnect()
      ScrollTrigger.removeEventListener('refresh', onRefreshed)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <>
      <Navbar />
      <main id="main">
        <CinematicHero />
        {/* One continuous surface for everything after the film (see .content-canvas). */}
        <div className="content-canvas">
          <CateringServices />
          <WhyChooseUs />
          <PresentationGallery />
          <SampleMenu />
          <FullMenu />
          <SignatureExperience />
          <QuoteWizard />
          <WhereWeCater />
          <EventGallery />
          <AboutSection />
          <Testimonials />
          <FinalCTA />
        </div>
      </main>
      <Footer />
      <StickyActions />
    </>
  )
}
