import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginAdmin } from './adminAuth'

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const result = await loginAdmin(form.email, form.password)
    setLoading(false)
    if (result.success) navigate('/admin', { replace: true })
    else setError(result.error)
  }

  return (
    <AuthShell title="Admin sign in" subtitle="Sign in to manage your Virteck store.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs font-semibold text-gray-600">Email address<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>
        <label className="block text-xs font-semibold text-gray-600">Password<input required type="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
        <button disabled={loading} type="submit" className="w-full rounded-md py-2.5 text-sm font-medium text-white accent-bg accent-hover-bg disabled:opacity-60">{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <div className="mt-4 flex justify-between text-xs"><Link to="/admin/forgot-password" className="accent-text hover:underline">Forgot password?</Link><Link to="/admin/register" className="accent-text hover:underline">Create account</Link></div>
      <p className="mt-5 border-t border-gray-100 pt-4 text-[10px] leading-4 text-gray-400">Demo owner: admin@virteck.com · Virteck2027</p>
    </AuthShell>
  )
}

export function AuthShell({ title, subtitle, children }) {
  return <div className="flex min-h-screen items-center justify-center px-5" style={{ backgroundColor: 'var(--color-paper)' }}><div className="w-full max-w-sm rounded-xl border border-gray-300 p-6" style={{ backgroundColor: 'var(--color-paper-raised)' }}><p className="mb-6 text-sm font-semibold accent-text">Virteck Admin</p><h1 className="text-xl font-semibold">{title}</h1><p className="mt-1 text-xs text-gray-500">{subtitle}</p><div className="mt-6">{children}</div></div></div>
}
