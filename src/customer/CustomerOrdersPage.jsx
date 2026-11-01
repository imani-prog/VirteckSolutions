import { Link } from 'react-router-dom'
import { CheckCircle2, Clock3, Package, XCircle } from 'lucide-react'
import { formatKes } from '../config'
import { getOrders } from '../admin/adminStore'
import { getCustomerSession } from '../store/customerStore'

function statusStyle(status) {
  const value = status.toLowerCase()
  if (['delivered', 'completed', 'confirmed'].includes(value)) return 'bg-green-50 text-green-700'
  if (['cancelled', 'failed', 'refunded'].includes(value)) return 'bg-red-50 text-red-700'
  return 'bg-amber-50 text-amber-700'
}

function StatusIcon({ status }) {
  const value = status.toLowerCase()
  if (['delivered', 'completed', 'confirmed'].includes(value)) return <CheckCircle2 className="h-3.5 w-3.5" />
  if (['cancelled', 'failed', 'refunded'].includes(value)) return <XCircle className="h-3.5 w-3.5" />
  return <Clock3 className="h-3.5 w-3.5" />
}

export default function CustomerOrdersPage() {
  const customer = getCustomerSession()
  const orders = getOrders().filter((order) => order.customerId === customer?.id || order.email?.toLowerCase() === customer?.email.toLowerCase()).sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
  return <div className="mx-auto w-full max-w-5xl"><div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Order history</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">My orders</h1><p className="mt-1 text-sm text-gray-500">Review your purchases and track deliveries.</p></div>{orders.length ? <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white"><div className="hidden grid-cols-[1fr_1.5fr_120px_120px_100px] gap-4 border-b border-gray-100 bg-gray-50 px-5 py-3 text-[10px] font-semibold uppercase tracking-wide text-gray-500 sm:grid"><span>Order</span><span>Items</span><span>Status</span><span>Total</span><span /></div>{orders.map((order) => <div key={order.id} className="grid gap-3 border-b border-gray-100 px-4 py-4 last:border-b-0 sm:grid-cols-[1fr_1.5fr_120px_120px_100px] sm:items-center sm:gap-4 sm:px-5"><div><p className="text-xs font-semibold">#{order.id}</p><p className="mt-1 text-[11px] text-gray-500">{order.date}</p></div><p className="truncate text-xs text-gray-600">{order.product}</p><span className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${statusStyle(order.status)}`}><StatusIcon status={order.status} /> {order.status}</span><strong className="text-xs">{formatKes(order.amount)}</strong><Link to={`/customer/orders/${order.id}`} className="text-xs font-medium accent-text hover:underline">Track order</Link></div>)}</div> : <div className="mt-6 rounded-lg border border-dashed border-gray-300 bg-white px-5 py-16 text-center"><Package className="mx-auto h-10 w-10 text-gray-300" /><h2 className="mt-4 text-lg font-semibold">No orders yet</h2><p className="mt-1 text-sm text-gray-500">Your purchases will appear here after checkout.</p><Link to="/customer/home" className="mt-5 inline-flex rounded-md px-4 py-2.5 text-xs font-medium text-white accent-bg">Start shopping</Link></div>}</div>
}
