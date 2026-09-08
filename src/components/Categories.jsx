import { categories, getProductsByCategory } from '../data/products'
import { categoryIcon } from './Icons'

export default function Categories() {
  return (
    <section className="border-b bg-white" style={{ borderColor: 'var(--color-line-soft)' }}>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {categories.map((cat) => {
            const Icon = categoryIcon[cat.icon]
            const count = getProductsByCategory(cat.id).length
            return (
              <a
                key={cat.id}
                href={`#cat-${cat.id}`}
                className="group flex flex-col gap-3 rounded-xl border p-4 transition-colors hover:border-[var(--color-signal)]"
                style={{ borderColor: 'var(--color-line-soft)' }}
              >
                <Icon className="h-6 w-6" style={{ color: 'var(--color-signal)' }} />
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{cat.name}</p>
                  <p className="spec-tag mt-0.5">{count} listed</p>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
