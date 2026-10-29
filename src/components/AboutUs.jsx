import {
  ArrowRight,
  Headset,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wrench,
} from 'lucide-react'
import { SITE, waLink } from '../config'
import { Link } from 'react-router-dom'
import LaptopAboutImage from '../assets/LaptopBG.jpeg'
import OurImage from '../assets/Iphones.jpeg'
import SmartwatchImage from '../assets/SmartWatch.jpeg'
import HardwareRepairImage from '../assets/HardwareRepair.jpeg'
import AppleLogo from '../assets/Apple.jpeg'
import DellLogo from '../assets/dell-logo-1.svg'
import HisenseLogo from '../assets/Hisense.jpeg'
import HpLogo from '../assets/HP-Logo-3.svg'
import SamsungLogo from '../assets/Samsung.jpeg'
import SonyLogo from '../assets/Sony.jpeg'
import PlaystationLogo from '../assets/PlayStation.jpeg'
import SkyworthLogo from '../assets/Skyworth.jpeg'
import TclLogo from '../assets/TCL.jpeg'
import TecnoLogo from '../assets/Tecno.jpeg'
import XiaomiLogo from '../assets/Xiaomi.jpeg'
import LenovoLogo from '../assets/lenovo.jpeg'
import AsusLogo from '../assets/Asus.jpeg'
import LgLogo from '../assets/LG Logo.jpeg'



const orange = 'var(--color-signal)'

const services = [
  {
    Icon: ShoppingBag,
    title: 'Electronics Sales',
    body: 'Laptops, smartphones, audio equipment, TVs and accessories  genuine stock, ordered directly through WhatsApp.',
  },
  {
    Icon: Wrench,
    title: 'Hardware Repair',
    body: 'Diagnostics and repair for laptops, desktops and peripherals  screen replacements, part swaps, and troubleshooting.',
  },
  {
    Icon: Headset,
    title: 'IT Support',
    body: 'Ongoing technical support for individuals and businesses  setup, maintenance, and day-to-day IT problem solving.',
  },
]

const brands = [
  { name: 'HP', logo: HpLogo },
  { name: 'Lenovo', logo: LenovoLogo },
  { name: 'Apple', logo: AppleLogo },
  { name: 'Dell', logo: DellLogo },
  { name: 'Samsung', logo: SamsungLogo },
  { name: 'Asus', logo: AsusLogo },
  { name: 'Tecno', logo: TecnoLogo },
  { name: 'Sony', logo: SonyLogo },
  { name: 'Playstation', logo: PlaystationLogo },
  { name: 'TCL', logo: TclLogo },
  { name: 'Hisense', logo: HisenseLogo },
  { name: 'Skyworth', logo: SkyworthLogo },
  { name: 'Xiaomi', logo: XiaomiLogo },
  { name: 'LG', logo: LgLogo },
]

const whyPoints = [
  { Icon: ShieldCheck, title: 'Genuine products, honest repairs', body: 'Electronics sold and hardware repaired the right way, with parts and stock we stand behind.' },
  { Icon: Truck, title: 'Countrywide Delivery', body: 'We deliver to all parts of the country, ensuring your electronics reach you safely.' },
  { Icon: MessageCircle, title: 'Customer Support', body: 'We provide dedicated customer support to ensure your satisfaction with our services.' },
  
]

export default function AboutUs() {
  return (
    <div className="min-h-full">
      <section className="">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-9 md:grid-cols-2 md:items-center md:gap-8 md:px-6 md:py-20">
          <span className="text-center text-2xl font-medium text-orange-600 sm:text-4xl md:col-span-2">
            About Virteck Solutions
          </span>
          <div className="text-left">
            <h1 className="font-semibold leading-tight tracking-tight sm:text-4xl">
              Electronics, repairs, and IT support all in one place.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-700 sm:mt-5 sm:text-base">
              Virteck Solutions is a Nairobi-based technology company. We sell genuine electronics,
              repair hardware when it breaks down, and provide ongoing IT support so you have one
              team to turn to for the devices you buy and the problems that come up after.
            </p>
          </div>
          <div className="overflow-hidden rounded-tr-[3rem] rounded-bl-[3rem] border border-gray-200 sm:rounded-tr-[5rem] sm:rounded-bl-[5rem]">
            <img
              src={LaptopAboutImage}
              alt="Laptops and technology products in the Virteck Solutions showroom"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-9 text-center sm:px-6 sm:py-14">
        <h2 className="text-2xl font-semibold sm:text-3xl" >What we do</h2>
        <div className="mt-5 grid gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-5">
          {services.map(({ Icon, title, body }) => (
            <div key={title} className="rounded-xl border border-gray-200 p-4 text-center sm:p-5" >
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg">
                <Icon className="h-6 w-6 text-orange-600 font-medium" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3 text-base font-semibold sm:mt-4">{title}</h3>
              <p className="mt-1.5 text-sm text-gray-700 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-7xl items-center gap-5 px-5 py-9 sm:gap-8 sm:px-6 sm:py-14 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_minmax(0,0.8fr)]">
          <div className="overflow-hidden ">
            <img
              src={SmartwatchImage}
              alt="Smartwatch and technology accessories"
              className="aspect-[4/3] h-full w-full object-contain"
            />
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-semibold sm:text-3xl">Who we are</h2>
            <p className="mt-2 text-sm sm:mt-3">We are a team of experts in the field of technology and IT support.</p>
            <div className="mx-auto mt-4 max-w-3xl space-y-3 text-sm leading-relaxed text-gray-700 sm:mt-6 sm:space-y-4">
              <p>We started Virteck Solutions to close a gap we kept running into: shops that sell electronics rarely fix them, and repair shops rarely sell genuine stock. We do both plus the ongoing IT support that keeps devices running well after the sale or repair.</p>
              <p>Whether you&apos;re buying a laptop, bringing in a device that&apos;s stopped working, or need a hand keeping your office systems running, it&apos;s the same team and the same conversation from start to finish.</p>
            </div>
          </div>

          <div className="overflow-hidden">
            <img
              src={OurImage}
              alt="Smartphones and technology products"
              className="aspect-[4/3] h-full w-full object-contain"
            />
          </div>
        </div>
      </section>

      <section className="" >
        <div className="mx-auto max-w-5xl px-5 py-9 text-center sm:px-6 sm:py-14">
          <h2 className="text-2xl font-semibold sm:text-3xl">Brands we deal with</h2>
          <p className="mt-3 text-sm">We sell and service devices from brands including:</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2 sm:mt-6 sm:gap-3">
            {brands.map(({ name, logo }) => (
              <span
                key={name}
                className="flex h-20 w-20 items-center justify-center px-2 py-1 sm:h-28 sm:w-28 sm:px-3 sm:py-2"
                
              >
                {logo ? (
                  <img
                    src={logo}
                    alt={`${name} logo`}
                    className="max-h-30 w-full object-contain"
                  />
                ) : (
                  <span className="text-sm font-semibold" >{name}</span>
                )}
              </span>
            ))}
          </div>
          
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-9 text-center sm:px-6 sm:py-14">
        <h2 className="text-2xl font-semibold sm:text-3xl">Why choose Virteck</h2>
        <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {whyPoints.map(({ Icon, title, body }) => (
            <div key={title} className="p-2 text-center sm:p-5">
              <Icon className="mx-auto h-8 w-8" style={{ color: orange }} strokeWidth={1.75} />
              <h3 className="mt-3 font-medium" >{title}</h3>
              <p className="mt-1.5 text-sm text-gray-700 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 py-10 sm:gap-10 sm:px-6 sm:py-16 md:grid-cols-2 md:gap-16">
          <div className="text-left">
            <p className="text-sm font-semibold uppercase tracking-wide text-orange-600">Technology with purpose</p>
            <h2 className="mt-2 max-w-xl text-2xl font-semibold leading-tight sm:mt-3 sm:text-4xl">
              Keeping our community connected and moving forward.
            </h2>
            <div className="mt-3 max-w-xl space-y-3 text-sm leading-relaxed text-gray-700 sm:mt-5 sm:space-y-4">
              <p>
                When a device stops working, it can interrupt school, business, communication, and everyday life. Our repair team helps individuals, families, and local businesses get back to what matters with practical, dependable technical support.
              </p>
              <p>
                By repairing devices whenever possible, we help our customers save money, reduce unnecessary waste, and keep useful technology in the community for longer. Every repair is an opportunity to build confidence, restore productivity, and make reliable technology more accessible.
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={waLink(`Hi ${SITE.name}, I would like to ask about your electronics, repair or IT support services.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] sm:w-auto"
                style={{ backgroundColor: orange }}
              >
                Chat on WhatsApp
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </a>
              <Link
                to="/contact"
                className="inline-flex w-full items-center justify-center rounded-full border border-orange-600 px-6 py-3 text-sm font-medium text-orange-700 transition-colors hover:bg-orange-600 hover:text-white sm:w-auto"
              >
                Contact us
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-tr-[3rem] rounded-bl-[3rem] border border-gray-200 sm:rounded-tr-[5rem] sm:rounded-bl-[5rem]">
            <img
              src={HardwareRepairImage}
              alt="Technician repairing a laptop"
              className="aspect-[4/3] h-full w-full object-contain"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
