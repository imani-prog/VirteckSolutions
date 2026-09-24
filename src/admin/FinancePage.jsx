import { useMemo } from 'react'
import { Wallet, TrendingUp, Clock, Receipt } from 'lucide-react'
import {
  ComposedChart,
  Bar,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { getOrders } from './adminStore'
import { formatKes } from '../config'

/*
 * Weekly revenue and order data for the full year.
 *
 * The chart uses weekly data points, but the X-axis only displays
 * 12 evenly-spaced month labels so the chart remains clean.
 */
const FULL_YEAR_REVENUE = [
  { date: '2026-01-01', revenue: 72000, orders: 4 },
  { date: '2026-01-08', revenue: 86000, orders: 5 },
  { date: '2026-01-15', revenue: 69000, orders: 3 },
  { date: '2026-01-22', revenue: 91000, orders: 4 },
  { date: '2026-01-29', revenue: 78000, orders: 4 },

  { date: '2026-02-05', revenue: 94000, orders: 5 },
  { date: '2026-02-12', revenue: 88000, orders: 4 },
  { date: '2026-02-19', revenue: 97000, orders: 4 },
  { date: '2026-02-26', revenue: 79000, orders: 3 },

  { date: '2026-03-05', revenue: 105000, orders: 5 },
  { date: '2026-03-12', revenue: 98000, orders: 5 },
  { date: '2026-03-19', revenue: 112000, orders: 6 },
  { date: '2026-03-26', revenue: 86000, orders: 4 },

  { date: '2026-04-02', revenue: 101000, orders: 5 },
  { date: '2026-04-09', revenue: 109000, orders: 5 },
  { date: '2026-04-16', revenue: 97000, orders: 4 },
  { date: '2026-04-23', revenue: 114000, orders: 6 },
  { date: '2026-04-30', revenue: 99000, orders: 5 },

  { date: '2026-05-07', revenue: 121000, orders: 6 },
  { date: '2026-05-14', revenue: 134000, orders: 7 },
  { date: '2026-05-21', revenue: 118000, orders: 6 },
  { date: '2026-05-28', revenue: 137000, orders: 6 },

  { date: '2026-06-04', revenue: 108000, orders: 5 },
  { date: '2026-06-11', revenue: 126000, orders: 6 },
  { date: '2026-06-18', revenue: 119000, orders: 5 },
  { date: '2026-06-25', revenue: 115000, orders: 6 },

  { date: '2026-07-02', revenue: 132000, orders: 6 },
  { date: '2026-07-09', revenue: 148000, orders: 7 },
  { date: '2026-07-16', revenue: 139000, orders: 7 },
  { date: '2026-07-23', revenue: 156000, orders: 8 },
  { date: '2026-07-30', revenue: 141000, orders: 7 },

  { date: '2026-08-06', revenue: 152000, orders: 7 },
  { date: '2026-08-13', revenue: 161000, orders: 8 },
  { date: '2026-08-20', revenue: 146000, orders: 7 },
  { date: '2026-08-27', revenue: 175000, orders: 9 },

  { date: '2026-09-03', revenue: 158000, orders: 8 },
  { date: '2026-09-10', revenue: 169000, orders: 8 },
  { date: '2026-09-17', revenue: 181000, orders: 9 },
  { date: '2026-09-24', revenue: 172000, orders: 8 },

  { date: '2026-10-01', revenue: 176000, orders: 9 },
  { date: '2026-10-08', revenue: 188000, orders: 9 },
  { date: '2026-10-15', revenue: 195000, orders: 10 },
  { date: '2026-10-22', revenue: 184000, orders: 9 },
  { date: '2026-10-29', revenue: 201000, orders: 10 },

  { date: '2026-11-05', revenue: 193000, orders: 10 },
  { date: '2026-11-12', revenue: 214000, orders: 11 },
  { date: '2026-11-19', revenue: 207000, orders: 10 },
  { date: '2026-11-26', revenue: 221000, orders: 11 },

  { date: '2026-12-03', revenue: 218000, orders: 11 },
  { date: '2026-12-10', revenue: 237000, orders: 12 },
  { date: '2026-12-17', revenue: 251000, orders: 13 },
  { date: '2026-12-24', revenue: 278000, orders: 14 },
  { date: '2026-12-31', revenue: 246000, orders: 12 },
]

const PAYMENT_METHODS = ['M-Pesa', 'Bank Transfer', 'Cash']

const FALLBACK_TRANSACTIONS = [
  {
    id: 't1',
    customer: 'Brian Otieno',
    product: 'HP EliteBook 840 G6',
    amount: 62000,
    method: 'M-Pesa',
    status: 'Paid',
    date: '2026-09-20',
  },
  {
    id: 't2',
    customer: 'Faith Wanjiru',
    product: 'Galaxy A55 5G',
    amount: 42000,
    method: 'Bank Transfer',
    status: 'Paid',
    date: '2026-09-19',
  },
  {
    id: 't3',
    customer: 'Kevin Mutiso',
    product: 'Soundcore P40i',
    amount: 5500,
    method: 'Cash',
    status: 'Pending',
    date: '2026-09-18',
  },
  {
    id: 't4',
    customer: 'Aisha Noor',
    product: 'Hisense 55A6K TV',
    amount: 54000,
    method: 'M-Pesa',
    status: 'Paid',
    date: '2026-09-17',
  },
]

/*
 * Select 12 evenly-spaced data points for the X-axis.
 *
 * The chart still contains every weekly data point.
 * Only the labels are reduced to 12 so they don't overlap.
 */
function selectEvenlySpacedItems(data, count) {
  if (data.length <= count) return data

  const items = []

  for (let i = 0; i < count; i += 1) {
    const index = Math.round(
      (i * (data.length - 1)) / (count - 1)
    )

    items.push(data[index])
  }

  return items
}

function formatWeekRange(value) {
  const startDate = new Date(`${value}T00:00:00`)

  const endDate = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)

  const startMonth = startDate.toLocaleDateString(undefined, {
    month: 'short',
  })

  const endMonth = endDate.toLocaleDateString(undefined, {
    month: 'short',
  })

  const startYear = startDate.getFullYear()
  const endYear = endDate.getFullYear()

  /*
   * Same month:
   * Jan 1-7, 2026
   */
  if (
    startDate.getMonth() === endDate.getMonth() &&
    startYear === endYear
  ) {
    return `${startDate.toLocaleDateString(undefined, {
      month: 'long',
    })} ${startDate.getDate()}-${endDate.getDate()}, ${endYear}`
  }

  /*
   * Different months:
   * Jan 29 - Feb 4, 2026
   */
  if (startYear === endYear) {
    return `${startMonth} ${startDate.getDate()} - ${endMonth} ${endDate.getDate()}, ${endYear}`
  }

  /*
   * Different years:
   * Dec 29, 2026 - Jan 4, 2027
   */
  return `${startMonth} ${startDate.getDate()}, ${startYear} - ${endMonth} ${endDate.getDate()}, ${endYear}`
}

function formatMonth(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
  })
}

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
      status:
        o.status === 'Cancelled'
          ? 'Refunded'
          : o.status === 'Delivered' || o.status === 'Confirmed'
            ? 'Paid'
            : 'Pending',
      date: o.date,
    }))
  }, [orders])

  const totalRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0)

  const pending = transactions
    .filter((t) => t.status === 'Pending')
    .reduce((sum, t) => sum + t.amount, 0)

  const avgOrderValue = transactions.length
    ? Math.round(
        transactions.reduce((sum, t) => sum + t.amount, 0) /
          transactions.length
      )
    : 0

  const stats = [
    {
      label: 'Revenue this month',
      value: formatKes(totalRevenue),
      icon: Wallet,
    },
    {
      label: 'Pending payments',
      value: formatKes(pending),
      icon: Clock,
    },
    {
      label: 'Average order value',
      value: formatKes(avgOrderValue),
      icon: TrendingUp,
    },
    {
      label: 'Transactions',
      value: transactions.length,
      icon: Receipt,
    },
  ]

  function FinanceChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null

    const revenue = payload.find(
      (p) => p.dataKey === 'revenue'
    )?.value

    const orders = payload.find(
      (p) => p.dataKey === 'orders'
    )?.value

    return (
      <div
        className="rounded-lg border border-gray-300 px-3 py-2 text-xs shadow-md"
        style={{
          backgroundColor: 'var(--color-paper-raised)',
        }}
      >
        <p
          className="font-semibold"
          style={{ color: 'var(--color-text)' }}
        >
          {formatWeekRange(label)}
        </p>

        <p
          className="mt-1 flex items-center gap-1.5"
          style={{ color: 'var(--color-text-soft)' }}
        >
          <span
            className="h-2 w-2 rounded-sm"
            style={{
              backgroundColor: 'var(--color-signal)',
            }}
          />

          Revenue:

          <span
            className="font-medium"
            style={{ color: 'var(--color-text)' }}
          >
            {formatKes(revenue)}
          </span>
        </p>

        <p
          className="mt-1 flex items-center gap-1.5"
          style={{ color: 'var(--color-text-soft)' }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: '#2F6FED',
            }}
          />

          Orders:

          <span
            className="font-medium"
            style={{ color: 'var(--color-text)' }}
          >
            {orders}
          </span>
        </p>
      </div>
    )
  }

  /*
   * Pick 12 dates from the complete weekly dataset.
   *
   * This is what gives the chart the same visual approach as
   * the Untitled UI example:
   *
   *   Jan     Feb     Mar ... Dec
   *
   * while still plotting every weekly point.
   */
  const monthTicks = useMemo(
    () =>
      selectEvenlySpacedItems(FULL_YEAR_REVENUE, 12).map(
        (item) => item.date
      ),
    []
  )

  return (
    <div>
      <h1
        className="text-xl font-semibold sm:text-2xl"
        style={{ color: 'var(--color-text)' }}
      >
        Finance
      </h1>

      <p
        className="mt-1 text-sm"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Revenue and payments confirmed through WhatsApp orders.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-gray-300 p-4"
            style={{
              backgroundColor: 'var(--color-paper-raised)',
            }}
          >
            <Icon
              className="h-5 w-5"
              style={{ color: 'var(--color-signal)' }}
            />

            <p
              className="mt-3 text-xl font-semibold sm:text-2xl"
              style={{ color: 'var(--color-text)' }}
            >
              {value}
            </p>

            <p
              className="mt-0.5 text-xs"
              style={{ color: 'var(--color-text-soft)' }}
            >
              {label}
            </p>
          </div>
        ))}
      </div>

      <div
        className="mt-6 rounded-xl border border-gray-300 p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--color-paper-raised)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className=" text-base font-semibold sm:text-lg"
            style={{ color: 'var(--color-text)' }}
          >
            Revenue &amp; orders — full year
          </h2>

          <div
            className="flex items-center gap-4 text-xs"
            style={{ color: 'var(--color-text-soft)' }}
          >
            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-sm"
                style={{
                  backgroundColor: 'var(--color-signal)',
                }}
              />
              Revenue
            </span>

            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: '#2F6FED',
                }}
              />
              Orders
            </span>
          </div>
        </div>

        <div className="mt-3 h-72">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <ComposedChart
              data={FULL_YEAR_REVENUE}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 18,
              }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--color-line-soft)"
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                interval="preserveStartEnd"
                ticks={monthTicks}
                tickFormatter={formatMonth}
                tick={{
                  fontSize: 12,
                  fill: 'var(--color-text-soft)',
                }}
              />

              <YAxis
                yAxisId="revenue"
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                tick={{
                  fontSize: 11,
                  fill: 'var(--color-text-soft)',
                }}
                tickFormatter={(value) =>
                  `${value / 1000}k`
                }
              />

              <YAxis
                yAxisId="orders"
                orientation="right"
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                tick={{
                  fontSize: 11,
                  fill: 'var(--color-text-soft)',
                }}
              />

              <Tooltip
                content={<FinanceChartTooltip />}
                cursor={{
                  fill: 'var(--color-line-soft)',
                  opacity: 0.4,
                }}
              />

              <Bar
                yAxisId="revenue"
                dataKey="revenue"
                name="Revenue"
                fill="var(--color-signal)"
                radius={[4, 4, 0, 0]}
                maxBarSize={8}
                isAnimationActive={false}
              />

              <Line
                yAxisId="orders"
                dataKey="orders"
                name="Orders"
                type="monotone"
                stroke="#2F6FED"
                strokeWidth={2}
                strokeDasharray="0.1 8"
                strokeLinecap="round"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr
              className="border-b border-gray-300"
              style={{
                backgroundColor: 'var(--color-paper)',
              }}
            >
              <th className="px-4 py-3 font-semibold">
                Customer
              </th>

              <th className="px-4 py-3 font-semibold">
                Product
              </th>

              <th className="px-4 py-3 font-semibold">
                Amount
              </th>

              <th className="px-4 py-3 font-semibold">
                Method
              </th>

              <th className="px-4 py-3 font-semibold">
                Date
              </th>

              <th className="px-4 py-3 font-semibold">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((t) => (
              <tr
                key={t.id}
                className="border-b border-gray-200 last:border-0"
              >
                <td className="px-4 py-3">
                  {t.customer}
                </td>

                <td className="px-4 py-3">
                  {t.product}
                </td>

                <td className="px-4 py-3">
                  {formatKes(t.amount)}
                </td>

                <td className="px-4 py-3">
                  {t.method}
                </td>

                <td className="px-4 py-3">
                  {t.date}
                </td>

                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor:
                        t.status === 'Paid'
                          ? '#DCFCE7'
                          : t.status === 'Pending'
                            ? '#FEF3C7'
                            : '#FEE2E2',

                      color:
                        t.status === 'Paid'
                          ? '#16A34A'
                          : t.status === 'Pending'
                            ? '#B45309'
                            : '#DC2626',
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

      <div
        className="mt-6 rounded-xl border border-gray-300 p-4 text-sm"
        style={{
          backgroundColor: 'var(--color-paper-raised)',
          color: 'var(--color-text-soft)',
        }}
      >
        Monthly revenue trend is placeholder data. The chart
        displays weekly figures throughout the full year, while
        the transaction rows come from your logged orders where
        available, with mock rows shown when none exist yet.
      </div>
    </div>
  )
}