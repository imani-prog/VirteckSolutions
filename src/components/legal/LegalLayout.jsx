// src/components/legal/LegalLayout.jsx
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function LegalLayout({ title, lastUpdated, children }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-orange-600"
        
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
      <h1 className="text-3xl font-semibold" >
        {title}
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Last updated: {lastUpdated}
      </p>
      <div className="mt-8 space-y-8">{children}</div>
    </div>
  )
}

export function Section({ title, children }) {
  return (
    <section className="pt-6">
      <h2 className="text-lg font-semibold" >
        {title}
      </h2>
      <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-gray-500">
        {children}
      </div>
    </section>
  )
}