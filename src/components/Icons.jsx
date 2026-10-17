// A small, consistent line-icon set drawn for this catalog — same stroke weight
// throughout so devices, actions and marks all read as one system.

const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'square', strokeLinejoin: 'miter' }

export function LaptopIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="6" y="7" width="20" height="13" />
      <path d="M3 24h26l-2.5-4h-21z" />
      <path d="M13 24h6" />
    </svg>
  )
}

export function PhoneIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="9" y="4" width="14" height="24" />
      <path d="M14 25h4" />
    </svg>
  )
}

export function MailIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="4" y="7" width="24" height="18" />
      <path d="m5 9 11 9L27 9" />
    </svg>
  )
}

export function LocationIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <path d="M16 28s8-7.4 8-14a8 8 0 1 0-16 0c0 6.6 8 14 8 14Z" />
      <circle cx="16" cy="14" r="2.5" />
    </svg>
  )
}

export function HeadphonesIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <path d="M6 20v-4a10 10 0 0 1 20 0v4" />
      <rect x="4" y="19" width="5" height="8" />
      <rect x="23" y="19" width="5" height="8" />
    </svg>
  )
}

export function TvIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="4" y="6" width="24" height="16" />
      <path d="M12 27h8" />
      <path d="M16 22v5" />
    </svg>
  )
}

export function AccessoryIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="5" y="8" width="14" height="16" rx="2" />
      <path d="M19 13h4l4 4v5h-8M9 12h6M9 16h4M9 20h3" />
      <circle cx="24" cy="24" r="2" />
    </svg>
  )
}

export function KitchenIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <path d="M5 13h22v13H5z" />
      <path d="M8 13V9h16v4M10 17h4M18 17h4M10 21h12" />
      <path d="M9 6v3M16 6v3M23 6v3" />
    </svg>
  )
}

export function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.81L2 22l5.41-1.36a9.86 9.86 0 0 0 4.63 1.17h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2Zm5.76 14.06c-.24.68-1.4 1.32-1.94 1.4-.5.08-1.12.11-1.81-.12-.42-.13-.95-.31-1.64-.6-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36l.55.01c.18.01.42-.07.65.5.24.58.81 2 .88 2.15.07.14.12.31.02.5-.1.19-.15.31-.3.48-.14.17-.3.37-.43.5-.14.14-.29.29-.13.57.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.14.46.12.63-.07.17-.2.72-.84.92-1.13.19-.29.38-.24.63-.14.26.1 1.65.78 1.93.92.29.14.48.21.55.33.07.12.07.68-.17 1.37Z" />
    </svg>
  )
}

export function InstagramIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LinkedinIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M5 8H2V21h3V8ZM3.5 3A1.75 1.75 0 1 0 3.5 6.5 1.75 1.75 0 0 0 3.5 3ZM8 8h3v1.8h.04A3.3 3.3 0 0 1 14 7.5c3.2 0 3.8 2.1 3.8 4.8V21h-3v-7.7c0-1.8 0-4-2.4-4s-2.7 1.9-2.7 3.9V21H8V8Z" />
    </svg>
  )
}

export function FacebookIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v2H6v4h3v5h4v-5h3.2l.8-4H13V9c0-.6.4-1 1-1Z" />
    </svg>
  )
}

export function XIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.48 22H3.36l7.24-8.28L2.8 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.8h1.73L8.28 4.1H6.42L17.8 19.8Z" />
    </svg>
  )
}

export function ArrowIcon({ className }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...base}>
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  )
}

export function ShieldIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <path d="M16 4l10 4v8c0 7-4.5 10.5-10 12-5.5-1.5-10-5-10-12V8z" />
      <path d="M11.5 16l3 3 6-6" />
    </svg>
  )
}

export function TruckIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="3" y="9" width="16" height="12" />
      <path d="M19 13h6l4 4v4h-4" />
      <circle cx="9" cy="24" r="2.3" />
      <circle cx="23" cy="24" r="2.3" />
    </svg>
  )
}

export function ChatIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <path d="M4 6h24v16H12l-5 5v-5H4z" />
    </svg>
  )
}

export function WalletIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base}>
      <rect x="4" y="8" width="24" height="17" />
      <path d="M4 13h24" />
      <circle cx="23" cy="19" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
}

export const categoryIcon = {
  laptop: Laptop,
  phone: Smartphone,
  headphones: Headphones,
  tv: Tv,
  accessory: Cable,
  kitchen: CookingPot,
}
import {
  Cable,
  CookingPot,
  Headphones,
  Laptop,
  Smartphone,
  Tv,
} from 'lucide-react'
