import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'virteck-accent-color'



export const ACCENTS = [
  { id: 'teal', label: 'Teal', signal: '#0d9488', dim: '#0f766e', soft: '#ccfbf1', contrast: '#ffffff', chart: ['#0d9488', '#2563eb', '#d97706', '#64748b'] },

  { id: 'blue', label: 'Blue', signal: '#2563eb', dim: '#1d4ed8', soft: '#dbeafe', contrast: '#ffffff', chart: ['#2563eb', '#0ea5e9', '#16a34a', '#64748b'] },

  { id: 'green', label: 'Green', signal: '#16a34a', dim: '#15803d', soft: '#dcfce7', contrast: '#ffffff', chart: ['#16a34a', '#2563eb', '#eab308', '#64748b'] },

  { id: 'cyan', label: 'Cyan', signal: '#0891b2', dim: '#0e7490', soft: '#cffafe', contrast: '#ffffff', chart: ['#0891b2', '#2563eb', '#16a34a', '#64748b'] },

  { id: 'amber', label: 'Amber', signal: '#b45309', dim: '#92400e', soft: '#fef3c7', contrast: '#ffffff', chart: ['#b45309', '#2563eb', '#16a34a', '#64748b'] },

  { id: 'orange', label: 'Orange', signal: '#ea580c', dim: '#c2410c', soft: '#ffedd5', contrast: '#ffffff', chart: ['#ea580c', '#2563eb', '#16a34a', '#64748b'] },

  { id: 'red', label: 'Red', signal: '#dc2626', dim: '#b91c1c', soft: '#fee2e2', contrast: '#ffffff', chart: ['#dc2626', '#2563eb', '#16a34a', '#64748b'] },

  { id: 'indigo', label: 'Indigo', signal: '#4f46e5', dim: '#4338ca', soft: '#e0e7ff', contrast: '#ffffff', chart: ['#4f46e5', '#0891b2', '#16a34a', '#64748b'] },

  { id: 'slate', label: 'Slate', signal: '#475569', dim: '#334155', soft: '#f1f5f9', contrast: '#ffffff', chart: ['#475569', '#2563eb', '#0891b2', '#94a3b8'] },

  { id: 'olive', label: 'Olive', signal: '#4d7c0f', dim: '#3f6212', soft: '#ecfccb', contrast: '#ffffff', chart: ['#4d7c0f', '#16a34a', '#b45309', '#64748b'] },
];


const AccentContext = createContext(null)

function getInitialAccent() {
  if (typeof window === 'undefined') return ACCENTS[4]
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return ACCENTS.find((accent) => accent.id === stored) || ACCENTS[4]
}

export function AccentProvider({ children }) {
  const [accent, setAccent] = useState(getInitialAccent)

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-signal', accent.signal)
    root.style.setProperty('--color-signal-dim', accent.dim)
    root.style.setProperty('--color-signal-soft', accent.soft)
    root.style.setProperty('--color-signal-contrast', accent.contrast)
    root.dataset.accent = accent.id
    try {
      window.localStorage.setItem(STORAGE_KEY, accent.id)
    } catch {
      // The visual preference still applies when storage is unavailable.
    }
  }, [accent])

  const value = useMemo(() => ({
    accent,
    accents: ACCENTS,
    setAccent: (id) => {
      const next = ACCENTS.find((item) => item.id === id)
      if (next) setAccent(next)
    },
  }), [accent])

  return <AccentContext.Provider value={value}>{children}</AccentContext.Provider>
}

export function useAccent() {
  const context = useContext(AccentContext)
  if (!context) throw new Error('useAccent must be used within AccentProvider')
  return context
}
