// Replace with the real business WhatsApp number (international format, no + or leading 0s).
export const WHATSAPP_NUMBER = '254743669252'

export const SITE = {
  name: 'Verteck Solutions',
  tagline: 'Genuine electronics, ordered straight on WhatsApp',
  city: 'Nairobi, Kenya',
  email: 'orders@verteck.co.ke',
  phone: '254743669252',
  phoneDisplay: '+254743669252',
}

export function formatKes(amount) {
  return `Ksh ${amount.toLocaleString('en-KE')}`
}

export function waLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function productOrderMessage(product) {
  return `Hi Verteck Solutions, I'd like to order the ${product.brand} ${product.name} (${formatKes(product.price)}). Is it available?`
}
