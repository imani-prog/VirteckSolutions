import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronRight,
  Clock3,
  LogOut,
  MapPin,
  Package,
  Pencil,
  ShoppingBag,
  User,
  XCircle,
  Heart,
  Award,
  Star,
} from 'lucide-react'
import { formatKes } from '../config'
import { getOrders } from '../admin/adminStore'
import {
  getCustomerProfile,
  getCustomerSession,
  saveCustomerProfile,
} from '../store/customerStore'
import { logoutCustomer } from '../store/customerAuth'
import { notifyCustomerSessionChanged } from '../store/CartContext'
import { useCart } from '../store/CartContext'
import { PERSONALIZATION_KEYS, readLocalStorage } from '../utils/personalization'
import { getCustomerLoyalty, getCustomerReviews } from '../store/engagementStore'

const emptyProfile = {
  phone: '',
  address: '',
  city: 'Nairobi',
}

function statusStyle(status) {
  const normalized = status.toLowerCase()
  if (['delivered', 'confirmed', 'completed'].includes(normalized)) return 'bg-green-50 text-green-700'
  if (['cancelled', 'failed', 'refunded'].includes(normalized)) return 'bg-red-50 text-red-700'
  return 'bg-amber-50 text-amber-700'
}

function StatusIcon({ status }) {
  const normalized = status.toLowerCase()
  if (['delivered', 'confirmed', 'completed'].includes(normalized)) return <CheckCircle2 className="h-3.5 w-3.5" />
  if (['cancelled', 'failed', 'refunded'].includes(normalized)) return <XCircle className="h-3.5 w-3.5" />
  return <Clock3 className="h-3.5 w-3.5" />
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function CustomerProfilePage() {
  const customer = getCustomerSession()
  const { cartCount } = useCart()
  const wishlistCount = readLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, []).length
  const loyalty = getCustomerLoyalty(customer?.id)
  const reviewCount = getCustomerReviews(customer?.id).length
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [profile, setProfile] = useState(() => ({
    ...emptyProfile,
    ...(customer ? getCustomerProfile(customer.id) : {}),
  }))

  const orders = useMemo(() => {
    if (!customer) return []
    return getOrders()
      .filter((order) => order.customerId === customer.id || order.email?.toLowerCase() === customer.email.toLowerCase())
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
  }, [customer])

  if (!customer) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <User className="mx-auto h-10 w-10 text-gray-300" />
        <h1 className="mt-4 text-2xl font-semibold">Sign in to view your account</h1>
        <p className="mt-2 text-sm text-gray-500">Access your orders, saved delivery details, and cart.</p>
        <Link to="/customer/login" className="mt-6 inline-flex rounded-md px-5 py-2.5 text-sm font-medium text-white accent-bg">
          Sign in
        </Link>
      </div>
    )
  }

  const totalSpent = orders.reduce((total, order) => total + (Number(order.amount) || 0), 0)
  const activeOrders = orders.filter((order) => !['delivered', 'cancelled', 'refunded'].includes(order.status.toLowerCase())).length

  const signOut = () => {
    logoutCustomer()
    notifyCustomerSessionChanged()
    navigate('/', { replace: true })
  }

  const saveProfile = (event) => {
    event.preventDefault()
    saveCustomerProfile(profile, customer.id)
    setEditing(false)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide accent-text">Customer account</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Welcome back, {customer.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-gray-500">Track your orders and manage your shopping details.</p>
        </div>
        <button type="button" onClick={signOut} className="inline-flex items-center gap-2 text-xs font-medium text-red-600 hover:underline">
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between"><Package className="h-5 w-5 accent-text" /><span className="text-2xl font-semibold">{orders.length}</span></div>
          <p className="mt-3 text-xs text-gray-500">Total orders</p>
        </div>
        <section className="mt-6 rounded-lg border border-gray-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600"><Award className="h-5 w-5" /></div><div><h2 className="text-sm font-semibold">{loyalty.tier} rewards</h2><p className="mt-1 text-xs text-gray-500">{loyalty.points.toLocaleString()} points · {loyalty.deliveredOrders.length} completed order{loyalty.deliveredOrders.length === 1 ? '' : 's'}</p></div></div><p className="text-xs font-semibold text-amber-700">{loyalty.nextTier} tier</p></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-amber-500" style={{ width: `${loyalty.progress}%` }} /></div><p className="mt-2 text-[11px] text-gray-500">{loyalty.tier === 'Gold' ? 'You have reached our highest rewards tier.' : `${loyalty.progress}% progress toward ${loyalty.nextTier}. Earn points from completed purchases.`}</p></section>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between"><Clock3 className="h-5 w-5 text-amber-600" /><span className="text-2xl font-semibold">{activeOrders}</span></div>
          <p className="mt-3 text-xs text-gray-500">Orders in progress</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between"><ShoppingBag className="h-5 w-5 accent-text" /><span className="text-right text-lg font-semibold">{formatKes(totalSpent)}</span></div>
          <p className="mt-3 text-xs text-gray-500">Total spent</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div><h2 className="text-sm font-semibold">Recent orders</h2><p className="mt-1 text-xs text-gray-500">Your latest purchases and delivery status.</p></div>
            <Link to="/customer/shop" className="text-xs font-medium accent-text hover:underline">Shop more</Link>
          </div>
          {orders.length ? (
            <div className="divide-y divide-gray-100">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} role="button" tabIndex="0" onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelectedOrder(selectedOrder?.id === order.id ? null : order) }} className="block w-full cursor-pointer px-5 py-4 text-left transition-colors hover:bg-gray-50">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0"><p className="text-xs font-semibold">#{order.id}</p><p className="mt-1 truncate text-xs text-gray-500">{order.product}{order.items?.length > 1 ? ` · ${order.items.length} products` : ''}</p></div>
                    <div className="flex items-center gap-3"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${statusStyle(order.status)}`}><StatusIcon status={order.status} /> {order.status}</span><ChevronRight className={`h-4 w-4 text-gray-400 transition-transform ${selectedOrder?.id === order.id ? 'rotate-90' : ''}`} /></div>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-gray-500"><span>{formatDate(order.createdAt || order.date)}</span><strong className="text-gray-800">{formatKes(order.amount)}</strong></div>
                  {selectedOrder?.id === order.id && <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 text-xs sm:grid-cols-2"><div><p className="font-semibold text-gray-700">Delivery</p><p className="mt-1 text-gray-500">{order.shippingAddress?.address || 'Address pending'}, {order.shippingAddress?.city || 'Nairobi'}</p></div><div><p className="font-semibold text-gray-700">Payment</p><p className="mt-1 capitalize text-gray-500">{order.paymentMethod === 'mpesa' ? 'M-Pesa' : order.paymentMethod}</p></div>{order.items?.length > 0 && <div className="sm:col-span-2"><p className="font-semibold text-gray-700">Items</p><p className="mt-1 text-gray-500">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p></div>}<Link to={`/customer/orders/${order.id}`} onClick={(event) => event.stopPropagation()} className="font-medium accent-text hover:underline sm:col-span-2">Track this order</Link></div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-12 text-center"><Package className="mx-auto h-9 w-9 text-gray-300" /><p className="mt-3 text-sm font-semibold">No orders yet</p><p className="mt-1 text-xs text-gray-500">Your completed purchases will appear here.</p><Link to="/customer/shop" className="mt-5 inline-flex rounded-md px-4 py-2 text-xs font-medium text-white accent-bg">Start shopping</Link></div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><User className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Profile details</h2></div><button type="button" onClick={() => setEditing((current) => !current)} className="inline-flex items-center gap-1 text-xs font-medium accent-text"><Pencil className="h-3 w-3" /> {editing ? 'Cancel' : 'Edit'}</button></div>
            <p className="mt-4 text-xs text-gray-700">{customer.name}</p><p className="mt-1 text-xs text-gray-500">{customer.email}</p>
            {editing ? (
              <form onSubmit={saveProfile} className="mt-4 space-y-3">
                <label className="block text-xs font-semibold text-gray-600">Phone<input required value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-xs outline-none accent-focus" /></label>
                <label className="block text-xs font-semibold text-gray-600">City<input required value={profile.city} onChange={(event) => setProfile({ ...profile, city: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-xs outline-none accent-focus" /></label>
                <label className="block text-xs font-semibold text-gray-600">Delivery address<textarea required rows="2" value={profile.address} onChange={(event) => setProfile({ ...profile, address: event.target.value })} className="mt-1.5 w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-xs outline-none accent-focus" /></label>
                <button type="submit" className="w-full rounded-md py-2.5 text-xs font-medium text-white accent-bg">Save details</button>
                {saved && <p className="text-center text-[11px] text-green-700">Profile details saved.</p>}
              </form>
            ) : (
              <div className="mt-4 space-y-2 text-xs text-gray-500"><p>{profile.phone || 'Add your phone number'}</p><p className="flex gap-1"><MapPin className="h-3.5 w-3.5 shrink-0" /> {profile.address ? `${profile.address}, ${profile.city}` : 'Add a delivery address'}</p></div>
            )}
          </section>

          <Link to="/customer/cart" className="block rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-gray-400">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><ShoppingBag className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Shopping cart</h2></div><ChevronRight className="h-4 w-4 text-gray-400" /></div>
            <p className="mt-3 text-xs text-gray-500">{cartCount ? `${cartCount} item${cartCount === 1 ? '' : 's'} ready for checkout.` : 'Your saved cart is currently empty.'}</p>
          </Link>
          <Link to="/customer/wishlist" className="block rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-gray-400">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Heart className="h-5 w-5 accent-text" /><h2 className="text-sm font-semibold">Wishlist</h2></div><ChevronRight className="h-4 w-4 text-gray-400" /></div>
            <p className="mt-3 text-xs text-gray-500">{wishlistCount ? `${wishlistCount} saved product${wishlistCount === 1 ? '' : 's'} waiting for you.` : 'Save products you want to revisit later.'}</p>
          </Link>
          <div className="rounded-lg border border-gray-200 bg-white p-5"><div className="flex items-center gap-2"><Star className="h-5 w-5 text-amber-500" fill="currentColor" /><h2 className="text-sm font-semibold">Reviews shared</h2></div><p className="mt-3 text-xs text-gray-500">{reviewCount ? `You have shared ${reviewCount} product review${reviewCount === 1 ? '' : 's'}.` : 'Share your experience after shopping.'}</p></div>
        </div>
      </div>
    </div>
  )
}
