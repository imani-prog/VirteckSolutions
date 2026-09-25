import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Eye,
  Pencil,
  X,
  Search,
} from 'lucide-react'
import { getOrders, saveOrders } from './adminStore'
import { formatKes } from '../config'

const STATUSES = ['Pending', 'Confirmed', 'Delivered', 'Cancelled']

const MOCK_ORDERS = [
  {
    id: 'o1001',
    customer: 'Brian Otieno',
    product: 'Hp Elitebook 840 G3',
    amount: 55666,
    status: 'Delivered',
    date: '2026-09-24',
  },
  {
    id: 'o1002',
    customer: 'Mary Wanjiku',
    product: 'Macbook Pro 16-inch',
    amount: 465000,
    status: 'Confirmed',
    date: '2026-09-24',
  },
  {
    id: 'o1003',
    customer: 'Kevin Mwangi',
    product: 'Hp Probook 450 G7',
    amount: 38000,
    status: 'Pending',
    date: '2026-09-23',
  },
  {
    id: 'o1004',
    customer: 'Faith Achieng',
    product: 'Dell XPS 13',
    amount: 52000,
    status: 'Delivered',
    date: '2026-09-23',
  },
  {
    id: 'o1005',
    customer: 'Daniel Kamau',
    product: 'Samsung Galaxy S21',
    amount: 28000,
    status: 'Confirmed',
    date: '2026-09-22',
  },
  {
    id: 'o1006',
    customer: 'Grace Njeri',
    product: 'Apple iPhone 13',
    amount: 75000,
    status: 'Delivered',
    date: '2026-09-22',
  },
  {
    id: 'o1007',
    customer: 'Samuel Kiptoo',
    product: 'Samsung Galaxy Tab S7',
    amount: 60000,
    status: 'Pending',
    date: '2026-09-21',
  },
  {
    id: 'o1008',
    customer: 'Lucy Wambui',
    product: 'Lenovo ThinkPad X1 Carbon',
    amount: 32000,
    status: 'Cancelled',
    date: '2026-09-21',
  },
  {
    id: 'o1009',
    customer: 'James Ochieng',
    product: 'TCL 55-inch 4K TV',
    amount: 42000,
    status: 'Delivered',
    date: '2026-09-20',
  },
  {
    id: 'o1010',
    customer: 'Esther Naliaka',
    product: 'Hisense 65-inch 4K TV',
    amount: 58000,
    status: 'Confirmed',
    date: '2026-09-20',
  },
]

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')

  const [form, setForm] = useState({
    customer: '',
    product: '',
    amount: '',
    status: 'Pending',
  })

  const [modal, setModal] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [editingOrder, setEditingOrder] = useState(null)

  useEffect(() => {
    const existingOrders = getOrders()

    if (existingOrders.length === 0) {
      saveOrders(MOCK_ORDERS)
      setOrders(MOCK_ORDERS)
    } else {
      setOrders(existingOrders)
    }
  }, [])

  const persist = (list) => {
    setOrders(list)
    saveOrders(list)
  }

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return orders

    return orders.filter((o) =>
      [
        o.id,
        o.customer,
        o.product,
        o.status,
        o.date,
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      )
    )
  }, [orders, search])

  const handleAdd = (e) => {
    e.preventDefault()

    if (!form.customer.trim() || !form.product.trim()) return

    persist([
      {
        id: `o${Date.now()}`,
        customer: form.customer.trim(),
        product: form.product.trim(),
        amount: Number(form.amount) || 0,
        status: form.status,
        date: new Date().toISOString().slice(0, 10),
      },
      ...orders,
    ])

    setForm({
      customer: '',
      product: '',
      amount: '',
      status: 'Pending',
    })

    setModal(null)
  }

  const openAddModal = () => {
    setForm({
      customer: '',
      product: '',
      amount: '',
      status: 'Pending',
    })
    setModal('add')
  }

  const openViewModal = (order) => {
    setSelectedOrder(order)
    setModal('view')
  }

  const openEditModal = (order) => {
    setEditingOrder({ ...order })
    setModal('edit')
  }

  const handleEdit = (e) => {
    e.preventDefault()

    if (
      !editingOrder.customer.trim() ||
      !editingOrder.product.trim()
    ) {
      return
    }

    persist(
      orders.map((o) =>
        o.id === editingOrder.id
          ? {
              ...editingOrder,
              customer: editingOrder.customer.trim(),
              product: editingOrder.product.trim(),
              amount: Number(editingOrder.amount) || 0,
            }
          : o
      )
    )

    setEditingOrder(null)
    setModal(null)
  }

  const updateStatus = (id, status) => {
    const updatedOrders = orders.map((o) =>
      o.id === id
        ? { ...o, status }
        : o
    )

    persist(updatedOrders)

    if (selectedOrder?.id === id) {
      setSelectedOrder({
        ...selectedOrder,
        status,
      })
    }
  }

  const handleDelete = (id) => {
    if (!confirm('Delete this order?')) return

    persist(
      orders.filter((o) => o.id !== id)
    )

    if (selectedOrder?.id === id) {
      setSelectedOrder(null)
      setModal(null)
    }
  }

  const closeModal = () => {
    setModal(null)
    setSelectedOrder(null)
    setEditingOrder(null)
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-xl font-semibold sm:text-2xl"
            style={{ color: 'var(--color-text)' }}
          >
            Orders
          </h1>

          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--color-text-soft)' }}
          >
            Orders history and management so far.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white sm:w-auto"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          <Plus className="h-4 w-4" />
          Log order
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--color-text-soft)' }}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders..."
            className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-gray-400"
          />
        </div>

        <p
          className="text-xs"
          style={{ color: 'var(--color-text-soft)' }}
        >
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-212.5 text-left text-sm">
          <thead>
            <tr
              className="border-b border-gray-300"
              style={{ backgroundColor: 'var(--color-paper)' }}
            >
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((o) => (
              <tr
                key={o.id}
                className="border-b border-gray-200 last:border-0"
              >
                <td className="px-4 py-3">
                  {o.customer}
                </td>

                <td className="px-4 py-3">
                  {o.product}
                </td>

                <td className="px-4 py-3">
                  {formatKes(o.amount)}
                </td>

                <td className="px-4 py-3">
                  {o.date}
                </td>

                <td className="px-4 py-3">
                  <select
                    value={o.status}
                    onChange={(e) =>
                      updateStatus(o.id, e.target.value)
                    }
                    className="rounded-md border border-gray-300 px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openViewModal(o)}
                      aria-label="View order"
                      title="View order"
                      className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                    >
                      <Eye className="h-4 w-4 text-gray-600" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(o)}
                      aria-label="Edit order"
                      title="Edit order"
                      className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                    >
                      <Pencil className="h-4 w-4 text-gray-600" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(o.id)}
                      aria-label="Delete order"
                      title="Delete order"
                      className="rounded-md p-1.5 transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredOrders.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-xs"
                  style={{ color: 'var(--color-text-soft)' }}
                >
                  {search
                    ? 'No orders match your search.'
                    : 'No orders logged yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Order Modal */}
      {modal === 'add' && (
        <Modal
          title="Log new order"
          description="Add a new customer order to the system."
          onClose={closeModal}
        >
          <form onSubmit={handleAdd}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Customer name">
                <input
                  autoFocus
                  value={form.customer}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      customer: e.target.value,
                    }))
                  }
                  placeholder="Customer name"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Product">
                <input
                  value={form.product}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      product: e.target.value,
                    }))
                  }
                  placeholder="Product"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Amount (KSh)">
                <input
                  type="number"
                  min="0"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      amount: e.target.value,
                    }))
                  }
                  placeholder="Amount"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <ModalActions
              onCancel={closeModal}
              submitText="Log order"
            />
          </form>
        </Modal>
      )}

      {/* View Order Modal */}
      {modal === 'view' && selectedOrder && (
        <Modal
          title="Order details"
          description={`Order ${selectedOrder.id}`}
          onClose={closeModal}
        >
          <div className="space-y-4">
            <DetailRow
              label="Order ID"
              value={selectedOrder.id}
            />

            <DetailRow
              label="Customer"
              value={selectedOrder.customer}
            />

            <DetailRow
              label="Product"
              value={selectedOrder.product}
            />

            <DetailRow
              label="Amount"
              value={formatKes(selectedOrder.amount)}
            />

            <DetailRow
              label="Date"
              value={selectedOrder.date}
            />

            <div>
              <p
                className="text-xs font-semibold"
                style={{ color: 'var(--color-text-soft)' }}
              >
                Status
              </p>

              <select
                value={selectedOrder.status}
                onChange={(e) =>
                  updateStatus(
                    selectedOrder.id,
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium"
              style={{ color: 'var(--color-text)' }}
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {/* Edit Order Modal */}
      {modal === 'edit' && editingOrder && (
        <Modal
          title="Edit order"
          description={`Update order ${editingOrder.id}`}
          onClose={closeModal}
        >
          <form onSubmit={handleEdit}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Customer name">
                <input
                  autoFocus
                  value={editingOrder.customer}
                  onChange={(e) =>
                    setEditingOrder((o) => ({
                      ...o,
                      customer: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Product">
                <input
                  value={editingOrder.product}
                  onChange={(e) =>
                    setEditingOrder((o) => ({
                      ...o,
                      product: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Amount (KSh)">
                <input
                  type="number"
                  min="0"
                  value={editingOrder.amount}
                  onChange={(e) =>
                    setEditingOrder((o) => ({
                      ...o,
                      amount: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Status">
                <select
                  value={editingOrder.status}
                  onChange={(e) =>
                    setEditingOrder((o) => ({
                      ...o,
                      status: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <ModalActions
              onCancel={closeModal}
              submitText="Save changes"
            />
          </form>
        </Modal>
      )}
    </div>
  )
}

function Modal({ title, description, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      <div
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-300 shadow-xl"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5">
          <div className="min-w-0">
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--color-text)' }}
            >
              {title}
            </h2>

            <p
              className="mt-1 text-xs leading-5"
              style={{ color: 'var(--color-text-soft)' }}
            >
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="shrink-0 rounded-md p-1.5 hover:bg-gray-100"
          >
            <X
              className="h-4 w-4"
              style={{ color: 'var(--color-text-soft)' }}
            />
          </button>
        </div>

        <div className="p-5">
          {children}
        </div>
      </div>
    </div>
  )
}

function ModalActions({ onCancel, submitText }) {
  return (
    <div className="mt-5 flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium sm:w-auto"
        style={{ color: 'var(--color-text)' }}
      >
        Cancel
      </button>

      <button
        type="submit"
        className="w-full rounded-md px-4 py-2 text-sm font-medium text-white sm:w-auto"
        style={{ backgroundColor: 'var(--color-signal)' }}
      >
        {submitText}
      </button>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block min-w-0">
      <span
        className="text-xs font-semibold"
        style={{ color: 'var(--color-text-soft)' }}
      >
        {label}
      </span>

      {children}
    </label>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-200 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span
        className="text-xs font-semibold"
        style={{ color: 'var(--color-text-soft)' }}
      >
        {label}
      </span>

      <span
        className="wrap-break-word text-sm font-medium sm:text-right"
        style={{ color: 'var(--color-text)' }}
      >
        {value}
      </span>
    </div>
  )
}