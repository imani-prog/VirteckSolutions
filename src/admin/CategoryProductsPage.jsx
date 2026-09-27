import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  Search, 
  Package, 
  Edit, 
  Trash2, 
  Eye,
  Tags,
  ChevronRight,
  Filter,
  X
} from 'lucide-react'
import { getCategories, getProducts, saveProducts } from './adminStore'
import { useStatus } from '../components/status/StatusContext'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatKes } from '../config'

export default function CategoryProductsPage() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useStatus()

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [viewProduct, setViewProduct] = useState(null)

  useEffect(() => {
    setCategories(getCategories())
    setProducts(getProducts())
  }, [])

  const category = categories.find(c => c.id === categoryId)

  const categoryProducts = useMemo(() => {
    return products.filter(p => p.category === categoryId)
  }, [products, categoryId])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    
    let list = categoryProducts
    
    // Stock filter
    if (stockFilter === 'in-stock') {
      list = list.filter(p => !p.availability || p.availability === 'in-stock')
    } else if (stockFilter === 'low-stock') {
      list = list.filter(p => p.availability === 'low-stock')
    } else if (stockFilter === 'out-of-stock') {
      list = list.filter(p => p.availability === 'out-of-stock')
    }
    
    // Search
    if (q) {
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.specs?.some(s => s.toLowerCase().includes(q))
      )
    }
    
    return list
  }, [categoryProducts, search, stockFilter])

  const stats = useMemo(() => {
    const inStock = categoryProducts.filter(p => !p.availability || p.availability === 'in-stock').length
    const lowStock = categoryProducts.filter(p => p.availability === 'low-stock').length
    const outOfStock = categoryProducts.filter(p => p.availability === 'out-of-stock').length
    const totalValue = categoryProducts.reduce((sum, p) => sum + (Number(p.price) || 0), 0)
    
    return {
      total: categoryProducts.length,
      inStock,
      lowStock,
      outOfStock,
      totalValue
    }
  }, [categoryProducts])

  const persistProducts = (list) => {
    setProducts(list)
    saveProducts(list)
  }

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return

    try {
      const updated = products.filter(p => p.id !== deleteTarget.id)
      persistProducts(updated)
      showSuccess(`"${deleteTarget.name}" deleted successfully`)
      setDeleteTarget(null)
    } catch (error) {
      showError('Failed to delete product')
    }
  }

  if (!category) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/admin/categories')}
          className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
        </button>
        <div className="rounded-lg border border-gray-200 p-8 text-center">
          <Package className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-2 text-sm font-medium text-gray-600">Category not found</p>
          <p className="mt-1 text-xs text-gray-400">This category may have been deleted.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Breadcrumb + Back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link 
            to="/admin/categories" 
            className="font-medium text-gray-600 hover:text-gray-900"
          >
            Categories
          </Link>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <span className="font-medium" style={{ color: 'var(--color-text)' }}>
            {category.name}
          </span>
        </div>
        
        <button
          onClick={() => navigate('/admin/categories')}
          className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-gray-50"
          style={{ color: 'var(--color-text)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      {/* Category Header */}
      <div className="rounded-lg border border-gray-200 p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--color-paper)', color: 'var(--color-signal)' }}
          >
            <Tags className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
              {category.name}
            </h1>
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-soft)' }}>
              Category ID: {category.id} • {stats.total} product{stats.total !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-gray-200 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">Total</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.total}</p>
          </div>
          <div className="rounded-md border border-gray-200 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-green-600">In Stock</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.inStock}</p>
          </div>
          <div className="rounded-md border border-gray-200 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-amber-600">Low Stock</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.lowStock}</p>
          </div>
          <div className="rounded-md border border-gray-200 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">Value</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{formatKes(stats.totalValue)}</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            />
          </div>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          >
            <option value="all">All stock</option>
            <option value="in-stock">In stock</option>
            <option value="low-stock">Low stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>

          {(search || stockFilter !== 'all') && (
            <button
              onClick={() => {
                setSearch('')
                setStockFilter('all')
              }}
              className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500">
          {filteredProducts.length} of {categoryProducts.length} products
        </p>
      </div>

      {/* Products Table */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-lg border border-gray-200 px-4 py-10 text-center">
          <Package className="mx-auto mb-2 h-6 w-6 text-gray-300" />
          <p className="text-xs font-medium text-gray-600">
            {categoryProducts.length === 0 ? 'No products in this category' : 'No products match your filters'}
          </p>
          <p className="mt-0.5 text-[11px] text-gray-400">
            {categoryProducts.length === 0 
              ? 'Add products and assign them to this category' 
              : 'Try adjusting your search or filters'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Product</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Brand</th>
                <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Price</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Stock</th>
                <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {product.image ? (
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="h-10 w-10 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gray-100">
                          <Package className="h-4 w-4 text-gray-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium" style={{ color: 'var(--color-text)' }}>
                          {product.name}
                        </p>
                        <p className="truncate text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                          {product.specs?.slice(0, 2).join(' • ')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-gray-600">{product.brand || '—'}</td>
                  <td className="px-3 py-2.5 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                    {formatKes(product.price)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: 
                          !product.availability || product.availability === 'in-stock' 
                            ? '#DCFCE7' 
                            : product.availability === 'low-stock'
                            ? '#FEF3C7'
                            : '#FEE2E2',
                        color:
                          !product.availability || product.availability === 'in-stock'
                            ? '#16A34A'
                            : product.availability === 'low-stock'
                            ? '#B45309'
                            : '#DC2626',
                      }}
                    >
                      {!product.availability || product.availability === 'in-stock'
                        ? 'In stock'
                        : product.availability === 'low-stock'
                        ? 'Low stock'
                        : 'Out of stock'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setViewProduct(product)}
                        className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                        title="View details"
                      >
                        <Eye className="h-3.5 w-3.5 text-gray-600" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/products?edit=${product.id}`)}
                        className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                        title="Edit product"
                      >
                        <Edit className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="rounded-md p-1.5 transition-colors hover:bg-red-50"
                        title="Delete product"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Product Modal */}
      {viewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button 
            type="button" 
            onClick={() => setViewProduct(null)} 
            className="absolute inset-0 bg-black/40" 
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-gray-300 bg-white shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5">
              <div className="min-w-0">
                <h2 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>
                  {viewProduct.name}
                </h2>
                <p className="mt-1 text-xs" style={{ color: 'var(--color-text-soft)' }}>
                  {viewProduct.brand} • {formatKes(viewProduct.price)}
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setViewProduct(null)} 
                className="shrink-0 rounded-md p-1.5 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {viewProduct.image && (
                <img 
                  src={viewProduct.image} 
                  alt={viewProduct.name}
                  className="w-full rounded-lg object-cover"
                  style={{ maxHeight: '300px' }}
                />
              )}
              
              <div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                  Quick Specs
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {viewProduct.specs?.map((spec, i) => (
                    <span 
                      key={i}
                      className="rounded-md bg-gray-100 px-2.5 py-1 text-xs"
                      style={{ color: 'var(--color-text)' }}
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {viewProduct.fullSpecs && (
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                    Full Specifications
                  </h3>
                  <dl className="mt-2 space-y-1.5">
                    {Object.entries(viewProduct.fullSpecs).map(([key, value]) => (
                      <div key={key} className="flex gap-2 text-xs">
                        <dt className="w-32 shrink-0 font-medium text-gray-500">{key}:</dt>
                        <dd style={{ color: 'var(--color-text)' }}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="flex gap-2 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setViewProduct(null)
                    navigate(`/admin/products?edit=${viewProduct.id}`)
                  }}
                  className="flex-1 rounded-md px-4 py-2 text-sm font-medium text-white"
                  style={{ backgroundColor: 'var(--color-signal)' }}
                >
                  Edit Product
                </button>
                <button
                  type="button"
                  onClick={() => setViewProduct(null)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium"
                  style={{ color: 'var(--color-text)' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
            : ''
        }
        confirmText="Delete product"
        cancelText="Keep product"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        type="danger"
      />
    </div>
  )
}