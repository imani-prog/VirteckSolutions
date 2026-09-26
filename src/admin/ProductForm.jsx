import { useState } from 'react'
import { X } from 'lucide-react'

const BADGES = ['', 'Deal', 'New']
const inputClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition-colors focus:border-orange-500'

export default function ProductForm({ product, categories, onSave, onClose }) {
  const isEdit = Boolean(product)
  const [form, setForm] = useState(() => ({
    category: product?.category ?? categories[0]?.id ?? '',
    brand: product?.brand ?? '',
    name: product?.name ?? '',
    price: product?.price ?? '',
    oldPrice: product?.oldPrice ?? '',
    badge: product?.badge ?? '',
    image: product?.image ?? '',
    specs: product?.specs?.join(', ') ?? '',
    fullSpecs: product?.fullSpecs
      ? Object.entries(product.fullSpecs).map(([k, v]) => `${k}: ${v}`).join('\n')
      : '',
  }))

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()

    const fullSpecs = {}
    form.fullSpecs
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const [label, ...rest] = line.split(':')
        if (label && rest.length) fullSpecs[label.trim()] = rest.join(':').trim()
      })

    onSave({
      id: isEdit ? product.id : `p${Date.now()}`,
      category: form.category,
      brand: form.brand.trim(),
      name: form.name.trim(),
      price: Number(form.price) || 0,
      oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
      badge: form.badge || undefined,
      image: form.image.trim() || undefined,
      specs: form.specs.split(',').map((s) => s.trim()).filter(Boolean),
      fullSpecs: Object.keys(fullSpecs).length ? fullSpecs : undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-300 p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
        <div className="flex items-center justify-between">
          <h2 className=" text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
            {isEdit ? 'Edit product' : 'Add product'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" style={{ color: 'var(--color-text-soft)' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <Field label="Category">
            <select value={form.category} onChange={update('category')} className={inputClass} required>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand">
              <input value={form.brand} onChange={update('brand')} className={inputClass} required />
            </Field>
            <Field label="Badge">
              <select value={form.badge} onChange={update('badge')} className={inputClass}>
                {BADGES.map((b) => <option key={b} value={b}>{b || 'None'}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Product name">
            <input value={form.name} onChange={update('name')} className={inputClass} required />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (Ksh)">
              <input type="number" min="0" value={form.price} onChange={update('price')} className={inputClass} required />
            </Field>
            <Field label="Old price (optional)">
              <input type="number" min="0" value={form.oldPrice} onChange={update('oldPrice')} className={inputClass} />
            </Field>
          </div>

          <Field label="Image URL (Cloudinary)">
            <input value={form.image} onChange={update('image')} className={inputClass} placeholder="https://res.cloudinary.com/..." />
          </Field>

          <Field label="Short specs (comma-separated)">
            <input value={form.specs} onChange={update('specs')} className={inputClass} placeholder='16GB RAM, 512GB SSD, 14" FHD' />
          </Field>

          <Field label="Full specifications (one per line: Label: Value)">
            <textarea value={form.fullSpecs} onChange={update('fullSpecs')} rows={4} className={inputClass} placeholder={'Processor: Intel Core i5\nRAM: 16GB DDR4'} />
          </Field>

          <button type="submit" className="w-full rounded-md py-2.5 text-sm font-medium text-white" style={{ backgroundColor: 'var(--color-signal)' }}>
            {isEdit ? 'Save changes' : 'Add product'}
          </button>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>{label}</span>
      {children}
    </label>
  )
}