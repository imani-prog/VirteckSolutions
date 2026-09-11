// src/components/Header.jsx
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from '../assets/Logo.png'
import { Link, useLocation } from 'react-router-dom'

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Deals', href: '/deals' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header
      className="sticky top-0 z-[70]  bg-white shadow-md transition-colors"
      style={{
        backgroundColor: 'var(--color-paper-raised)',
        borderColor: 'var(--color-line-soft)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3 sm:py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={Logo} alt="Verteck Solutions" className="h-11 w-11 object-contain sm:h-14 sm:w-14" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="font-semibold transition-colors hover:text-orange-400"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="flex h-10 w-10 items-center justify-center rounded-md border md:hidden"
          style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile nav panel */}
      <div
        id="mobile-nav"
        className={`overflow-hidden border-t transition-[max-height] duration-300 ease-in-out md:hidden ${
          open ? 'max-h-80' : 'max-h-0 border-transparent'
        }`}
        style={{ borderColor: open ? 'var(--color-line-soft)' : 'transparent' }}
      >
        <nav className="flex flex-col px-5 py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className=" py-3 text-base font-semibold transition-colors  hover:text-orange-400"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}