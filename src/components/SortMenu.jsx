import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export default function SortMenu({ id, value, onChange, options }) {
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(() => getSelectedIndex(options, value))
  const menuRef = useRef(null)
  const selectedIndex = getSelectedIndex(options, value)
  const selectedOption = options[selectedIndex] ?? options[0]

  useEffect(() => {
    const closeMenu = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('mousedown', closeMenu)
    return () => document.removeEventListener('mousedown', closeMenu)
  }, [])

  const chooseOption = (option) => {
    onChange(option.value)
    setHighlightedIndex(getSelectedIndex(options, option.value))
    setOpen(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (open) chooseOption(options[highlightedIndex])
      else setOpen(true)
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      const nextIndex = (highlightedIndex + direction + options.length) % options.length
      setHighlightedIndex(nextIndex)
      setOpen(true)
    }
  }

  return (
    <div ref={menuRef} className="relative mt-2">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleKeyDown}
        className="flex w-full items-center justify-between rounded-md border bg-white px-2.5 py-2 text-left text-sm transition-colors hover:border-orange-400"
        style={{ borderColor: open ? 'var(--color-signal)' : 'var(--color-line-soft)', color: 'var(--color-text)' }}
      >
        {selectedOption.label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 z-20 mt-1 overflow-hidden rounded-md border bg-white p-1 shadow-lg"
          style={{ borderColor: 'var(--color-line-soft)' }}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onMouseEnter={() => setHighlightedIndex(index)}
              onClick={() => chooseOption(option)}
              className="flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-sm transition-colors"
              style={{
                backgroundColor: index === highlightedIndex ? 'var(--color-paper)' : 'transparent',
                color: option.value === value ? 'var(--color-signal)' : 'var(--color-text)',
                fontWeight: option.value === value ? 600 : 400,
              }}
            >
              {option.label}
              {option.value === value && <Check className="h-3.5 w-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function getSelectedIndex(options, value) {
  const index = options.findIndex((option) => option.value === value)
  return index === -1 ? 0 : index
}