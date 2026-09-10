import {
  ArrowRight,
  Headset,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
  Wrench,
} from 'lucide-react'
import { SITE, waLink } from '../config'
import LaptopAboutImage from '../assets/LaptopBG.jpeg'
import OurImage from '../assets/Iphones.jpeg'
import SmartwatchImage from '../assets/SmartWatch.jpeg'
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



const ink = '#181310'
const paper = '#FFF9F5'
const lineSoft = '#F0DFD2'
const orange = '#E8590C'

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
  { Icon: Truck, title: 'Nairobi-wide service', body: 'From sales delivery to on-site or drop-off repairs, we serve Nairobi and its surrounding areas.' },
  { Icon: MessageCircle, title: 'A real person on WhatsApp', body: 'No call centres or ticket queues — you talk directly to the team handling your order or repair.' },
  { Icon: Wallet, title: 'Pay your way', body: 'M-Pesa, bank transfer, or cash — confirmed simply, over WhatsApp.' },
]

export default function AboutUs() {
  return (
    <div className="min-h-full">
      <section className="">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-2 md:items-center md:py-20">
          <span className="text-center text-orange-600 text-4xl font-medium md:col-span-2">
            About Virteck Solutions
          </span>
          <div className="text-left">
            <h1 className="font-semibold leading-tight tracking-tight sm:text-4xl">
              Electronics, repairs, and IT support all in one place.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-700">
              Virteck Solutions is a Nairobi-based technology company. We sell genuine electronics,
              repair hardware when it breaks down, and provide ongoing IT support so you have one
              team to turn to for the devices you buy and the problems that come up after.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-gray-200">
            <img
              src={LaptopAboutImage}
              alt="Laptops and technology products in the Verteck Solutions showroom"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14 text-center">
        <h2 className="text-2xl font-semibold sm:text-3xl" >What we do</h2>
        <div className="mt-7 grid gap-5 sm:grid-cols-3">
          {services.map(({ Icon, title, body }) => (
            <div key={title} className="rounded-xl border border-gray-200 p-5 text-center" >
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg">
                <Icon className="h-6 w-6 text-orange-600 font-medium" strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-gray-700 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-14 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_minmax(0,0.8fr)]">
          <div className="overflow-hidden ">
            <img
              src={SmartwatchImage}
              alt="Smartwatch and technology accessories"
              className="aspect-[4/3] h-full w-full object-contain"
            />
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-semibold sm:text-3xl">Who we are</h2>
            <p className="mt-3">We are a team of experts in the field of technology and IT support.</p>
            <div className="mx-auto mt-6 max-w-3xl space-y-4 text-sm leading-relaxed text-gray-700">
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
        <div className="mx-auto max-w-5xl px-6 py-14 text-center">
          <h2 className="text-2xl font-semibold sm:text-3xl">Brands we deal with</h2>
          <p className="mt-3 text-sm">We sell and service devices from brands including:</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {brands.map(({ name, logo }) => (
              <span
                key={name}
                className="flex h-28 w-28 items-center justify-center  px-3 py-2"
                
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
          <p className="mt-4 text-sm">Don&apos;t see your brand? Ask us on WhatsApp — we can usually still help with sales or repair.</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14 text-center">
        <h2 className="text-2xl font-semibold sm:text-3xl">Why choose Verteck</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {whyPoints.map(({ Icon, title, body }) => (
            <div key={title} className="rounded-xl border border-gray-200 p-5 text-center">
              <Icon className="mx-auto h-6 w-6" style={{ color: orange }} strokeWidth={1.75} />
              <h3 className="mt-3 text-base font-medium" >{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section >
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 py-14 text-center">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Buying, repairing, or need IT support?</h2>
            <p className="mt-2 text-sm" >Tell us what you need on WhatsApp and we&apos;ll take it from there.</p>
          </div>
          <a href={waLink(`Hi ${SITE.name}, I would like to ask about your electronics, repair or IT support services.`)} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]" style={{ backgroundColor: orange }}>
            Chat on WhatsApp
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </a>
        </div>
      </section>
    </div>
  )
}
