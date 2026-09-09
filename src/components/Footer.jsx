import { SITE, waLink } from '../config'
import { WhatsAppIcon } from './Icons'
import Logo from '../assets/Logo.png'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="contact">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <img src={Logo} alt="Virteck Solutions" className="h-14 w-14 object-contain" />
              <span className="font-display text-base font-semibold" >
                {SITE.name}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-gray-700 leading-relaxed">
              {SITE.tagline}. Based in {SITE.city}.
            </p>
          </div>

          <div>
            <p className="inline-block border-b-2 border-orange-500 pb-1 font-semibold">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              {['Laptops', 'Smartphones', 'Audio & Speakers', 'TVs & Appliances', 'Accessories'].map((label) => (
                <li key={label}>
                  <a href="#shop">{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="inline-block border-b-2 border-orange-500 pb-1 font-semibold">Reach us</p>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              <li>{SITE.city}</li>
              <li>{SITE.phoneDisplay}</li>
              <li>{SITE.email}</li>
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
        </div>

        <div
          className="mt-12 font-medium flex flex-col gap-2 border-t pt-6 text-sm sm:flex-row sm:items-center sm:justify-between"
          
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
