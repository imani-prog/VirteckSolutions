import { SITE, waLink } from '../config'
import HeroImage from '../assets/HeroImage.png'
import { ChatIcon, LaptopIcon, ShieldIcon, WhatsAppIcon } from './Icons'
import { Link } from 'react-router-dom'
import TypingText from './TypingText'

const services = [
  { Icon: LaptopIcon, title: 'Electronics', description: 'Quality devices and accessories' },
  { Icon: ShieldIcon, title: 'Hardware repairs', description: 'Reliable fixes for your devices' },
  { Icon: ChatIcon, title: 'IT support', description: 'Practical help when you need it' },
]

export default function Hero() {
  return (
    <section id="top" className="" >
      <div className="mx-auto grid max-w-8xl gap-4 px-5 py-12 sm:py-16 md:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] md:gap-16 md:py-20">

        <div className="flex flex-col md:py-6">
          <TypingText
            as="p"
            text="Technology, repairs & it support for your business & home."
            className="font-semibold uppercase"
            style={{ color: 'var(--color-signal)' }}
            speed={120}
          />
          <h1
            className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Your trusted partner for better tech.
          </h1>
          <p className="mt-5 max-w-lg text-base text-gray-600 leading-relaxed" >
            Shop genuine electronics, get your hardware repaired, and keep your technology running
            with dependable IT support from a team that understands your needs.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3 md:max-w-2xl">
            {services.map(({ Icon, title, description }) => (
              <div key={title} className="rounded-xl border border-gray-300  p-3">
                <Icon className="h-5 w-5 text-orange-600" />
                <p className="mt-3 text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">{description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={waLink(`Hi ${SITE.name}, I'd like to ask about your electronics, repair or IT support services.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--color-order)' }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Talk to a specialist
            </a>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 border-orange-300 text-orange-500 rounded-full border px-6 py-3 text-sm font-medium transition-colors hover:bg-orange-500 hover:text-white hover:font-semibold"
              
            >
              Explore our services
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t pt-6 border-gray-300">
            {[
              ['Quality', 'Genuine electronics'],
              ['Skilled', 'Hardware repairs'],
              ['Reliable', 'IT support'],
            ].map(([stat, label]) => (
              <div key={label}>
                <p className="font-display text-lg font-semibold" >{stat}</p>
                <p className="text-sm text-gray-600">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-tr-[5rem] rounded-bl-[5rem] border border-gray-300" >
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
