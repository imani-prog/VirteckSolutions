import { useState } from 'react'
import { CheckCircle2, CreditCard, MapPin, Smartphone, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatKes } from '../config'
import { getCustomerSession } from '../store/customerStore'
import { useCart } from '../store/CartContext'
import { createCheckoutOrder, DELIVERY_OPTIONS } from '../store/checkoutStore'

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: 'Nairobi',
  deliveryMethod: 'standard',
  paymentMethod: 'mpesa',
  deliveryNotes: '',
}

function Field({ label, ...props }) {
  return <label className="block text-xs font-semibold text-gray-600">{label}<input {...props} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const customer = getCustomerSession()
  const [form, setForm] = useState(() => ({ ...initialForm, fullName: customer?.name || '', email: customer?.email || '' }))
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)
  const deliveryFee = DELIVERY_OPTIONS[form.deliveryMethod].fee

  if (!items.length && !order) {
    return <div className="mx-auto max-w-lg px-5 py-20 text-center"><h1 className="text-2xl font-semibold">Your cart is empty</h1><p className="mt-2 text-sm text-gray-500">Add products before starting checkout.</p><Link to="/shop" className="mt-6 inline-flex rounded-md px-5 py-2.5 text-sm font-medium text-white accent-bg">Continue shopping</Link></div>
  }

  if (order) {
    return <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-5 sm:py-16"><CheckCircle2 className="mx-auto h-14 w-14 text-green-600" /><p className="mt-5 text-sm font-semibold uppercase tracking-wide accent-text">Order received</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Thank you, {order.customer.split(' ')[0]}.</h1><p className="mt-3 text-sm text-gray-600">Your order <strong>#{order.id}</strong> has been placed. We’ll contact you on {order.phone} to confirm delivery.</p><div className="mx-auto mt-7 max-w-md rounded-lg border border-gray-200 bg-white p-4 text-left sm:p-5"><div className="flex justify-between text-sm"><span>Total</span><strong>{formatKes(order.amount)}</strong></div><div className="mt-2 flex justify-between text-xs text-gray-500"><span>Payment</span><span>{order.paymentMethod === 'mpesa' ? 'M-Pesa' : order.paymentMethod === 'card' ? 'Card' : 'Cash on delivery'}</span></div></div><div className="mt-7 grid gap-2 sm:flex sm:justify-center sm:gap-3"><Link to={`/customer/orders/${order.id}`} className="min-h-11 rounded-md border border-gray-300 px-4 py-3 text-xs font-medium">Track order</Link><Link to="/shop" className="min-h-11 rounded-md px-4 py-3 text-xs font-medium text-white accent-bg">Continue shopping</Link></div></div>
  }

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    setError('')
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      setError('Complete all required delivery details before placing your order.')
      return
    }
    const created = createCheckoutOrder({ customer, form, items, subtotal })
    clearCart()
    setOrder(created)
  }

  return <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-5 sm:py-10"><div className="mb-6 sm:mb-8"><p className="text-sm font-semibold uppercase tracking-wide accent-text">Secure checkout</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Complete your order</h1><p className="mt-1 text-sm text-gray-500">Delivery details, payment preference, and order review.</p></div><form onSubmit={submit} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]"><div className="space-y-5"><section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><MapPin className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Delivery details</h2></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><Field required label="Full name" value={form.fullName} onChange={(event) => update('fullName', event.target.value)} /><Field required type="email" label="Email address" value={form.email} onChange={(event) => update('email', event.target.value)} /><Field required type="tel" label="Phone number" placeholder="+254..." value={form.phone} onChange={(event) => update('phone', event.target.value)} /><Field required label="City / town" value={form.city} onChange={(event) => update('city', event.target.value)} /><label className="block text-xs font-semibold text-gray-600 sm:col-span-2">Street address<input required value={form.address} onChange={(event) => update('address', event.target.value)} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="block text-xs font-semibold text-gray-600 sm:col-span-2">Delivery notes <textarea value={form.deliveryNotes} onChange={(event) => update('deliveryNotes', event.target.value)} rows="2" placeholder="Apartment, landmark, or preferred time" className="mt-1.5 w-full resize-none rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label></div></section><section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><Truck className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Delivery method</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(DELIVERY_OPTIONS).map(([key, option]) => <label key={key} className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-md border p-3 ${form.deliveryMethod === key ? 'border-[var(--color-signal)] bg-gray-50' : 'border-gray-200'}`}><input type="radio" name="deliveryMethod" checked={form.deliveryMethod === key} onChange={() => update('deliveryMethod', key)} className="mt-0.5 accent-[var(--color-signal)]" /><span><span className="block text-xs font-semibold">{option.label}</span><span className="mt-1 block text-[11px] text-gray-500">{option.estimate} · {option.fee ? formatKes(option.fee) : 'Free'}</span></span></label>)}</div></section><section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><CreditCard className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Payment method</h2></div><div className="mt-4 space-y-3">{[['mpesa', 'M-Pesa', 'Pay securely when we confirm your order.', Smartphone], ['card', 'Card payment', 'Card payment will be confirmed securely.', CreditCard], ['cod', 'Cash on delivery', 'Pay when your order arrives.', Truck]].map(([key, label, description, Icon]) => <label key={key} className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-md border p-3 ${form.paymentMethod === key ? 'border-[var(--color-signal)] bg-gray-50' : 'border-gray-200'}`}><input type="radio" name="paymentMethod" checked={form.paymentMethod === key} onChange={() => update('paymentMethod', key)} className="mt-0.5 accent-[var(--color-signal)]" /><Icon className="mt-0.5 h-4 w-4 accent-text" /><span><span className="block text-xs font-semibold">{label}</span><span className="mt-1 block text-[11px] text-gray-500">{description}</span></span></label>)}</div></section></div><aside className="h-fit rounded-lg border border-gray-200 bg-white p-4 sm:p-5 lg:sticky lg:top-24"><h2 className="text-sm font-semibold">Order summary</h2><div className="mt-4 space-y-3 border-b border-gray-100 pb-4">{items.map((item) => <div key={item.productId} className="flex justify-between gap-3 text-xs"><span className="min-w-0 break-words text-gray-600">{item.product.name} <span className="text-gray-400">× {item.quantity}</span></span><span className="shrink-0 font-medium">{formatKes(item.product.price * item.quantity)}</span></div>)}</div><div className="mt-4 flex justify-between text-xs text-gray-500"><span>Subtotal</span><span>{formatKes(subtotal)}</span></div><div className="mt-2 flex justify-between text-xs text-gray-500"><span>Delivery</span><span>{deliveryFee ? formatKes(deliveryFee) : 'Free'}</span></div><div className="mt-3 flex justify-between border-t border-gray-100 pt-3 text-base font-semibold"><span>Total</span><span className="accent-text">{formatKes(subtotal + deliveryFee)}</span></div>{error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}<button type="submit" className="mt-5 min-h-12 w-full rounded-md py-3 text-sm font-medium text-white accent-bg accent-hover-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)]">Place order</button><p className="mt-3 text-center text-[10px] leading-4 text-gray-500">This prototype records your order locally. No payment is charged.</p></aside></form></div>
}
