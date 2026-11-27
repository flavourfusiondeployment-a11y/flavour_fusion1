import { useState } from 'react'
import { Link } from 'react-router-dom'
import { business, whatsappHref } from '../data/business'
import { LegalDialog, type LegalDoc } from './LegalDialog'
import { Logo } from './Logo'
import { SOCIAL_ICON, WhatsAppIcon } from './SocialIcons'

const COMPANY = [
  { href: '#about', label: 'About' },
  { href: '#services', label: 'Catering' },
  { href: '/menu', label: 'Menu' },
  { href: '#services', label: 'Occasions' },
  { href: '#locations', label: 'Locations' },
]

const CUSTOMER = [
  { href: '#quote', label: 'Get a Quote' },
  { href: '#contact', label: 'Contact Us' },
  { href: business.phoneHref, label: 'Customer Service' },
]

export function Footer() {
  const [legal, setLegal] = useState<LegalDoc | null>(null)
  const linkCls = 'transition-colors hover:text-ivory'

  return (
    <footer id="contact" className="rounded-t-[2rem] bg-ink text-ivory/75 md:rounded-t-[2.5rem]">
      <div className="mx-auto max-w-7xl px-5 pb-28 pt-20 md:px-10 md:pb-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed">
              Bulk &amp; event catering — weddings, corporate events and family celebrations. {business.tagline}.
            </p>
            <ul className="mt-6 flex gap-2.5">
              <li>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 hover:border-ivory hover:text-ivory"
                >
                  <WhatsAppIcon size={17} />
                </a>
              </li>
              {business.social.map((s) => {
                const Icon = SOCIAL_ICON[s.label]
                return (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label}
                      className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 hover:border-ivory hover:text-ivory"
                    >
                      <Icon size={16} />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          <nav aria-label="Company" className="md:col-span-2">
            <h2 className="text-[0.66rem] uppercase tracking-[0.26em] text-gold">Company</h2>
            <ul className="mt-5 space-y-2.5 text-sm">
              {COMPANY.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith('/') ? (
                    <Link to={l.href} className={linkCls}>{l.label}</Link>
                  ) : (
                    <a href={l.href} className={linkCls}>{l.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Customer" className="md:col-span-2">
            <h2 className="text-[0.66rem] uppercase tracking-[0.26em] text-gold">Customer</h2>
            <ul className="mt-5 space-y-2.5 text-sm">
              {CUSTOMER.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={linkCls}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <h2 className="text-[0.66rem] uppercase tracking-[0.26em] text-gold">Contact</h2>
            <address className="mt-5 space-y-2.5 text-sm not-italic">
              <p>
                <a href={business.phoneHref} className={linkCls}>
                  {business.phoneDisplay}
                </a>
              </p>
              <p>
                <a href={`mailto:${business.email}`} className={`break-all ${linkCls}`}>
                  {business.email}
                </a>
              </p>
              <p>
                {business.address.line1}
                <br />
                {business.address.line2}
              </p>
            </address>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-ivory/10 pt-8 text-xs text-ivory/55 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>
              © {new Date().getFullYear()} {business.name}. All rights reserved.
            </p>
            <button type="button" onClick={() => setLegal('privacy')} className={`underline-offset-4 hover:underline ${linkCls}`}>
              Privacy Policy
            </button>
            <button type="button" onClick={() => setLegal('terms')} className={`underline-offset-4 hover:underline ${linkCls}`}>
              Terms &amp; Conditions
            </button>
          </div>
          <p>Serving {business.coverageStates.join(' · ')}</p>
        </div>
      </div>
      <LegalDialog doc={legal} onClose={() => setLegal(null)} />
    </footer>
  )
}
