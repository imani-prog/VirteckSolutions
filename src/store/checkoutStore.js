import { getOrders, saveOrders } from '../admin/adminStore'

export const DELIVERY_OPTIONS = {
  standard: { label: 'Standard delivery', fee: 0, estimate: '2–4 business days' },
  express: { label: 'Express delivery', fee: 500, estimate: 'Same day in Nairobi' },
}

export function createCheckoutOrder({ customer, form, items, subtotal }) {
  const now = new Date().toISOString()
  const id = `o${Date.now()}`
  const order = {
    id,
    customer: form.fullName,
    customerId: customer?.id || null,
    email: form.email,
    phone: form.phone,
    productId: items[0]?.productId || null,
    product: items.length === 1 ? items[0].product.name : `${items.length} products`,
    amount: subtotal + DELIVERY_OPTIONS[form.deliveryMethod].fee,
    status: 'Pending',
    date: now.slice(0, 10),
    notes: `${DELIVERY_OPTIONS[form.deliveryMethod].label} · ${form.paymentMethod}`,
    items: items.map((item) => ({
      productId: item.productId,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
    })),
    deliveryMethod: form.deliveryMethod,
    paymentMethod: form.paymentMethod,
    shippingAddress: {
      address: form.address,
      city: form.city,
      notes: form.deliveryNotes,
    },
    createdAt: now,
  }

  saveOrders([order, ...getOrders()])
  return order
}
