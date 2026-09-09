import { useState } from 'react'
import { ChevronDown, MapPin } from 'lucide-react'
import { SITE, waLink } from '../config'
import { WhatsAppIcon } from './Icons'
import { Mail } from 'lucide-react'

const faqs = [
  {
    question: 'Do you deliver outside Nairobi?',
    answer: 'Yes. We arrange delivery across Nairobi and can discuss upcountry delivery options when you contact us.',
  },
  {
    question: 'Can I visit your store without an appointment?',
    answer: 'Yes, you can visit us at Iconic Business Plaza during business hours. WhatsApp us first to confirm a product or service is available.',
  },
  {
    question: 'Do you repair devices that were not bought from you?',
    answer: 'Yes. Bring your laptop, desktop, or peripheral for a diagnosis and we will advise you on the repair before any work begins.',
  },
  {
    question: 'How quickly will I get a response?',
    answer: 'We usually respond on WhatsApp within a few minutes during business hours.',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept M-Pesa, bank transfer, and cash. Payment is confirmed over WhatsApp before any work begins or product is delivered.',
  },
  {
    question: 'Do you offer a warranty on your products?',
    answer: 'Yes, we offer a standard warranty on all our products. Please check the product details for specific warranty information.',
  }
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
        {/* <div className="absolute bottom-5 right-5 max-w-xs bg-white px-5 py-4 shadow-lg md:bottom-auto md:left-[calc(12%+330px)] md:right-auto md:top-8">
          <p className="text-sm font-medium text-orange-600">Our store</p>
          <h1 className="mt-2 font-display text-lg font-semibold">Visit us in Nairobi</h1>
          <p className="mt-1 text-sm text-gray-600">00100 Moi Avenue, Iconic Business Plaza</p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=ICONIC+BUSINESS+PLAZA+Nairobi"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gray-700 underline underline-offset-2"
          >
            <MapPin className="h-3.5 w-3.5 text-orange-600" />
            Get directions
          </a>
        </div> */}
      </div>

      <div className="mx-auto grid max-w-5xl gap-12 px-6 py-16 lg:grid-cols-2 lg:gap-10">
        <div>
          <p className="text-sm text-gray-500">Information questions</p>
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
          <p className="text-sm text-gray-500">Information about us</p>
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
