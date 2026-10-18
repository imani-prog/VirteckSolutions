import { useState } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStatus } from '../components/status/StatusContext'
import { getCategories, getProducts, saveProducts } from './adminStore'
import { getFallbackStock } from './stock'

const BADGES = ['', 'Deal', 'New']

const inputClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2.5 sm:py-1.5 sm:px-2.5 text-base sm:text-sm outline-none transition-colors focus:border-orange-500 focus:ring-orange-500'

const CATEGORY_SPECS = {
  laptops: ['Processor', 'RAM', 'Storage', 'Display', 'Graphics', 'Battery', 'Ports', 'Operating System', 'Condition', 'Warranty'],
  smartphones: ['Processor', 'Storage', 'Display', 'Camera', 'Battery', 'Operating System', 'Condition', 'Warranty'],
  audio: ['Battery Life', 'Connectivity', 'Design', 'Audio Features', 'Microphone', 'Controls', 'Water Resistance', 'Sound Modes', 'Power Output', 'Audio Channels', 'Dimensions', 'Condition', 'Warranty'],
  'tv-appliances': ['Display', 'Smart OS', 'Connectivity', 'Audio', 'Dimensions', 'Condition', 'Warranty'],
  accessories: ['Compatibility', 'Charging', 'Features', 'Design', 'Connectivity', 'Battery Life', 'Buttons', 'Capacity', 'Output', 'Input', 'Dimensions', 'Weight', 'Condition', 'Warranty'],
}

const SPEC_PLACEHOLDERS = {
  'Processor': 'e.g., Intel Core i5-10310U, 10th Gen',
  'RAM': 'e.g., 16GB DDR4',
  'Storage': 'e.g., 512GB NVMe SSD',
  'Display': 'e.g., 14" FHD (1920x1080)',
  'Graphics': 'e.g., Intel UHD Graphics',
  'Battery': 'e.g., Up to 8 hours',
  'Battery Life': 'e.g., Up to 50 hours',
  'Ports': 'e.g., 2x USB-A, 1x USB-C, HDMI',
  'Operating System': 'e.g., Windows 11 Pro',
  'Condition': 'e.g., UK-used, Grade A',
  'Warranty': 'e.g., 3 months',
  'Camera': 'e.g., Dual 12MP (Wide + Ultra Wide)',
  'Connectivity': 'e.g., Bluetooth 5.2, Wi-Fi',
  'Design': 'e.g., On-ear, foldable',
  'Audio Features': 'e.g., 40mm driver, Extra Bass',
  'Microphone': 'e.g., Built-in for calls',
  'Controls': 'e.g., Buttons for playback and volume',
  'Water Resistance': 'e.g., IPX5 rated',
  'Sound Modes': 'e.g., Standard, Movie, Music, News',
  'Power Output': 'e.g., Total 120W RMS',
  'Audio Channels': 'e.g., 2.1 channel with subwoofer',
  'Dimensions': 'e.g., 900mm x 60mm x 80mm',
  'Smart OS': 'e.g., VIDAA U5.0 / Google TV',
  'Audio': 'e.g., Dolby Audio, DTS Studio Sound',
  'Compatibility': 'e.g., iPad models with USB-C port',
  'Charging': 'e.g., USB-C, 15 min for 30 min use',
  'Features': 'e.g., Tilt and pressure sensitivity',
  'Buttons': 'e.g., Customizable buttons and scroll wheel',
  'Capacity': 'e.g., 10,000mAh',
  'Output': 'e.g., 5V/2.4A (max)',
  'Input': 'e.g., 5V/2A',
  'Weight': 'e.g., 180g',
}

const getSpecsForCategory = (categoryId, existingSpecs = {}) => {
  const labels = CATEGORY_SPECS[categoryId] || []
  const specs = {}
  labels.forEach(label => {
    specs[label] = existingSpecs[label] ?? ''
  })
  return specs
}

export default function ProductForm({ product, categories, onSave, onClose }) {
  const isEdit = Boolean(product)
  const initialCategory = product?.category ?? categories[0]?.id ?? ''
  
  // Status notifications
  const { showSuccess, showError } = useStatus()

  const [form, setForm] = useState(() => ({
    category: initialCategory,
    brand: product?.brand ?? '',
    name: product?.name ?? '',
    price: product?.price ?? '',
    oldPrice: product?.oldPrice ?? '',
    stock: product ? getFallbackStock(product) : 0,
    status: product?.status ?? 'active',
    badge: product?.badge ?? '',
    image: product?.image ?? '',
    specs: product?.specs?.join(', ') ?? '',
    fullSpecs: getSpecsForCategory(initialCategory, product?.fullSpecs || {}),
  }))

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value
    setForm((f) => ({
      ...f,
      category: newCategory,
      fullSpecs: getSpecsForCategory(newCategory, f.fullSpecs),
    }))
  }

  const updateSpec = (label) => (e) => {
    setForm((f) => ({
      ...f,
      fullSpecs: { ...f.fullSpecs, [label]: e.target.value },
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Validate required fields
    if (!form.name.trim()) {
      showError('Product name is required')
      return
    }

    if (!form.brand.trim()) {
      showError('Brand is required')
      return
    }

    if (!form.price || Number(form.price) <= 0) {
      showError('Please enter a valid price')
      return
    }

    if (
      form.stock === '' ||
      Number(form.stock) < 0 ||
      !Number.isInteger(Number(form.stock))
    ) {
      showError('Please enter a valid stock quantity')
      return
    }

    try {
      const cleanFullSpecs = Object.fromEntries(
        Object.entries(form.fullSpecs).filter(([_, v]) => v && v.trim() !== '')
      )

      const productData = {
        id: isEdit ? product.id : `p${Date.now()}`,
        createdAt: isEdit ? product.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stockUpdatedAt:
          !isEdit || Number(product.stock) !== Number(form.stock)
            ? new Date().toISOString()
            : product.stockUpdatedAt,
        category: form.category,
        brand: form.brand.trim(),
        name: form.name.trim(),
        price: Number(form.price) || 0,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
        stock: Number(form.stock),
        status: form.status,
        badge: form.badge || undefined,
        image: form.image.trim() || undefined,
        specs: form.specs.split(',').map((s) => s.trim()).filter(Boolean),
        fullSpecs: Object.keys(cleanFullSpecs).length ? cleanFullSpecs : undefined,
      }

      onSave(productData)
      
      // Show success message
      showSuccess(
        isEdit 
          ? `"${productData.name}" updated successfully!` 
          : `"${productData.name}" added to catalog!`,
        { title: isEdit ? 'Product Updated' : 'Product Added' }
      )
      
      onClose()
    } catch (error) {
      showError(
        `Failed to ${isEdit ? 'update' : 'add'} product. Please try again.`,
        { title: 'Error' }
      )
      console.error('Product save error:', error)
    }
  }

  const specLabels = CATEGORY_SPECS[form.category] || []
  const currentCategoryName = categories.find(c => c.id === form.category)?.name || 'Category'

  return (
    <main className="w-full flex-1 px-4 py-5 sm:px-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <button type="submit" form="product-form" className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-2 text-sm font-medium text-white hover:bg-orange-700">
          <Save className="h-4 w-4" /> {isEdit ? 'Save changes' : 'Add product'}
        </button>
      </div>
      <div className="overflow-hidden border border-gray-200 bg-white rounded-lg">

        {/* Header */}
        <div className="flex shrink-0 items-center border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <h2 className="truncate text-sm font-bold sm:text-base">
              {isEdit ? 'Edit product' : 'Add product'}
            </h2>
            <span className="shrink-0 rounded-full  px-2 py-0.5 text-sm font-medium text-orange-600 sm:text-sm">
              {currentCategoryName}
            </span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="px-4 py-5 sm:px-6 lg:px-8">
          <form onSubmit={handleSubmit} id="product-form" className="space-y-5 pb-2">

            {/* Basic Information */}
            <section>
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide sm:text-xs">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Category">
                  <select value={form.category} onChange={handleCategoryChange} className={inputClass} required>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>

                <Field label="Product name">
                  <input 
                    value={form.name} 
                    onChange={update('name')} 
                    className={inputClass} 
                    placeholder="e.g., MacBook Air M1"
                    required 
                  />
                </Field>

                <Field label="Brand">
                  <input 
                    value={form.brand} 
                    onChange={update('brand')} 
                    className={inputClass} 
                    placeholder="e.g., Apple, HP, Samsung"
                    required 
                  />
                </Field>

                <Field label="Price (Ksh)">
                  <input 
                    type="number" 
                    min="0" 
                    value={form.price} 
                    onChange={update('price')} 
                    className={inputClass} 
                    placeholder="e.g., 95000"
                    required 
                  />
                </Field>

                <Field label="Stock quantity">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={update('stock')}
                    className={inputClass}
                    placeholder="e.g., 10"
                    required
                  />
                </Field>

                <Field label="Visibility">
                  <select value={form.status} onChange={update('status')} className={inputClass}>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </Field>

                <Field label="Old price (optional)">
                  <input 
                    type="number" 
                    min="0" 
                    value={form.oldPrice} 
                    onChange={update('oldPrice')} 
                    className={inputClass} 
                    placeholder="e.g., 105000"
                  />
                </Field>

                <Field label="Badge">
                  <select value={form.badge} onChange={update('badge')} className={inputClass}>
                    {BADGES.map((b) => <option key={b} value={b}>{b || 'None'}</option>)}
                  </select>
                </Field>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3">
                <Field label="Image URL (Cloudinary)">
                  <input 
                    value={form.image} 
                    onChange={update('image')} 
                    className={inputClass} 
                    placeholder="e.g., https://res.cloudinary.com/your-image.jpg"
                  />
                </Field>

                <Field label="Short specs (comma-separated)">
                  <input 
                    value={form.specs} 
                    onChange={update('specs')} 
                    className={inputClass} 
                    placeholder='e.g., 16GB RAM, 512GB SSD, 14" FHD'
                  />
                </Field>
              </div>
            </section>

            {/* Full Specifications */}
            <section>
              <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide sm:text-xs">
                Full Specifications

              </h3>

              {specLabels.length > 0 ? (
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                  {specLabels.map((label) => (
                    <Field key={label} label={label}>
                      <input
                        value={form.fullSpecs[label] || ''}
                        onChange={updateSpec(label)}
                        className={inputClass}
                        placeholder={SPEC_PLACEHOLDERS[label] || `e.g., ${label}`}
                      />
                    </Field>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No predefined specifications for this category.</p>
              )}
            </section>
          </form>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-gray-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-3">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto sm:py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="product-form"
              className="w-full rounded-md px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 sm:w-auto sm:py-2"
              style={{ backgroundColor: 'var(--color-signal)' }}
            >
              {isEdit ? 'Save changes' : 'Add product'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export function ProductFormPage({ isNew = false }) {
  const { productId } = useParams()
  const navigate = useNavigate()
  const categories = getCategories()
  const products = getProducts()
  const product = !isNew && productId ? products.find((item) => item.id === productId) : null

  if (!isNew && !product) {
    return (
      <main className="w-full flex-1 px-4 py-8 sm:px-6">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-lg font-semibold text-gray-800">Product not found</h1>
          <p className="mt-2 text-sm text-gray-500">The product you are trying to edit is unavailable.</p>
        </div>
      </main>
    )
  }

  const handleSave = (savedProduct) => {
    const currentProducts = getProducts()
    const now = new Date().toISOString()
    const normalized = {
      ...savedProduct,
      createdAt: savedProduct.createdAt || now,
      updatedAt: now,
      stockUpdatedAt: savedProduct.stockUpdatedAt || now,
    }
    const exists = currentProducts.some((item) => item.id === normalized.id)
    saveProducts(exists
      ? currentProducts.map((item) => item.id === normalized.id ? normalized : item)
      : [normalized, ...currentProducts])
  }

  return (
    <ProductForm
      product={product}
      categories={categories}
      onSave={handleSave}
      onClose={() => navigate('/admin/products')}
    />
  )
}

function Field({ label, children }) {
  return (
    <label className="block min-w-0">
      <span className="text-[11px] font-semibold text-gray-700 rounded-lg sm:text-xs">{label}</span>
      {children}
    </label>
  )
}