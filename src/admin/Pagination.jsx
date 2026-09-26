// src/components/admin/Pagination.jsx
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

/* ------------------------------------------------------------
 * usePagination
 * ------------------------------------------------------------
 * Slices `items` into pages. Pass the *already filtered/sorted*
 * array in — pagination should always be the last step.
 *
 * Automatically resets to page 1 whenever the input array
 * reference or its length changes (e.g. a search/filter narrows
 * the results), so you never get stuck on an empty page 4.
 *
 * Usage:
 *   const pagination = usePagination(filteredProducts, 10)
 *   ...
 *   {pagination.pageItems.map((p) => ...)}
 *   ...
 *   <Pagination {...pagination} />
 * ------------------------------------------------------------ */
export function usePagination(items, defaultPageSize = 7) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)

  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  // Clamp back to a valid page whenever the underlying data set
  // (post filter/search/sort) or the page size changes.
  useEffect(() => {
    setPage((current) => Math.min(current, totalPages))
  }, [totalItems, pageSize, totalPages])

  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)

  const pageItems = items.slice(startIndex, endIndex)

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    pageItems,
    goToPage: (p) => setPage(Math.min(Math.max(1, p), totalPages)),
    nextPage: () => setPage((p) => Math.min(p + 1, totalPages)),
    prevPage: () => setPage((p) => Math.max(p - 1, 1)),
  }
}

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50]

/* ------------------------------------------------------------
 * Pagination
 * ------------------------------------------------------------
 * Pure UI — spread the object returned by usePagination() straight
 * into it: <Pagination {...pagination} />
 *
 * Shows "Showing X-Y of Z", a page-size selector, and prev/next
 * plus a small window of page numbers (with first/last jumps).
 * ------------------------------------------------------------ */
export default function Pagination({
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  pageSize,
  setPageSize,
  goToPage,
  nextPage,
  prevPage,
  itemLabel = 'items',
  showPageSizeSelector = true,
}) {
  if (totalItems === 0) return null

  // Build a small window of page numbers around the current page,
  // e.g. for page 5 of 20: [1, '…', 4, 5, 6, '…', 20]
  const pageNumbers = getPageWindow(page, totalPages)

  return (
    <div className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <p className="text-[11px] text-gray-400">
          Showing <span className="font-medium text-gray-600">{startIndex + 1}</span>–
          <span className="font-medium text-gray-600">{endIndex}</span> of{' '}
          <span className="font-medium text-gray-600">{totalItems}</span> {itemLabel}
        </p>

        {showPageSizeSelector && (
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-7 rounded-md border border-gray-200 bg-transparent px-1.5 text-[11px] outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
            aria-label="Rows per page"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => goToPage(1)}
            disabled={page === 1}
            aria-label="First page"
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={prevPage}
            disabled={page === 1}
            aria-label="Previous page"
            className="flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div className="flex items-center gap-0.5">
            {pageNumbers.map((p, i) =>
              p === '…' ? (
                <span key={`ellipsis-${i}`} className="px-1 text-[11px] text-gray-400">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => goToPage(p)}
                  aria-current={p === page ? 'page' : undefined}
                  className="flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-[11px] font-medium transition-colors"
                  style={
                    p === page
                      ? { backgroundColor: 'var(--color-signal)', color: '#fff' }
                      : { color: 'var(--color-text-soft)' }
                  }
                  onMouseEnter={(e) => {
                    if (p !== page) e.currentTarget.style.backgroundColor = '#F3F4F6'
                  }}
                  onMouseLeave={(e) => {
                    if (p !== page) e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  {p}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            onClick={nextPage}
            disabled={page === totalPages}
            aria-label="Next page"
            className="flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => goToPage(totalPages)}
            disabled={page === totalPages}
            aria-label="Last page"
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

function getPageWindow(current, total, windowSize = 1) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages = new Set([1, total, current])

  for (let i = 1; i <= windowSize; i++) {
    if (current - i >= 1) pages.add(current - i)
    if (current + i <= total) pages.add(current + i)
  }

  const sorted = [...pages].sort((a, b) => a - b)
  const result = []

  for (let i = 0; i < sorted.length; i++) {
    result.push(sorted[i])
    if (i < sorted.length - 1 && sorted[i + 1] - sorted[i] > 1) {
      result.push('…')
    }
  }

  return result
}