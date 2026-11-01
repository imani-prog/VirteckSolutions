import ProductGrid from '../components/ProductGrid'

export default function CustomerCatalogPage() {
  return <div className="mx-auto w-full max-w-7xl"><div className="mb-5"><p className="text-sm font-semibold uppercase tracking-wide accent-text">Product catalog</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Browse all products</h1><p className="mt-1 text-sm text-gray-500">Filter by category, brand, availability, price, or sort order.</p></div><ProductGrid /></div>
}
