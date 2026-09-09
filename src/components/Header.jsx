import { useEffect, useState } from 'react'
import { SITE, waLink } from '../config'
import Logo from '../assets/Logo.png'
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
      className="sticky top-0 z-[70] border-b bg-white shadow-md transition-colors"
      style={{
        backgroundColor: 'var(--color-paper-raised)',
        borderColor: 'var(--color-line-soft)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <a href="#top" className="flex items-center gap-2.5">
          <img src={Logo} alt="Verteck Solutions" className="h-14 w-14 object-contain" />
        </a>

        <nav className="hidden items-right gap-8 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors font-semibold hover:text-orange-400"
            >
              {item.label}
            </a>
          ))}
        </nav>
        


      </div>
    </header>
  )
}
