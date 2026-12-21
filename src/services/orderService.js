import {
  createOrder as createLocalOrder,
  getOrders as getLocalOrders,
  markOrderPaid as markLocalOrderPaid,
  updateOrderPaymentStatus as updateLocalPaymentStatus,
  updateOrderStatus as updateLocalOrderStatus,
} from '../data/localData'

const localOrderAdapter = {
  async listOrders() {
    return getLocalOrders().map(normalizeOrder)
  },
  async createOrder(payload) {
    return normalizeOrder(createLocalOrder(payload))
  },
  async updateOrderStatus(id, status) {
    const order = updateLocalOrderStatus(id, status)
    return order ? normalizeOrder(order) : null
  },
  async updatePaymentStatus(id, status, paymentMethod) {
    const order = updateLocalPaymentStatus(id, status, paymentMethod)
    return order ? normalizeOrder(order) : null
  },
  async markOrderPaid(id, paymentMethod) {
    const order = markLocalOrderPaid(id, paymentMethod)
    return order ? normalizeOrder(order) : null
  },
  subscribe(listener) {
    const refresh = async () => listener(await this.listOrders())
    const onStorage = (event) => {
      if (event.key === 'restaurant-local-data' || event.key === 'restaurant-mock-api-db') void refresh()
    }
    window.addEventListener('restaurant-orders-updated', refresh)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('restaurant-orders-updated', refresh)
      window.removeEventListener('storage', onStorage)
    }
  },
}

let orderAdapter = localOrderAdapter

const asNumber = (value, fallback = 0) => {
  const result = Number(value)
  return Number.isFinite(result) ? result : fallback
}
const statusToken = (value, fallback = 'pending') => String(value || fallback).trim().toLowerCase().replace(/[\s-]+/g, '_')

export function normalizeOrder(order = {}) {
  const id = String(order.id ?? order._id ?? order.orderNumber ?? '')
  const rawItems = order.items ?? order.orderItems ?? order.lines ?? []
  const items = (Array.isArray(rawItems) ? rawItems : []).map((line, index) => {
    const item = line.menuItem ?? line.item ?? line.product ?? line
    const quantity = Math.max(1, asNumber(line.quantity ?? line.qty ?? line.count, 1))
    const unitPrice = asNumber(line.unitPrice ?? line.price ?? item.price)
    return {
      ...line,
      id: line.id ?? line._id ?? `${id}-line-${index + 1}`,
      menuItemId: line.menuItemId ?? line.itemId ?? line.menu_item_id ?? item.id ?? null,
      name: item.name ?? item.title ?? line.name ?? 'Menu item',
      quantity,
      unitPrice,
      price: unitPrice,
      lineTotal: asNumber(line.lineTotal, quantity * unitPrice),
    }
  })
  const tableNumber = order.tableNumber ?? order.table?.number ?? order.tableName ?? ''
  const orderType = statusToken(order.orderType ?? order.channel ?? order.fulfillmentType ?? order.serviceType ?? (tableNumber ? 'dine_in' : 'takeaway'), 'dine_in')
  const paymentStatus = statusToken(order.paymentStatus ?? (statusToken(order.status) === 'paid' ? 'paid' : 'unpaid'), 'unpaid')
  const totalAmount = asNumber(order.totalAmount ?? order.total ?? order.amount ?? order.grandTotal, items.reduce((sum, line) => sum + line.lineTotal, 0))
  return {
    ...order,
    id,
    orderNumber: String(order.orderNumber ?? id),
    customerName: order.customerName ?? order.customer?.name ?? order.guest?.name ?? order.customer ?? 'Guest',
    items,
    tableNumber: String(tableNumber),
    orderType,
    totalAmount,
    status: statusToken(order.status),
    paymentStatus,
    createdAt: order.createdAt ?? order.orderDate ?? order.date ?? null,
  }
}

export function configureOrderAdapter(adapter) {
  const required = ['listOrders', 'createOrder', 'updateOrderStatus', 'updatePaymentStatus', 'markOrderPaid']
  if (!adapter || required.some((method) => typeof adapter[method] !== 'function')) {
    throw new TypeError(`Order adapter must implement: ${required.join(', ')}`)
  }
  orderAdapter = adapter
}

export const fetchOrders = () => orderAdapter.listOrders()
export const createRestaurantOrder = (payload) => orderAdapter.createOrder(payload)
export const updateKitchenOrderStatus = (id, status) => orderAdapter.updateOrderStatus(id, status)
export const updatePaymentStatus = (id, status, paymentMethod) => orderAdapter.updatePaymentStatus(id, status, paymentMethod)
export const markOrderPaid = (id, paymentMethod) => orderAdapter.markOrderPaid(id, paymentMethod)
export const subscribeToOrderUpdates = (listener) => orderAdapter.subscribe?.(listener) ?? (() => {})
