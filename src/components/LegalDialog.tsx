import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { business } from '../data/business'

export type LegalDoc = 'privacy' | 'terms'

/**
 * Plain-language Privacy Policy and Terms summaries.
 * DRAFT: have the client's legal adviser review and replace this text before launch.
 */
const DOCS: Record<LegalDoc, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      `${business.name} collects the details you provide when you request a quote or contact us — such as your name, phone number, email, event date, location, guest count and menu preferences.`,
      'We use this information only to respond to your inquiry, prepare your quotation and plan your event. We do not sell your personal information.',
      'If you contact us through WhatsApp or email, those messages are handled by the respective provider under their own privacy terms.',
      `To ask about, correct or delete the information we hold about you, email ${business.email} or call ${business.phoneDisplay}.`,
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'Quotations prepared through this website are estimates based on the information you provide. Final pricing is confirmed by our catering team.',
      'A quote request is not a booking. A booking is confirmed only once our team has confirmed availability and the event details have been agreed with you in writing.',
      `Catering is subject to a minimum of ${business.cateringMinimumGuests} guests and to availability in your area.`,
      'Menu items, presentation and imagery on this website are representative and may vary by season and event.',
    ],
  },
}

export function LegalDialog({ doc, onClose }: { doc: LegalDoc | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (doc && !dlg.open) dlg.showModal()
    if (!doc && dlg.open) dlg.close()
  }, [doc])

  const content = doc ? DOCS[doc] : null

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="legal-title"
      className="m-auto w-[min(40rem,calc(100vw-2rem))] rounded-[1.5rem] bg-ivory p-0 text-charcoal backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
    >
      {content && (
        <div className="p-7 md:p-10">
          <div className="flex items-start justify-between gap-6">
            <h2 id="legal-title" className="display text-4xl">
              {content.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line hover:bg-white"
              aria-label="Close"
            >
              <X size={18} strokeWidth={1.4} />
            </button>
          </div>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
            {content.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      )}
    </dialog>
  )
}
