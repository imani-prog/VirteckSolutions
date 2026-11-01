import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock3, MapPin, Package, Truck, XCircle } from 'lucide-react'
import { formatKes } from '../config'
import { getOrders } from '../admin/adminStore'
import { getCustomerSession } from '../store/customerStore'

const stages = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered']

function formatDate(value) {
  return new Date(value).toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function stageIcon(status) {
  if (status === 'Delivered') return CheckCircle2
  if (status === 'Shipped') return Truck
  return Package
}

export default function CustomerOrderTrackingPage() {
  const { orderId } = useParams()
  const customer = getCustomerSession()
  const order = customer
    ? getOrders().find((item) => item.id === orderId && (item.customerId === customer.id || item.email?.toLowerCase() === customer.email.toLowerCase()))
    : null

  if (!customer || !order) {
    return <div className="mx-auto max-w-lg px-5 py-20 text-center"><Package className="mx-auto h-10 w-10 text-gray-300" /><h1 className="mt-4 text-2xl font-semibold">Order not found</h1><p className="mt-2 text-sm text-gray-500">This order may not belong to your account or is no longer available.</p><Link to={customer ? '/customer/profile' : '/customer/login'} className="mt-6 inline-flex rounded-md px-5 py-2.5 text-sm font-medium text-white accent-bg">{customer ? 'Back to account' : 'Sign in'}</Link></div>
  }

  const cancelled = order.status === 'Cancelled'
  const currentIndex = stages.indexOf(order.status)
  const history = order.history || [{ status: 'Pending', at: order.createdAt || order.date }]

  return <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:py-10"><Link to="/customer/profile" className="inline-flex items-center gap-1.5 text-xs font-medium accent-text hover:underline"><ArrowLeft className="h-3.5 w-3.5" /> Back to account</Link><div className="mt-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Order tracking</p><h1 className="mt-1 text-2xl font-semibold">Order #{order.id}</h1><p className="mt-1 text-sm text-gray-500">Placed {formatDate(order.createdAt || order.date)}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${cancelled ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{order.status}</span></div>{cancelled ? <div className="mt-7 flex items-start gap-3 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700"><XCircle className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">This order was cancelled</p><p className="mt-1 text-xs">Contact us if you need help with this order.</p></div></div> : <section className="mt-7 rounded-lg border border-gray-200 bg-white p-5 sm:p-6"><h2 className="text-sm font-semibold">Delivery progress</h2><div className="mt-6 grid gap-5 sm:grid-cols-5">{stages.map((stage, index) => { const Icon = stageIcon(stage); const reached = index <= currentIndex; const entry = history.find((item) => item.status === stage); return <div key={stage} className="relative flex items-start gap-3 sm:block sm:text-center"><div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:mx-auto ${reached ? 'accent-bg text-white' : 'bg-gray-100 text-gray-400'}`}><Icon className="h-4 w-4" /></div><div className="sm:mt-2"><p className={`text-xs font-semibold ${reached ? 'text-gray-800' : 'text-gray-400'}`}>{stage}</p><p className="mt-1 text-[10px] text-gray-500">{entry ? formatDate(entry.at) : 'Pending'}</p></div>{index < stages.length - 1 && <div className={`hidden h-0.5 sm:absolute sm:left-[60%] sm:top-4 sm:block sm:w-[80%] ${index < currentIndex ? 'accent-bg' : 'bg-gray-200'}`} />}</div> })}</div></section>}<div className="mt-6 grid gap-6 md:grid-cols-2"><section className="rounded-lg border border-gray-200 bg-white p-5"><div className="flex items-center gap-2"><MapPin className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Delivery details</h2></div><p className="mt-4 text-xs text-gray-700">{order.customer}</p><p className="mt-1 text-xs text-gray-500">{order.phone}</p><p className="mt-3 text-xs text-gray-500">{order.shippingAddress?.address || 'Address pending'}<br />{order.shippingAddress?.city || 'Nairobi'}</p>{order.shippingAddress?.notes && <p className="mt-3 text-[11px] text-gray-500">Note: {order.shippingAddress.notes}</p>}</section><section className="rounded-lg border border-gray-200 bg-white p-5"><div className="flex items-center gap-2"><Clock3 className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Order summary</h2></div><div className="mt-4 space-y-3">{order.items?.map((item) => <div key={item.productId} className="flex justify-between gap-3 text-xs"><span className="text-gray-600">{item.name} × {item.quantity}</span><span className="font-medium">{formatKes(item.price * item.quantity)}</span></div>)}</div><div className="mt-4 flex justify-between border-t border-gray-100 pt-3 text-sm font-semibold"><span>Total</span><span className="accent-text">{formatKes(order.amount)}</span></div><p className="mt-2 text-[11px] capitalize text-gray-500">Payment: {order.paymentMethod === 'mpesa' ? 'M-Pesa' : order.paymentMethod}</p></section></div></div>
}
