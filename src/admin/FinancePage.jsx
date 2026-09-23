import { useMemo } from 'react'
import { Wallet, TrendingUp, Clock, Receipt } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { getOrders } from './adminStore'
import { formatKes } from '../config'

const MONTHLY_REVENUE = [
  { month: 'Apr', revenue: 420000 },
  { month: 'May', revenue: 510000 },
  { month: 'Jun', revenue: 468000 },
  { month: 'Jul', revenue: 592000 },
  { month: 'Aug', revenue: 634000 },
  { month: 'Sep', revenue: 588000 },
]

const PAYMENT_METHODS = ['M-Pesa', 'Bank Transfer', 'Cash']

const FALLBACK_TRANSACTIONS = [
  { id: 't1', customer: 'Brian Otieno', product: 'HP EliteBook 840 G6', amount: 62000, method: 'M-Pesa', status: 'Paid', date: '2026-09-20' },
  { id: 't2', customer: 'Faith Wanjiru', product: 'Galaxy A55 5G', amount: 42000, method: 'Bank Transfer', status: 'Paid', date: '2026-09-19' },
  { id: 't3', customer: 'Kevin Mutiso', product: 'Soundcore P40i', amount: 5500, method: 'Cash', status: 'Pending', date: '2026-09-18' },
  { id: 't4', customer: 'Aisha Noor', product: 'Hisense 55A6K TV', amount: 54000, method: 'M-Pesa', status: 'Paid', date: '2026-09-17' },
]

export default function FinancePage() {
  const orders = getOrders()

  const transactions = useMemo(() => {
    if (orders.length === 0) return FALLBACK_TRANSACTIONS
    return orders.map((o, i) => ({
      id: o.id,
      customer: o.customer,
      product: o.product,
      amount: o.amount,
      method: PAYMENT_METHODS[i % PAYMENT_METHODS.length],
      status: o.status === 'Cancelled' ? 'Refunded' : o.status === 'Delivered' || o.status === 'Confirmed' ? 'Paid' : 'Pending',
      date: o.date,
    }))
  }, [orders])

  const totalRevenue = transactions.filter((t) => t.status === 'Paid').reduce((sum, t) => sum + t.amount, 0)
  const pending = transactions.filter((t) => t.status === 'Pending').reduce((sum, t) => sum + t.amount, 0)
  const avgOrderValue = transactions.length ? Math.round(transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length) : 0

  const stats = [
    { label: 'Revenue this month', value: formatKes(totalRevenue), icon: Wallet },
    { label: 'Pending payments', value: formatKes(pending), icon: Clock },
    { label: 'Average order value', value: formatKes(avgOrderValue), icon: TrendingUp },
    { label: 'Transactions', value: transactions.length, icon: Receipt },
  ]

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Finance</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>Revenue and payments confirmed through WhatsApp orders.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
            <Icon className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
            <p className="mt-3 font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>{value}</p>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 p-4 sm:p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
        <h2 className="font-display text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>Monthly revenue</h2>
        <div className="mt-3 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MONTHLY_REVENUE} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="financeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2F6FED" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2F6FED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip formatter={(v) => formatKes(v)} />
              <Area type="monotone" dataKey="revenue" stroke="#2F6FED" strokeWidth={2} fill="url(#financeFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300" style={{ backgroundColor: 'var(--color-paper)' }}>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Method</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="border-b border-gray-200 last:border-0">
                <td className="px-4 py-3">{t.customer}</td>
                <td className="px-4 py-3">{t.product}</td>
                <td className="px-4 py-3">{formatKes(t.amount)}</td>
                <td className="px-4 py-3">{t.method}</td>
                <td className="px-4 py-3">{t.date}</td>
                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: t.status === 'Paid' ? '#DCFCE7' : t.status === 'Pending' ? '#FEF3C7' : '#FEE2E2',
                      color: t.status === 'Paid' ? '#16A34A' : t.status === 'Pending' ? '#B45309' : '#DC2626',
                    }}
                  >
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 p-4 text-sm" style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-text-soft)' }}>
        Monthly revenue trend is placeholder data. Transaction rows come from your logged orders where available, with mock rows shown when none exist yet.
      </div>
    </div>
  )
}