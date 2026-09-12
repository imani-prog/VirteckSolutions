import { SITE, waLink } from '../config'
import { LocationIcon, MailIcon, PhoneIcon, WhatsAppIcon } from './Icons'
import Logo from '../assets/Logo.png'
import { Link } from 'react-router-dom'

const shopLinks = [
  { label: 'Laptops', category: 'laptops' },
  { label: 'Smartphones', category: 'smartphones' },
  { label: 'Audio & Speakers', category: 'audio' },
  { label: 'TVs & Appliances', category: 'tv-appliances' },
  { label: 'Accessories', category: 'accessories' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="contact">
      <div className="mx-auto w-full px-5 py-7  border-t border-gray-300 bg-gray-50 sm:py-10">
        <div className="mx-auto grid w-fit max-w-full items-start justify-center gap-x-10 gap-y-5 text-left sm:grid-cols-4">
          <div>
            <div className="flex items-center">
              <img src={Logo} alt="Virteck Solutions" className="h-14 w-14 object-contain" />
              <span className="font-display text-base font-semibold">
                {SITE.name}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-gray-700 leading-relaxed ">
              {SITE.tagline}. 
            </p>
          </div>

          <div>
            <p className="inline-block border-b-2 border-orange-500 pb-1 font-semibold">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              {shopLinks.map(({ label, category }) => (
                <li key={category}>
                  <Link
                    to={`/shop?category=${category}`}
                    className="inline-block transition-colors duration-200 hover:translate-x-1 hover:text-orange-600"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="inline-block border-b-2 border-orange-500 pb-1 font-semibold">Reach us</p>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              <li className="inline-flex items-center gap-2">
              
                  <LocationIcon className="h-4 w-4" />
                  {SITE.city}
                
              </li>
              <li>
                <a
                  href={`tel:+${SITE.phone}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-orange-600"
                >
                  <PhoneIcon className="h-4 w-4" />
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-orange-600"
                >
                  <MailIcon className="h-4 w-4" />
                  {SITE.email}
                </a>
              </li>
            </ul>
            <a
              href={waLink(`Hi ${SITE.name}, I have a question.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium "
              style={{ backgroundColor: 'var(--color-order)' }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>

          <div>
            <p className="inline-block border-b-2 border-orange-500 pb-1 font-semibold">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              <li>
                <Link to="/privacy-policy" className="inline-block transition-colors hover:translate-x-1 hover:text-orange-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="inline-block transition-colors hover:translate-x-1 hover:text-orange-600">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/returns-policy" className="inline-block transition-colors hover:translate-x-1 hover:text-orange-600">
                  Returns & Refunds
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-12 flex flex-col items-center justify-center gap-8 text-center text-sm sm:flex-row"
          
        >
          <p>&copy; {year} {SITE.name}. All rights reserved.</p>
          <p>
            Designed and Built by{' '}
            <a
              href="https://timothy-imani.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="font-semibold text-orange-600 hover:underline">
                Timothy Imani
              </span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
