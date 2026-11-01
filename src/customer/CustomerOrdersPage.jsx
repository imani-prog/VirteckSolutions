import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import { formatKes } from '../config'
import { getOrders } from '../admin/adminStore'
import { getCustomerSession } from '../store/customerStore'

const orderTabs = [
  { id: 'unpaid', label: 'Unpaid' },
  { id: 'to-ship', label: 'To be shipped' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

function orderGroup(status = '') {
  const value = status.toLowerCase()
  if (['cancelled', 'failed', 'refunded'].includes(value)) return 'cancelled'
  if (['delivered', 'completed'].includes(value)) return 'completed'
  if (['shipped', 'out for delivery'].includes(value)) return 'shipped'
  if (['confirmed', 'packed', 'processing'].includes(value)) return 'to-ship'
  return 'unpaid'
}

export default function CustomerOrdersPage() {
  const customer = getCustomerSession()
  const [activeTab, setActiveTab] = useState('unpaid')
  const orders = useMemo(() => getOrders()
    .filter((order) => order.customerId === customer?.id || order.email?.toLowerCase() === customer?.email.toLowerCase())
    .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)), [customer?.email, customer?.id])
  const visibleOrders = orders.filter((order) => orderGroup(order.status) === activeTab)

  return <div className="mx-auto w-full max-w-5xl">
    <div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Order history</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">My orders</h1><p className="mt-1 text-sm text-gray-500">Review your purchases and track deliveries.</p></div>
    <section className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="flex overflow-x-auto border-b border-gray-200 px-3 sm:px-5">
        {orderTabs.map((tab) => <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`relative min-w-fit px-3 py-4 text-xs font-medium text-gray-500 sm:px-5 ${activeTab === tab.id ? 'text-gray-900' : 'hover:text-gray-800'}`}>{tab.label}{activeTab === tab.id && <span className="absolute inset-x-3 bottom-0 h-0.5 accent-bg sm:inset-x-5" />}</button>)}
      </div>
      {visibleOrders.length ? <div>
        <div className="hidden grid-cols-[minmax(0,1fr)_150px_120px] gap-4 border-b border-gray-100 bg-gray-50 px-5 py-3 text-[10px] font-semibold uppercase tracking-wide text-gray-500 sm:grid"><span>Product info</span><span>Order amount</span><span>Options</span></div>
        {visibleOrders.map((order) => <div key={order.id} className="grid gap-3 border-b border-gray-100 px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_150px_120px] sm:items-center sm:gap-4 sm:px-5"><div className="min-w-0"><p className="text-xs font-semibold">{order.product || 'Order items'}</p><p className="mt-1 text-[11px] text-gray-500">Order #{order.id} · {order.date}</p></div><strong className="text-xs">{formatKes(order.amount)}</strong><Link to={`/customer/orders/${order.id}`} className="text-xs font-medium accent-text hover:underline">View details</Link></div>)}
      </div> : <div className="px-5 py-20 text-center"><Package className="mx-auto h-10 w-10 text-gray-300" /><h2 className="mt-4 text-lg font-semibold">No orders</h2><p className="mt-1 text-sm text-gray-500">There are no orders in this category.</p><Link to="/customer/home" className="mt-5 inline-flex rounded-md px-4 py-2.5 text-xs font-medium text-white accent-bg">Start shopping</Link></div>}
    </section>
  </div>
}
