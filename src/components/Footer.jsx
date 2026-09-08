import { SITE, waLink } from '../config'
import { WhatsAppIcon } from './Icons'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="contact" style={{ backgroundColor: 'var(--color-panel)' }}>
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <svg viewBox="0 0 32 32" className="h-6 w-6">
                <rect width="32" height="32" rx="6" fill="var(--color-ink)" stroke="var(--color-signal)" strokeWidth="1.5" />
                <path d="M7 9 L16 23 L25 9" stroke="var(--color-signal)" strokeWidth="2.2" fill="none" />
                <circle cx="16" cy="23" r="1.6" fill="var(--color-order)" />
              </svg>
              <span className="font-display text-base font-semibold" style={{ color: 'var(--color-text-inverse)' }}>
                {SITE.name}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed" style={{ color: 'var(--color-text-inverse-soft)' }}>
              {SITE.tagline}. Based in {SITE.city}.
            </p>
          </div>

          <div>
            <p className="spec-tag" style={{ color: 'var(--color-text-inverse-soft)' }}>Shop</p>
            <ul className="mt-3 space-y-2 text-sm">
              {['Laptops', 'Smartphones', 'Audio & Speakers', 'TVs & Appliances', 'Accessories'].map((label) => (
                <li key={label}>
                  <a href="#shop" style={{ color: 'var(--color-text-inverse)' }}>{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="spec-tag" style={{ color: 'var(--color-text-inverse-soft)' }}>Reach us</p>
            <ul className="mt-3 space-y-2 text-sm" style={{ color: 'var(--color-text-inverse)' }}>
              <li>{SITE.city}</li>
              <li>{SITE.phoneDisplay}</li>
              <li>{SITE.email}</li>
            </ul>
            <a
              href={waLink(`Hi ${SITE.name}, I have a question.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white"
              style={{ backgroundColor: 'var(--color-order)' }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div
          className="mt-12 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'var(--color-line)', color: 'var(--color-text-inverse-soft)' }}
        >
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <p>Orders placed and confirmed via WhatsApp.</p>
        </div>
      </div>
    </footer>
  )
}
