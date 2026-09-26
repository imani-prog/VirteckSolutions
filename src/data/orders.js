// Mock orders data — swap with real backend data once connected.
// Each order references a product from the products catalog.

export const orders = [
  {
    id: 'o1001',
    customer: 'Brian Otieno',
    productId: 'p3',
    product: 'Dell Latitude 5410',
    amount: 58000,
    status: 'Delivered',
    date: '2026-09-24',
    notes: 'Customer requested same-day delivery',
  },
  {
    id: 'o1002',
    customer: 'Mary Wanjiku',
    productId: 'p2',
    product: 'MacBook Air M1',
    amount: 95000,
    status: 'Confirmed',
    date: '2026-09-24',
    notes: 'Paid via M-Pesa',
  },
  {
    id: 'o1003',
    customer: 'Kevin Mwangi',
    productId: 'p4',
    product: 'Thinkpad T480',
    amount: 55000,
    status: 'Pending',
    date: '2026-09-23',
    notes: 'Awaiting payment confirmation',
  },
  {
    id: 'o1004',
    customer: 'Faith Achieng',
    productId: 'p6',
    product: 'Dell XPS 13 9310',
    amount: 95000,
    status: 'Delivered',
    date: '2026-09-23',
    notes: 'Gift wrapped',
  },
  {
    id: 'o1005',
    customer: 'Daniel Kamau',
    productId: 'p8',
    product: 'Galaxy A55 5G',
    amount: 42000,
    status: 'Confirmed',
    date: '2026-09-22',
    notes: 'Customer requested screen protector',
  },
  {
    id: 'o1006',
    customer: 'Grace Njeri',
    productId: 'p7',
    product: 'iPhone 13',
    amount: 68000,
    status: 'Delivered',
    date: '2026-09-22',
    notes: 'Repeat customer',
  },
  {
    id: 'o1007',
    customer: 'Samuel Kiptoo',
    productId: 'p13',
    product: '55A6K 4K UHD Smart TV',
    amount: 54000,
    status: 'Pending',
    date: '2026-09-21',
    notes: 'Delivery scheduled for weekend',
  },
  {
    id: 'o1008',
    customer: 'Lucy Wambui',
    productId: 'p5',
    product: 'HP Spectre x360 13',
    amount: 85000,
    status: 'Cancelled',
    date: '2026-09-21',
    notes: 'Customer changed mind',
  },
  {
    id: 'o1009',
    customer: 'James Ochieng',
    productId: 'p12',
    product: 'S55H Soundbar 2.1ch',
    amount: 17500,
    status: 'Delivered',
    date: '2026-09-20',
    notes: 'Installed by our team',
  },
  {
    id: 'o1010',
    customer: 'Esther Naliaka',
    productId: 'p14',
    product: 'Q6500G 50" QLED',
    amount: 47000,
    status: 'Confirmed',
    date: '2026-09-20',
    notes: 'Wall mount included',
  },
  {
    id: 'o1011',
    customer: 'Peter Kamau',
    productId: 'p1',
    product: 'HP EliteBook 840 G6',
    amount: 62000,
    status: 'Delivered',
    date: '2026-09-19',
    notes: 'Business customer, bulk order inquiry',
  },
  {
    id: 'o1012',
    customer: 'Sarah Muthoni',
    productId: 'p9',
    product: 'Camon 30 Pro',
    amount: 28500,
    status: 'Pending',
    date: '2026-09-19',
    notes: 'Waiting for stock confirmation',
  },
  {
    id: 'o1013',
    customer: 'John Omondi',
    productId: 'p10',
    product: 'WH-CH520 Wireless',
    amount: 6000,
    status: 'Delivered',
    date: '2026-09-18',
    notes: 'Accessories order',
  },
  {
    id: 'o1014',
    customer: 'Alice Wairimu',
    productId: 'p11',
    product: 'Soundcore P40i',
    amount: 5500,
    status: 'Delivered',
    date: '2026-09-18',
    notes: 'Express delivery',
  },
  {
    id: 'o1015',
    customer: 'Michael Otieno',
    productId: 'p15',
    product: 'Apple Pencil (USB-C)',
    amount: 14500,
    status: 'Confirmed',
    date: '2026-09-17',
    notes: 'Bought with iPad',
  },
  {
    id: 'o1016',
    customer: 'Catherine Njoroge',
    productId: 'p16',
    product: 'MX Master 3 Wireless Mouse',
    amount: 8500,
    status: 'Delivered',
    date: '2026-09-17',
    notes: 'Office setup order',
  },
  {
    id: 'o1017',
    customer: 'David Kiprop',
    productId: 'p17',
    product: 'PowerCore 10000 Portable Charger',
    amount: 4000,
    status: 'Pending',
    date: '2026-09-16',
    notes: 'Bulk order for office',
  },
  {
    id: 'o1018',
    customer: 'Ruth Akinyi',
    productId: 'p2',
    product: 'MacBook Air M1',
    amount: 95000,
    status: 'Cancelled',
    date: '2026-09-16',
    notes: 'Found better price elsewhere',
  },
  {
    id: 'o1019',
    customer: 'Thomas Mwangi',
    productId: 'p7',
    product: 'iPhone 13',
    amount: 68000,
    status: 'Delivered',
    date: '2026-09-15',
    notes: 'Insurance included',
  },
  {
    id: 'o1020',
    customer: 'Beatrice Wambui',
    productId: 'p8',
    product: 'Galaxy A55 5G',
    amount: 42000,
    status: 'Confirmed',
    date: '2026-09-15',
    notes: 'Trade-in device included',
  },
]

// Helper function to get orders by status
export const getOrdersByStatus = (status) =>
  orders.filter((order) => order.status === status)

// Helper function to get orders by customer
export const getOrdersByCustomer = (customerName) =>
  orders.filter((order) => 
    order.customer.toLowerCase().includes(customerName.toLowerCase())
  )

// Helper function to get orders by product
export const getOrdersByProduct = (productId) =>
  orders.filter((order) => order.productId === productId)

// Helper function to get recent orders
export const getRecentOrders = (limit = 5) =>
  [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit)