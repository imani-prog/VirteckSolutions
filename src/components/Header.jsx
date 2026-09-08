import { useEffect, useState } from 'react'
import { SITE, waLink } from '../config'
import { WhatsAppIcon } from './Icons'

const NAV = [
  { label: 'Shop', href: '#shop' },
  { label: 'Deals', href: '#deals' },
  { label: 'Why Verteck', href: '#why' },
  { label: 'Contact', href: '#contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled ? 'bg-orange-400 backdrop-blur border-line' : 'bg-orange border-transparent'
      }`}
      style={{ backgroundColor: 'var(--color-orange-700)', borderColor: scrolled ? 'var(--color-line)' : 'transparent' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <a href="#top" className="flex items-center gap-2.5">
          <svg viewBox="0 0 32 32" className="h-7 w-7">
            <rect width="32" height="32" rx="6" fill="var(--color-ink)" stroke="var(--color-signal)" strokeWidth="1.5" />
            <path d="M7 9 L16 23 L25 9" stroke="var(--color-signal)" strokeWidth="2.2" fill="none" />
            <circle cx="16" cy="23" r="1.6" fill="var(--color-order)" />
          </svg>
          <span className="font-display text-[1.05rem] font-semibold tracking-tight" style={{ color: 'var(--color-text-inverse)' }}>
            Verteck Solutions
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm transition-colors"
              style={{ color: 'var(--color-text-inverse-soft)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-text-inverse)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-inverse-soft)')}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={waLink(`Hi ${SITE.name}, I'd like to ask about your products.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-[1.02] sm:flex"
          style={{ backgroundColor: 'var(--color-order)' }}
        >
          <WhatsAppIcon className="h-4 w-4" />
          Order on WhatsApp
        </a>
      </div>
    </header>
  )
}
