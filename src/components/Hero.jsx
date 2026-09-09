import { SITE, waLink } from '../config'
import HeroImage from '../assets/HeroImage.png'
import { WhatsAppIcon } from './Icons'

export default function Hero() {
  return (
    <section id="top" className="" >
      <div className="mx-auto grid max-w-8xl gap-4 px-5 py-12 sm:py-16 md:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] md:gap-16 md:py-20">

        <div className="flex flex-col md:py-6">
          <p className="spec-tag font-semibold uppercase" style={{ color: 'var(--color-signal)' }}>
            Genuine tech, simply delivered
          </p>
          <h1
            className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ color: 'var(--color-text)' }}
          >
            Tech that moves with you.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed" style={{ color: 'var(--color-text-soft)' }}>
            Browse genuine laptops, phones and everyday gadgets. Choose what you need, then order
            directly from us on WhatsApp with no accounts or complicated checkout.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={waLink(`Hi ${SITE.name}, I'd like to place an order.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--color-order)' }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Order on WhatsApp
            </a>
            <a
              href="#shop"
              className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-medium transition-colors"
              style={{ borderColor: 'var(--color-signal)', color: 'var(--color-signal)' }}
            >
              Browse the catalog
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t pt-6" style={{ borderColor: 'var(--color-line-soft)' }}>
            {[
              ['48hr', 'Nairobi delivery'],
              ['100%', 'Genuine products'],
              ['1–12mo', 'Warranty on stock'],
            ].map(([stat, label]) => (
              <div key={label}>
                <p className="font-display text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stat}</p>
                <p className="spec-tag">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--color-line-soft)' }}>
          <img
            src={HeroImage}
            alt="Laptops and technology products in the Verteck Solutions showroom"
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
