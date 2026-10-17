import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, 
  Search, 
  Package, 
  Edit, 
  Trash2, 
  Eye,
  ChevronRight,
  X,
  Download
} from 'lucide-react'
import { getCategories, getProducts, saveProducts } from './adminStore'
import { useStatus } from '../components/status/StatusContext'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatKes } from '../config'
import ProductDetailsModal from './ProductDetailsModal'
import { getFallbackStock, getStockStatus } from './stock'
import {
  formatCompactKes,
  formatProductTimestamp,
  getInventoryStats,
  getProductStatus,
  PRODUCT_STATUS_LABELS,
  escapeCsv,
  getCategoryIcon,
} from './productHelpers'

export default function CategoryProductsPage() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useStatus()

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('name')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [viewProduct, setViewProduct] = useState(null)

  useEffect(() => {
    setCategories(getCategories())
    setProducts(getProducts())
  }, [])

  const category = categories.find(c => c.id === categoryId)
  const CategoryIcon = getCategoryIcon(category)

  const categoryProducts = useMemo(() => {
    return products.filter(p => p.category === categoryId)
  }, [products, categoryId])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    
    let list = categoryProducts
    
    // Stock filter
    if (stockFilter === 'in-stock') {
      list = list.filter(p => getStockStatus(getFallbackStock(p)) === 'in')
    } else if (stockFilter === 'low-stock') {
      list = list.filter(p => getStockStatus(getFallbackStock(p)) === 'low')
    } else if (stockFilter === 'out-of-stock') {
      list = list.filter(p => getStockStatus(getFallbackStock(p)) === 'out')
    }

    if (statusFilter !== 'all') list = list.filter((product) => getProductStatus(product) === statusFilter)
    
    // Search
    if (q) {
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.specs?.some(s => s.toLowerCase().includes(q))
      )
    }
    
    return [...list].sort((a, b) => {
      const aValue = sort === 'stock' ? getFallbackStock(a) : sort === 'price' ? Number(a.price) || 0 : String(a.name || '').toLowerCase()
      const bValue = sort === 'stock' ? getFallbackStock(b) : sort === 'price' ? Number(b.price) || 0 : String(b.name || '').toLowerCase()
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    })
  }, [categoryProducts, search, stockFilter, statusFilter, sort])

  const stats = useMemo(() => {
    const inventory = getInventoryStats(categoryProducts)
    
    return {
      total: categoryProducts.length,
      inStock: inventory.inStock,
      lowStock: inventory.lowStock,
      outOfStock: inventory.outOfStock,
      units: inventory.units,
      totalValue: inventory.value,
      atRiskValue: inventory.atRiskValue,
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

  const handleExport = () => {
    if (!filteredProducts.length) {
      showError('There are no products to export')
      return
    }
    const rows = [
      ['Product name', 'Brand', 'Category', 'Price', 'Stock', 'Status', 'Badge', 'Updated'],
      ...filteredProducts.map((product) => [
        product.name,
        product.brand,
        category.name,
        product.price,
        getFallbackStock(product),
        PRODUCT_STATUS_LABELS[getProductStatus(product)],
        product.badge || '',
        formatProductTimestamp(product),
      ]),
    ]
    const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\n')}`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    link.download = `${category.id}-products-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    showSuccess(`Exported ${filteredProducts.length} product${filteredProducts.length === 1 ? '' : 's'}`)
  }

  if (!category) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/admin/categories')}
          className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-600"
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
          className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium transition-colors hover:text-orange-500 cursor-pointer"
          
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      {/* Category Header */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
            style={{ color: 'var(--color-signal)' }}
          >
            <CategoryIcon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-semibold">
              {category.name}
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Category ID: {category.id} • {stats.total} product{stats.total !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="border border-gray-200 px-3 py-2">
            <p className="v font-medium tracking-wide text-gray-500">Total</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.total}</p>
          </div>
          <div className="border border-gray-200 px-3 py-2">
            <p className="text-sm font-medium tracking-wide text-gray-500">Units</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.units}</p>
          </div>
          <div className="border border-gray-200 px-3 py-2">
            <p className="text-sm font-medium tracking-wide text-red-600">At risk</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{formatCompactKes(stats.atRiskValue)}</p>
          </div>
          <div className="border border-gray-200 px-3 py-2">
            <p className="text-sm font-medium tracking-wide text-green-600">In Stock</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.inStock}</p>
          </div>
          <div className="border border-gray-200 px-3 py-2">
            <p className="text-sm font-medium tracking-wide text-amber-600">Low Stock</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{stats.lowStock}</p>
          </div>
          <div className="border border-gray-200 px-3 py-2">
            <p className="text-sm font-medium tracking-wide text-gray-500">Value</p>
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
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs focus:outline-none focus:border-orange-500" style={{ color: 'var(--color-text)' }}>
            <option value="all">All visibility</option>
            {Object.entries(PRODUCT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs focus:outline-none focus:border-orange-500" style={{ color: 'var(--color-text)' }}>
            <option value="name">Sort: Name</option>
            <option value="price">Sort: Price</option>
            <option value="stock">Sort: Stock</option>
          </select>
          <button type="button" onClick={handleExport} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-gray-200 px-3 text-xs font-medium hover:bg-gray-50"><Download className="h-3.5 w-3.5" /> Export CSV</button>

          {(search || stockFilter !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearch('')
                setStockFilter('all')
                setStatusFilter('all')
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
        <div className="border border-gray-200 px-4 py-10 text-center">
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
        <div className="overflow-x-auto border border-gray-200">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Product</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Brand</th>
                <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Price</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Stock</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Visibility</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Updated</th>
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
                          getStockStatus(getFallbackStock(product)) === 'in'
                            ? '#DCFCE7' 
                            : getStockStatus(getFallbackStock(product)) === 'low'
                            ? '#FEF3C7'
                            : '#FEE2E2',
                        color:
                          getStockStatus(getFallbackStock(product)) === 'in'
                            ? '#16A34A'
                            : getStockStatus(getFallbackStock(product)) === 'low'
                            ? '#B45309'
                            : '#DC2626',
                      }}
                    >
                      {getStockStatus(getFallbackStock(product)) === 'in'
                        ? 'In stock'
                        : getStockStatus(getFallbackStock(product)) === 'low'
                        ? 'Low stock'
                        : 'Out of stock'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700">
                      {PRODUCT_STATUS_LABELS[getProductStatus(product)]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-[10px] text-gray-500">{formatProductTimestamp(product)}</td>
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

      {viewProduct && (
        <ProductDetailsModal
          product={viewProduct}
          categories={categories}
          onClose={() => setViewProduct(null)}
          onEdit={(product) => {
            setViewProduct(null)
            navigate(`/admin/products?edit=${product.id}`)
          }}
        />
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