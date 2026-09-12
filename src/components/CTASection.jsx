import { useState } from 'react'
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react'
import { SITE, waLink } from '../config'
import { FacebookIcon, XIcon, InstagramIcon, LinkedinIcon } from './Icons'


const faqs = [
  {
    question: 'Do you deliver outside Nairobi?',
    answer: 'Yes, we do. Get in touch with us and we can arrange delivery to your location.',
  },

  {
    question: 'Can I visit your store?',
    answer: 'Yes, you’re welcome to visit us at Iconic Business Plaza during business hours.',
  },

  {
    question: 'Do you repair devices bought elsewhere?',
    answer: 'Yes. We repair laptops, desktops, and other computer devices even if you didn’t buy them from us.',
  },

  {
    question: 'How quickly do you respond?',
    answer: 'We normally respond within a few minutes during business hours.',
  },

  {
    question: 'How can I pay?',
    answer: 'We accept M-Pesa, bank transfers, and cash.',
  },

  {
    question: 'Do your products have a warranty?',
    answer: 'Yes. Our products come with a warranty, with the details depending on the product.',
  },
];



const socialLinks = [
  { label: 'X', href: 'https://www.x.com/', Icon: XIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/', Icon: LinkedinIcon },
  { label: 'Facebook', href: 'https://www.facebook.com/', Icon: FacebookIcon },
  { label: 'Instagram', href: 'https://www.instagram.com/', Icon: InstagramIcon },
]

export default function CTASection() {
  const [openFaq, setOpenFaq] = useState(0)
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', message: '' })

  function handleSubmit(event) {
    event.preventDefault()
    const text = [
      `Hi ${SITE.name}, I have a question.`,
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      form.company ? `Company: ${form.company}` : '',
      `Message: ${form.message}`,
    ].filter(Boolean).join('\n')

    window.open(waLink(text), '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="bg-white">
      <div className="relative h-[340px] w-full overflow-hidden sm:h-[410px]">
        <iframe
          title="Virteck Solutions location map"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.8183322193363!2d36.82049727591094!3d-1.2828254356242996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f11007ddf8623%3A0xe9900b24b88eef27!2sICONIC%20BUSINESS%20PLAZA!5e0!3m2!1sen!2ske!4v1788992511845!5m2!1sen!2ske"
          className="h-full w-full border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />

      </div>

      <div className="mx-auto grid max-w-9xl gap-12 px-6 py-16 lg:grid-cols-3 lg:gap-10">

      <div className="mx-auto max-w-5xl px-6 ">
        <div className="max-w-xl">
          <h1 className="font-display text-4xl font-semibold ">Get in Touch</h1>
          <div className="mt-5 h-1 w-24 bg-orange-600" />
          <div className="mt-8 grid gap-3 text-base text-gray-700">
            <a
              className="inline-flex w-fit items-center gap-3 transition-colors"
            >
              <MapPin className="h-5 w-5 text-orange-600" />
              {SITE.city}
            </a>
            <a
              href={`tel:+${SITE.phone}`}
              className="inline-flex w-fit items-center gap-3 transition-colors hover:text-orange-600"
            >
              <Phone className="h-5 w-5 text-orange-600" />
              {SITE.phoneDisplay}
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex w-fit items-center gap-3 transition-colors hover:text-orange-600"
            >
              <Mail className="h-5 w-5 text-orange-600" />
              {SITE.email}
            </a>
          </div>

          <h2 className="mt-10 font-display text-xl font-semibold ">Follow us on social media</h2>
          <div className="mt-5 flex items-center gap-4">
            {socialLinks.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors"
              >
                <Icon className="h-7 w-7" />
              </a>
            ))}
          </div>
        </div>
      </div>

        <div>
          <h2 className="mt-2 text-2xl font-semibold">Frequently Asked Questions</h2>
          <div className="mt-7 border-t border-gray-200">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div key={faq.question} className="border-b border-gray-200">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold"
                    aria-expanded={isOpen}
                  >
                    {faq.question}
                    <ChevronDown className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && <p className="pb-4 pr-6 text-sm leading-relaxed text-gray-600">{faq.answer}</p>}
                </div>
              )
            })}
          </div>
        </div>

        <div className="border-l-0 border-gray-200 lg:border-l lg:pl-10">
          <h2 className="mt-2 text-2xl font-semibold">Contact us for any questions</h2>
          <form onSubmit={handleSubmit} className="mt-7 grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-gray-700">
              Your Name
              <input
                required
                type="text"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="mt-2 w-full border border-gray-300 rounded-xl px-3 py-2.5 outline-none focus:border-orange-500"
              />
            </label>
            <label className="text-sm text-gray-700">
              Your Email
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className="mt-2 w-full border border-gray-300 rounded-xl px-3 py-2.5 outline-none focus:border-orange-500"
              />
            </label>
            <label className="text-sm text-gray-700">
              Phone Number
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className="mt-2 w-full border border-gray-300 rounded-xl px-3 py-2.5 outline-none focus:border-orange-500"
              />
            </label>
            <label className="text-sm text-gray-700">
              Company
              <input
                type="text"
                value={form.company}
                onChange={(event) => setForm({ ...form, company: event.target.value })}
                className="mt-2 w-full border border-gray-300 rounded-xl px-3 py-2.5 outline-none focus:border-orange-500"
              />
            </label>
            <label className="text-sm text-gray-700 sm:col-span-2">
              Your Message
              <textarea
                required
                rows="6"
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                className="mt-2 w-full resize-y border border-gray-300 rounded-xl px-3 py-2.5 outline-none focus:border-orange-500"
              />
            </label>
            <button
              type="submit"
              className="inline-flex w-fit items-center gap-2 bg-orange-600 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
            >
              <Mail className="h-4 w-4" />
              Submit
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
