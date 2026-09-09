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

const ink = '#181310'
const paper = '#FFF9F5'
const line = '#3a2c22'
const lineSoft = '#F0DFD2'
const orange = '#E8590C'
const textSoft = '#6b5c50'
const textInverseSoft = '#c9b8ab'

const services = [
  {
    Icon: ShoppingBag,
    title: 'Electronics Sales',
    body: 'Laptops, smartphones, audio equipment, TVs and accessories — genuine stock, ordered directly through WhatsApp.',
  },
  {
    Icon: Wrench,
    title: 'Hardware Repair',
    body: 'Diagnostics and repair for laptops, desktops and peripherals — screen replacements, part swaps, and troubleshooting.',
  },
  {
    Icon: Headset,
    title: 'IT Support',
    body: 'Ongoing technical support for individuals and businesses — setup, maintenance, and day-to-day IT problem solving.',
  },
]

const brands = ['HP', 'Apple', 'Dell', 'Samsung', 'Tecno', 'Sony', 'Anker', 'TCL', 'Hisense', 'Skyworth']

const whyPoints = [
  { Icon: ShieldCheck, title: 'Genuine products, honest repairs', body: 'Electronics sold and hardware repaired the right way, with parts and stock we stand behind.' },
  { Icon: Truck, title: 'Nairobi-wide service', body: 'From sales delivery to on-site or drop-off repairs, we serve Nairobi and its surrounding areas.' },
  { Icon: MessageCircle, title: 'A real person on WhatsApp', body: 'No call centres or ticket queues — you talk directly to the team handling your order or repair.' },
  { Icon: Wallet, title: 'Pay your way', body: 'M-Pesa, bank transfer, or cash — confirmed simply, over WhatsApp.' },
]

export default function AboutUs() {
  return (
    <div style={{ backgroundColor: paper, color: ink }} className="min-h-full font-sans">
      <section style={{ backgroundColor: ink, borderColor: line }} className="border-b">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="inline-block rounded-full px-3 py-1 text-xs font-medium tracking-wide text-white" style={{ backgroundColor: orange }}>
            About Verteck Solutions
          </span>
          <h1 className="mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Electronics, repairs, and IT support — all in one place.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed" style={{ color: textInverseSoft }}>
            Verteck Solutions is a Nairobi-based technology company. We sell genuine electronics,
            repair hardware when it breaks down, and provide ongoing IT support — so you have one
            team to turn to for the devices you buy and the problems that come up after.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-xl font-semibold" style={{ color: ink }}>What we do</h2>
        <div className="mt-7 grid gap-5 sm:grid-cols-3">
          {services.map(({ Icon, title, body }) => (
            <div key={title} className="rounded-xl border p-5" style={{ borderColor: lineSoft, backgroundColor: '#ffffff' }}>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: '#FDEBDD', color: orange }}>
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 text-sm font-semibold" style={{ color: ink }}>{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: textSoft }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y" style={{ borderColor: lineSoft, backgroundColor: '#ffffff' }}>
        <div className="mx-auto grid max-w-5xl gap-8 px-6 py-14 md:grid-cols-[0.9fr_1.1fr]">
          <h2 className="text-xl font-semibold" style={{ color: ink }}>Who we are</h2>
          <div className="space-y-4 text-sm leading-relaxed" style={{ color: textSoft }}>
            <p>We started Verteck Solutions to close a gap we kept running into: shops that sell electronics rarely fix them, and repair shops rarely sell genuine stock. We do both — plus the ongoing IT support that keeps devices running well after the sale or repair.</p>
            <p>Whether you&apos;re buying a laptop, bringing in a device that&apos;s stopped working, or need a hand keeping your office systems running, it&apos;s the same team and the same WhatsApp conversation from start to finish.</p>
          </div>
        </div>
      </section>

      <section className="border-y" style={{ borderColor: lineSoft, backgroundColor: '#ffffff' }}>
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-xl font-semibold" style={{ color: ink }}>Brands we deal with</h2>
          <p className="mt-2 text-sm" style={{ color: textSoft }}>We sell and service devices from brands including:</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {brands.map((brand) => <span key={brand} className="rounded-full border px-4 py-2 text-sm font-medium" style={{ borderColor: lineSoft, color: ink, backgroundColor: paper }}>{brand}</span>)}
          </div>
          <p className="mt-4 text-xs" style={{ color: textSoft }}>Don&apos;t see your brand? Ask us on WhatsApp — we can usually still help with sales or repair.</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-xl font-semibold" style={{ color: ink }}>Why choose Verteck</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {whyPoints.map(({ Icon, title, body }) => (
            <div key={title} className="border-t pt-4" style={{ borderColor: lineSoft }}>
              <Icon className="h-6 w-6" style={{ color: orange }} strokeWidth={1.75} />
              <h3 className="mt-3 text-sm font-medium" style={{ color: ink }}>{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: textSoft }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ backgroundColor: ink }}>
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-6 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Buying, repairing, or need IT support?</h2>
            <p className="mt-2 text-sm" style={{ color: textInverseSoft }}>Tell us what you need on WhatsApp and we&apos;ll take it from there.</p>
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
