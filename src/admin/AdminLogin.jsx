import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginAdmin } from './adminAuth'

export default function AdminLogin() {
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loginAdmin(passcode)) {
      navigate('/admin', { replace: true })
    } else {
      setError('Incorrect passcode.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5" style={{ backgroundColor: 'var(--color-paper)' }}>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-gray-300 p-6"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          Admin sign in
        </h1>
        <label className="mt-5 block text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
          Passcode
        </label>
        <input
          type="password"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          autoFocus
        />
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
        <button
          type="submit"
          className="mt-5 w-full rounded-md py-2.5 text-sm font-medium text-white"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          Sign in
        </button>
      </form>
    </div>
  )
}