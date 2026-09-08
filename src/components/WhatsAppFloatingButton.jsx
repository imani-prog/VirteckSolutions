import { SITE, waLink } from '../config'
import { WhatsAppIcon } from './Icons'

export default function WhatsAppFloatingButton() {
  return (
    <a
      href={waLink(`Hi ${SITE.name}, I'd like to place an order.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-white shadow-lg transition-transform hover:scale-105 sm:hidden"
      style={{ backgroundColor: 'var(--color-order)' }}
    >
      <WhatsAppIcon className="h-5 w-5" />
      Order
    </a>
  )
}
