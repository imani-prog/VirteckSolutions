import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from './AdminLogin'
import { registerAdmin, resetAdminPassword } from './adminAuth'

export function AdminRegister() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    const result = await registerAdmin(form)
    if (!result.success) return setError(result.error)
    setDone(true)
    window.setTimeout(() => navigate('/admin/login', { replace: true }), 1200)
  }

  return <AuthShell title="Create admin account" subtitle="Register an admin operator account for the panel. New accounts start with Manager access."><form onSubmit={submit} className="space-y-3"><label className="block text-xs font-semibold text-gray-600">Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="block text-xs font-semibold text-gray-600">Email address<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="block text-xs font-semibold text-gray-600">Password<input required minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="block text-xs font-semibold text-gray-600">Confirm password<input required type="password" autoComplete="new-password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}{done && <p className="rounded-md bg-green-50 px-3 py-2 text-xs text-green-700">Account created. Redirecting to sign in...</p>}<button disabled={done} type="submit" className="w-full rounded-md py-2.5 text-sm font-medium text-white accent-bg accent-hover-bg">Create account</button></form><p className="mt-4 text-center text-xs text-gray-500">Already have an account? <Link to="/admin/login" className="accent-text hover:underline">Sign in</Link></p></AuthShell>
}

export function AdminForgotPassword() {
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    const result = await resetAdminPassword(form.email, form.password)
    if (!result.success) return setError(result.error)
    setDone(true)
  }

  return <AuthShell title="Reset password" subtitle="Set a new password for your admin account."><form onSubmit={submit} className="space-y-3"><label className="block text-xs font-semibold text-gray-600">Account email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="block text-xs font-semibold text-gray-600">New password<input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="block text-xs font-semibold text-gray-600">Confirm new password<input required type="password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>{error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}{done && <p className="rounded-md bg-green-50 px-3 py-2 text-xs text-green-700">Password reset successfully. <Link to="/admin/login" className="font-medium underline">Sign in</Link></p>}<button disabled={done} type="submit" className="w-full rounded-md py-2.5 text-sm font-medium text-white accent-bg accent-hover-bg">Reset password</button></form><p className="mt-4 text-center text-xs text-gray-500"><Link to="/admin/login" className="accent-text hover:underline">Back to sign in</Link></p></AuthShell>
}
