import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { loginCustomer, registerCustomer, resetCustomerPassword } from '../store/customerAuth'
import { notifyCustomerSessionChanged } from '../store/CartContext'

export function CustomerAuthShell({ title, subtitle, children }) {
  return <div className="flex min-h-screen items-center justify-center px-5 py-10" style={{ backgroundColor: 'var(--color-paper)' }}><div className="w-full max-w-md rounded-xl border border-gray-300 p-6 sm:p-8" style={{ backgroundColor: 'var(--color-paper-raised)' }}><Link to="/" className="text-sm font-semibold accent-text">Virteck Solutions</Link><h1 className="mt-7 text-2xl font-semibold">{title}</h1><p className="mt-1 text-sm text-gray-500">{subtitle}</p><div className="mt-6">{children}</div></div></div>
}

function AuthField({ label, ...props }) {
  return <label className="block text-xs font-semibold text-gray-600">{label}<input {...props} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>
}

export function CustomerLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const redirect = new URLSearchParams(location.search).get('redirect')
  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    const result = await loginCustomer(form.email, form.password)
    setLoading(false)
    if (!result.success) return setError(result.error)
    notifyCustomerSessionChanged()
    navigate(new URLSearchParams(location.search).get('redirect') || '/customer/home', { replace: true })
  }
  return <CustomerAuthShell title="Welcome back" subtitle="Sign in to save your cart and manage your shopping experience."><form onSubmit={submit} className="space-y-4"><AuthField required type="email" autoComplete="email" label="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /><AuthField required type="password" autoComplete="current-password" label="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}<button disabled={loading} className="w-full rounded-md py-3 text-sm font-medium text-white accent-bg accent-hover-bg disabled:opacity-60">{loading ? 'Signing in...' : 'Sign in'}</button></form><div className="mt-5 flex justify-between text-xs"><Link to={redirect ? `/customer/forgot-password?redirect=${encodeURIComponent(redirect)}` : '/customer/forgot-password'} className="accent-text hover:underline">Forgot password?</Link><Link to={redirect ? `/customer/register?redirect=${encodeURIComponent(redirect)}` : '/customer/register'} className="accent-text hover:underline">Create account</Link></div></CustomerAuthShell>
}

export function CustomerRegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const redirect = new URLSearchParams(location.search).get('redirect')
  const submit = async (event) => {
    event.preventDefault()
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setLoading(true)
    const result = await registerCustomer(form)
    setLoading(false)
    if (!result.success) return setError(result.error)
    const login = await loginCustomer(form.email, form.password)
    if (login.success) {
      notifyCustomerSessionChanged()
      navigate(new URLSearchParams(location.search).get('redirect') || '/customer/home', { replace: true })
    }
  }
  return <CustomerAuthShell title="Create your account" subtitle="Save your cart, track orders, and enjoy a more personal store experience."><form onSubmit={submit} className="space-y-3"><AuthField required label="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /><AuthField required type="email" autoComplete="email" label="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /><AuthField required minLength={8} type="password" autoComplete="new-password" label="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /><AuthField required type="password" autoComplete="new-password" label="Confirm password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} />{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}<button disabled={loading} className="mt-2 w-full rounded-md py-3 text-sm font-medium text-white accent-bg accent-hover-bg disabled:opacity-60">{loading ? 'Creating account...' : 'Create account'}</button></form><p className="mt-5 text-center text-xs text-gray-500">Already have an account? <Link to={redirect ? `/customer/login?redirect=${encodeURIComponent(redirect)}` : '/customer/login'} className="accent-text hover:underline">Sign in</Link></p></CustomerAuthShell>
}

export function CustomerForgotPasswordPage() {
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    const result = await resetCustomerPassword(form.email, form.password)
    if (!result.success) return setError(result.error)
    setDone(true)
  }
  return <CustomerAuthShell title="Reset your password" subtitle="Choose a new password for your customer account."><form onSubmit={submit} className="space-y-3"><AuthField required type="email" label="Account email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /><AuthField required minLength={8} type="password" label="New password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /><AuthField required type="password" label="Confirm new password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} />{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}{done && <p className="rounded-md bg-green-50 px-3 py-2 text-xs text-green-700">Password updated successfully.</p>}<button disabled={done} className="w-full rounded-md py-3 text-sm font-medium text-white accent-bg accent-hover-bg">Reset password</button></form><p className="mt-5 text-center text-xs"><Link to="/customer/login" className="accent-text hover:underline">Back to sign in</Link></p></CustomerAuthShell>
}
