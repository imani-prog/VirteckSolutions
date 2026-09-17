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
      <div className="mx-auto grid max-w-8xl gap-3 px-5 py-8 sm:gap-4 sm:py-16 md:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] md:gap-16 md:py-20">

        <div className="flex flex-col md:py-6">
          <TypingText
            as="p"
            text="Technology, repairs & it support for your business & home."
            className="text-xs font-semibold uppercase sm:text-sm"
            style={{ color: 'var(--color-signal)' }}
            speed={120}
          />
          <h1
            className="mt-3 font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:mt-4 sm:text-5xl lg:text-6xl"
          >
            Your trusted partner for better tech.
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-gray-600 sm:mt-5 sm:text-base" >
            Shop genuine electronics, get your hardware repaired, and keep your technology running
            with dependable IT support from a team that understands your needs.
          </p>

          <div className="mt-5 grid gap-2.5 sm:mt-7 sm:gap-3 sm:grid-cols-3 md:max-w-2xl">
            {services.map(({ Icon, title, description }) => (
              <div key={title} className="rounded-xl border border-gray-300 p-3">
                <Icon className="h-5 w-5 text-orange-600" />
                <p className="mt-2 text-sm font-semibold sm:mt-3">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">{description}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <a
              href={waLink(`Hi ${SITE.name}, I'd like to ask about your electronics, repair or IT support services.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex justify-center items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--color-order)' }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Talk to a specialist
            </a>
            <Link
              to="/shop"
              className="inline-flex justify-center items-center gap-2 rounded-full border border-orange-300 px-6 py-3 text-sm font-medium text-orange-500 transition-colors hover:bg-orange-500 hover:text-white hover:font-semibold"
              
            >
              Explore our services
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-gray-300 pt-4 sm:mt-10 sm:gap-x-8 sm:gap-y-3 sm:pt-6">
            {[
              ['Quality', 'Genuine electronics'],
              ['Skilled', 'Hardware repairs'],
              ['Reliable', 'IT support'],
            ].map(([stat, label]) => (
              <div key={label}>
                <p className="text-lg font-semibold" >{stat}</p>
                <p className="text-sm text-gray-600">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-tr-[5rem] rounded-bl-[5rem] border border-gray-300" >
          <img
            src={HeroImage}
            alt="Laptops and technology products in the Virteck Solutions showroom"
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
