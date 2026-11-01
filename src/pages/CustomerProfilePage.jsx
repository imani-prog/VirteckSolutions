import { Link, useNavigate } from 'react-router-dom'
import { LogOut, ShoppingBag, User } from 'lucide-react'
import { getCustomerSession } from '../store/customerStore'
import { logoutCustomer } from '../store/customerAuth'
import { notifyCustomerSessionChanged } from '../store/CartContext'

export default function CustomerProfilePage() {
  const customer = getCustomerSession()
  const navigate = useNavigate()

  if (!customer) {
    return <div className="mx-auto max-w-lg px-5 py-20 text-center"><User className="mx-auto h-10 w-10 text-gray-300" /><h1 className="mt-4 text-2xl font-semibold">Sign in to view your account</h1><Link to="/customer/login" className="mt-6 inline-flex rounded-md px-5 py-2.5 text-sm font-medium text-white accent-bg">Sign in</Link></div>
  }

  const signOut = () => {
    logoutCustomer()
    notifyCustomerSessionChanged()
    navigate('/', { replace: true })
  }

  return <div className="mx-auto w-full max-w-4xl px-5 py-10"><p className="text-sm font-semibold uppercase tracking-wide accent-text">Customer account</p><h1 className="mt-1 text-2xl font-semibold">Welcome, {customer.name.split(' ')[0]}</h1><p className="mt-1 text-sm text-gray-500">Manage your shopping experience from one place.</p><div className="mt-8 grid gap-4 sm:grid-cols-2"><section className="rounded-lg border border-gray-200 bg-white p-5"><User className="h-5 w-5 accent-text" /><h2 className="mt-3 text-sm font-semibold">Profile details</h2><p className="mt-2 text-xs text-gray-500">{customer.name}</p><p className="mt-1 text-xs text-gray-500">{customer.email}</p></section><Link to="/cart" className="rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-gray-400"><ShoppingBag className="h-5 w-5 accent-text" /><h2 className="mt-3 text-sm font-semibold">Shopping cart</h2><p className="mt-2 text-xs text-gray-500">Review saved items and continue shopping.</p></Link></div><button type="button" onClick={signOut} className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-red-600 hover:underline"><LogOut className="h-3.5 w-3.5" /> Sign out</button></div>
}
