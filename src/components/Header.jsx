import Logo from '../assets/Logo.png'
import { Link } from 'react-router-dom'

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Deals', href: '/deals' },
  { label: 'Why Verteck', href: '/why' },
  { label: 'Contact', href: '/contact' },
]

export default function Header() {
  return (
    <header
      className="sticky top-0 z-[70] border-b bg-white shadow-md transition-colors"
      style={{
        backgroundColor: 'var(--color-paper-raised)',
        borderColor: 'var(--color-line-soft)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={Logo} alt="Verteck Solutions" className="h-14 w-14 object-contain" />
        </Link>

        <nav className="hidden items-right gap-8 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="transition-colors font-semibold hover:text-orange-400"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
