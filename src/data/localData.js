const DB_KEY = 'restaurant-local-data'
const LEGACY_DB_KEY = 'restaurant-mock-api-db'

const seed = {
  categories: [
    { id: 1, name: 'Starters' }, { id: 2, name: 'Mains' }, { id: 3, name: 'Drinks' }, { id: 4, name: 'Desserts' },
  ],
  menuItems: [
    { id: 1, name: 'Tomato Bruschetta', description: 'Toasted sourdough, ripe tomato, basil and olive oil.', price: 8.5, category: 'Starters', categoryId: 1, available: true, imageUrl: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80' },
    { id: 2, name: 'Crispy Calamari', description: 'Golden calamari with lemon and house herb aioli.', price: 12, category: 'Starters', categoryId: 1, available: true, imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80' },
    { id: 3, name: 'Truffle Mushroom Risotto', description: 'Creamy arborio rice, wild mushrooms and parmesan.', price: 21, category: 'Mains', categoryId: 2, available: true, imageUrl: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80' },
    { id: 4, name: 'Grilled Salmon', description: 'Atlantic salmon, seasonal greens and lemon butter.', price: 26, category: 'Mains', categoryId: 2, available: true, imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80' },
    { id: 5, name: 'Margherita Pizza', description: 'San Marzano tomato, mozzarella and fresh basil.', price: 18, category: 'Mains', categoryId: 2, available: true, imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80' },
    { id: 6, name: 'Fresh Lemonade', description: 'Freshly squeezed lemons with a touch of mint.', price: 5, category: 'Drinks', categoryId: 3, available: true, imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdab0a2b4fb8?auto=format&fit=crop&w=900&q=80' },
    { id: 7, name: 'Chocolate Tart', description: 'Dark chocolate ganache, flaky pastry and cream.', price: 9, category: 'Desserts', categoryId: 4, available: true, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80' },
  ],
  orders: [],
  users: [],
}

function readDatabase() {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY) || localStorage.getItem(LEGACY_DB_KEY))
    if (saved && Array.isArray(saved.menuItems) && Array.isArray(saved.orders)) {
      localStorage.removeItem(LEGACY_DB_KEY)
      return saved
    }
  } catch { /* Use the bundled sample data if saved data is unreadable. */ }
  localStorage.setItem(DB_KEY, JSON.stringify(seed))
  return structuredClone(seed)
}

function writeDatabase(database) {
  localStorage.setItem(DB_KEY, JSON.stringify(database))
  window.dispatchEvent(new Event('restaurant-orders-updated'))
}

export function getMenuItems() { return readDatabase().menuItems }
export function getCategories() { return readDatabase().categories }
export function getOrders() {
  return readDatabase().orders.filter(order => !String(order.id ?? order._id ?? '').startsWith('ORD-DEMO-'))
}

export function createOrder(payload) {
  const database = readDatabase()
  const items = (payload.items || []).map(line => {
    const dish = database.menuItems.find(item => String(item.id) === String(line.menuItemId ?? line.itemId))
    return dish ? { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: Number(line.quantity || 1) } : null
  }).filter(Boolean)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discountAmount = Number(payload.discountAmount || 0)
  const totalAmount = Math.max(0, subtotal - discountAmount + Number(payload.taxAmount || 0) + Number(payload.additionalFee || 0))
  const order = { ...payload, id: `ORD-${Date.now()}`, items, subtotalAmount: subtotal, discountAmount, totalAmount, status: payload.status || 'pending', paymentStatus: payload.paymentStatus || 'unpaid', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  database.orders.unshift(order)
  writeDatabase(database)
  return order
}

export function addItemToOrder(orderId, menuItemId, quantity = 1) {
  const database = readDatabase()
  const order = database.orders.find(row => String(row.id ?? row._id) === String(orderId))
  const menuItem = database.menuItems.find(item => String(item.id) === String(menuItemId))
  if (!order || !menuItem) return null
  order.items ||= []
  const line = order.items.find(item => String(item.menuItemId ?? item.itemId) === String(menuItem.id))
  if (line) line.quantity = Number(line.quantity ?? line.qty ?? 0) + quantity
  else order.items.push({ menuItemId: menuItem.id, name: menuItem.name, price: Number(menuItem.price) || 0, quantity })
  const subtotal = order.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity ?? item.qty ?? 1), 0)
  order.subtotalAmount = subtotal
  order.totalAmount = Math.max(0, subtotal - Number(order.discountAmount || 0) + Number(order.taxAmount || 0) + Number(order.additionalFee || 0))
  order.paymentStatus = 'unpaid'
  writeDatabase(database)
  return order
}

export function updateOrderStatus(id, status) {
  const database = readDatabase()
  const order = database.orders.find(row => [row.id, row._id, row.orderNumber].some(value => value != null && String(value) === String(id)))
  if (!order) return null
  order.status = String(status || 'pending').toLowerCase().replace(/[\s-]+/g, '_')
  order.updatedAt = new Date().toISOString()
  writeDatabase(database)
  return order
}

export function updateOrderPaymentStatus(id, paymentStatus, paymentMethod) {
  const database = readDatabase()
  const order = database.orders.find(row => [row.id, row._id, row.orderNumber].some(value => value != null && String(value) === String(id)))
  if (!order) return null
  order.paymentStatus = String(paymentStatus || 'unpaid').toLowerCase().replace(/[\s-]+/g, '_')
  if (paymentMethod) order.paymentMethod = paymentMethod
  if (order.paymentStatus === 'paid') order.paidAt = new Date().toISOString()
  else delete order.paidAt
  order.updatedAt = new Date().toISOString()
  writeDatabase(database)
  return order
}

export function markOrderPaid(id, paymentMethod) {
  return updateOrderPaymentStatus(id, 'paid', paymentMethod)
}

export function registerLocalUser({ name, email, password }) {
  const database = readDatabase()
  if (database.users.some(user => user.email.toLowerCase() === email.toLowerCase())) throw new Error('An account with that email already exists.')
  const user = { id: `guest-${Date.now()}`, name: name || 'Guest', email, role: 'customer' }
  database.users.push({ ...user, password })
  writeDatabase(database)
  return user
}

export function loginLocalUser({ email, username, password }) {
  const login = String(email || username || '').toLowerCase()
  const database = readDatabase()
  let user
  if ((login === 'admin' || login === 'admin@example.com') && password === 'admin') {
    user = { id: 'admin-1', name: 'Demo Admin', username: 'admin', email: 'admin@example.com', role: 'admin' }
  } else if (login === 'guest@example.com' && password === 'password') {
    user = { id: 'guest-1', name: 'Demo Guest', email: 'guest@example.com', role: 'customer' }
  } else {
    const registered = database.users.find(row => row.email.toLowerCase() === login && row.password === password)
    if (registered) user = { id: registered.id, name: registered.name, email: registered.email, role: registered.role }
  }
  if (!user) throw new Error('Check your email or username and password, then try again.')
  return user
}

export function clearLocalSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}
