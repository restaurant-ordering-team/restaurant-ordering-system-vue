<script setup>
import { computed, onBeforeUnmount, onMounted, nextTick, ref, watch } from 'vue'
import { clearLocalSession, getCategories, getMenuItems } from '../../data/localData'
import { fetchOrders, subscribeToOrderUpdates, updateKitchenOrderStatus } from '../../services/orderService'
import { teamMembers } from '../../stores/team'
import { getCurrentUser, getUserInitials, getUserName, getUserRoleLabel } from '../../utils/currentUser'

const period = ref('Today')
const searchQuery = ref('')
const searchFocused = ref(false)
const mobileNavOpen = ref(false)
const currentPage = ref(1)
const rowsPerPage = 10
const rawOrders = ref([])
const menuItems = ref([])
const categories = ref([])
const dashboardLoading = ref(true)
const dashboardError = ref('')
const isOffline = ref(true)
const notificationOpen = ref(false)
const profileOpen = ref(false)
const notificationsRead = ref(false)
const selectedOrder = ref(null)
const statusDraft = ref('')
const statusUpdating = ref(false)
const statusError = ref('')
const statusSaved = ref(false)
const adminProfile = getCurrentUser()
const adminName = getUserName(adminProfile)
const adminTitle = getUserRoleLabel(adminProfile)
const adminInitials = getUserInitials(adminProfile)
const periods = ['Today', 'This Week', 'This Month']
const navigation = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z', active: true },
  { label: 'Manage Users', to: '/admin/users', icon: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-7.5a4 4 0 0 1 0 7.8M20 21v-2a4 4 0 0 0-3-3.9' },
  { label: 'Manage Menu', to: '/admin/menu', icon: 'M4 5h16M4 12h16M4 19h16M8 3v4M16 10v4M10 17v4' },
  { label: 'Manage Tables', to: '/admin/tables', icon: 'M3 8h18v8H3zM6 16v4M18 16v4M6 8V5h12v3' },
  { label: 'Manage Orders', to: '/admin/orders', icon: 'M6 3h12v18H6zM9 7h6M9 11h6M9 15h4' },
  { label: 'View Reports', to: '/admin/reports', icon: 'M4 20V9m5 11V4m5 16v-8m5 8V6' },
  { label: 'Analytics', to: '/admin/analytics', icon: 'M3 17 9 11l4 4 8-9M15 6h6v6' },
  { label: 'Export Data', to: '/admin/export', icon: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4' },
  { label: 'System Settings', to: '/admin/settings', icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6' },
  { label: 'Backup Data', to: '/admin/backup', icon: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4' },
]
function statusClass(value) {
  const status = String(value || 'pending').toLowerCase().replaceAll('_', ' ').trim()
  if (status === 'in kitchen' || status === 'ready') return 'in-kitchen'
  return status.replaceAll(' ', '-')
}
function statusLabel(value) {
  const status = String(value || 'pending').toLowerCase().replaceAll('_', ' ').trim()
  return status.replace(/\b\w/g, letter => letter.toUpperCase())
}
function orderLines(order) {
  const lines = order.items || order.orderItems || order.lines || []
  return Array.isArray(lines) ? lines : []
}
function dateValue(order) { return order.createdAt || order.orderDate || order.date || order.created_at || null }
function numberValue(value) { const number = Number(value); return Number.isFinite(number) ? number : 0 }
function orderAmount(order) { return numberValue(order.totalAmount ?? order.total ?? order.amount ?? order.grandTotal) }
function money(value) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(numberValue(value)) }
function orderTimestamp(order) { const value = dateValue(order); const timestamp = value ? new Date(value).getTime() : 0; return Number.isFinite(timestamp) ? timestamp : 0 }
function isInSelectedPeriod(order) {
  const timestamp = orderTimestamp(order)
  if (!timestamp) return true
  const date = new Date(timestamp)
  const now = new Date()
  if (period.value === 'Today') return date.toDateString() === now.toDateString()
  if (period.value === 'This Month') return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
  const start = new Date(now)
  const day = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - day)
  start.setHours(0, 0, 0, 0)
  return date >= start
}
const periodOrders = computed(() => rawOrders.value.filter(isInSelectedPeriod))
const normalizedOrders = computed(() => periodOrders.value.map((order) => {
  const customer = order.customer?.name || order.customerName || order.guest?.name || order.user?.name || order.customer || order.guestName || 'Guest'
  const table = order.table?.name || order.tableName || order.tableNumber || order.area || order.serviceType || '—'
  const timestamp = orderTimestamp(order)
  const status = String(order.status || 'Pending').replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  return {
    id: String(order.orderNumber || order.id || order._id || '—').startsWith('#') ? String(order.orderNumber || order.id || order._id || '—') : `#${order.orderNumber || order.id || order._id || '—'}`,
    customer: typeof customer === 'string' ? customer : 'Guest',
    table: typeof table === 'string' || typeof table === 'number' ? String(table) : table.label || table.number || '—',
    items: orderLines(order).length,
    itemNames: orderLines(order).map((line) => {
      const referenceId = line.menuItemId || line.itemId || line.menu_item_id
      const catalogItem = referenceId ? menuItems.value.find((entry) => String(entry.id ?? entry._id) === String(referenceId)) : null
      const item = line.menuItem || line.item || line.product || catalogItem || line
      return item.name || item.title || line.name || ''
    }).join(' '),
    amount: money(orderAmount(order)),
    amountValue: orderAmount(order),
    status,
    time: timestamp ? new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(timestamp) : '—',
    raw: order,
  }
}).sort((a, b) => orderTimestamp(b.raw) - orderTimestamp(a.raw)))
const stats = computed(() => {
  const grossSales = periodOrders.value.reduce((total, order) => total + orderAmount(order), 0)
  const guests = new Set(periodOrders.value.map((order) => order.customerId || order.guestId || order.customer?.id || order.user?.id || order.customer?.name || order.customerName).filter(Boolean))
  return [
        { label: 'Gross Sales', value: dashboardLoading.value ? 'Loading...' : money(grossSales), delta: 'From orders', note: `${periodOrders.value.length} orders`, icon: '$', tone: 'blue' },
    { label: 'Total Tickets', value: dashboardLoading.value ? 'Loading...' : `${periodOrders.value.length} Orders`, delta: 'Selected period', note: period.value, icon: '#', tone: 'indigo' },
    { label: 'Total Guests', value: dashboardLoading.value ? 'Loading...' : guests.size ? `${guests.size} Guests` : '—', delta: 'From orders', note: 'Unique customers', icon: 'G', tone: 'green' },
    { label: 'Floor & Kitchen Staff', value: teamMembers.value.length, delta: 'Team directory', note: `${teamMembers.value.filter(user => user.active).length} active on shift`, icon: 'S', tone: 'gray' },
  ]
})
const orders = computed(() => normalizedOrders.value)
const notificationItems = computed(() => normalizedOrders.value.slice(0, 4))
const filteredOrders = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return orders.value
  return orders.value.filter((order) => [order.id, order.customer, order.table, order.items, order.itemNames, order.status, order.amount].some((value) => String(value).toLowerCase().includes(query)))
})
const matchingMenuItems = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return []
  return menuItems.value.filter(item => `${item.name || item.title || ''} ${item.category?.name || item.category || item.categoryName || ''} ${item.description || ''}`.toLowerCase().includes(query)).slice(0, 5)
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredOrders.value.length / rowsPerPage)))
const visibleOrders = computed(() => filteredOrders.value.slice((currentPage.value - 1) * rowsPerPage, currentPage.value * rowsPerPage))
const pageNumbers = computed(() => {
  const start = Math.max(1, Math.min(currentPage.value - 2, pageCount.value - 4))
  const end = Math.min(pageCount.value, start + 4)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
})
const selectedOrderLines = computed(() => {
  if (!selectedOrder.value) return []
  return orderLines(selectedOrder.value.raw).map((line) => {
    const referenceId = line.menuItemId || line.itemId || line.menu_item_id
    const catalogItem = referenceId ? menuItems.value.find((entry) => String(entry.id ?? entry._id) === String(referenceId)) : null
    const item = line.menuItem || line.item || line.product || catalogItem || line
    const quantity = numberValue(line.quantity ?? line.count ?? 1)
    const price = numberValue(line.unitPrice ?? line.price ?? item.price)
    return { name: item.name || item.title || line.name || 'Menu item', quantity, price, total: quantity * price }
  })
})
const orderRange = computed(() => {
  if (filteredOrders.value.length === 0) return 'No matching orders'
  const first = (currentPage.value - 1) * rowsPerPage + 1
  const last = Math.min(currentPage.value * rowsPerPage, filteredOrders.value.length)
  const suffix = searchQuery.value.trim() ? 'matching orders' : 'orders'
  return `Showing ${first}-${last} of ${filteredOrders.value.length} ${suffix}`
})
const selectedOrderSubtotal = computed(() => selectedOrderLines.value.reduce((sum, line) => sum + line.total, 0))
const selectedOrderDate = computed(() => {
  const value = selectedOrder.value && dateValue(selectedOrder.value.raw)
  if (!value) return 'Not provided'
  const parsed = new Date(value)
  return Number.isNaN(parsed.valueOf()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(parsed)
})
watch(searchQuery, () => { currentPage.value = 1 })
watch(pageCount, count => { if (currentPage.value > count) currentPage.value = count })

function openOrder(order) {
  selectedOrder.value = order
  statusDraft.value = String(order.raw.status || 'pending').toLowerCase().replaceAll(' ', '_')
  statusError.value = ''
  statusSaved.value = false
}
function closeOrder() {
  selectedOrder.value = null
  statusError.value = ''
  statusSaved.value = false
}
async function updateSelectedStatus() {
  if (!selectedOrder.value || !statusDraft.value) return
  statusUpdating.value = true
  statusError.value = ''
  statusSaved.value = false
  const selected = selectedOrder.value
  const rawId = selected.raw.id || selected.raw._id || selected.raw.orderNumber
  try {
    const updated = await updateKitchenOrderStatus(rawId, statusDraft.value)
    if (updated) Object.assign(selected.raw, updated)
    selectedOrder.value = { ...selected, status: String(selected.raw.status).replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) }
    statusSaved.value = true
  } catch (error) {
    statusError.value = error.message || 'Unable to update this order.'
  } finally {
    statusUpdating.value = false
  }
}

function exportOrders() {
  const headers = ['Order ID', 'Customer', 'Table / Area', 'Items', 'Amount', 'Status', 'Time']
  const rows = filteredOrders.value.map((order) => [order.id, order.customer, order.table, order.items, order.amount, order.status, order.time])
  const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'restaurant-orders.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const topItems = computed(() => {
  const itemTotals = new Map()
  for (const order of periodOrders.value) {
    for (const line of orderLines(order)) {
      const referenceId = line.menuItemId || line.itemId || line.menu_item_id
      const catalogItem = referenceId ? menuItems.value.find((entry) => String(entry.id ?? entry._id) === String(referenceId)) : null
      const item = line.menuItem || line.item || line.product || catalogItem || line
      const name = item.name || item.title
      if (!name) continue
      const quantity = numberValue(line.quantity ?? line.count ?? 1)
      const unitPrice = numberValue(line.unitPrice ?? line.price ?? item.price)
      const current = itemTotals.get(name) || { name, count: 0, revenue: 0, orderCount: 0, image: item.imageUrl || item.image || item.imagePath }
      current.count += quantity
      current.revenue += unitPrice * quantity
      current.orderCount += 1
      itemTotals.set(name, current)
    }
  }
  return [...itemTotals.values()].sort((a, b) => b.count - a.count).slice(0, 4).map((item, index) => ({
    ...item,
    sold: `${item.count} sold`,
    amount: money(item.revenue),
    rank: `#${index + 1}`,
    color: ['risotto', 'salmon', 'burger', 'pizza'][index],
  }))
})
const channelRows = computed(() => {
  const definitions = [
    { key: 'dine-in', label: 'Dine-In' },
    { key: 'takeout', label: 'Takeout' },
    { key: 'delivery', label: 'Delivery' },
  ]
  const counts = Object.fromEntries(definitions.map(channel => [channel.key, 0]))
  for (const order of periodOrders.value) {
    const orderType = [order.channel, order.orderType, order.fulfillmentType, order.serviceType, order.order_type, order.deliveryMethod, order.fulfillmentMethod]
      .filter(Boolean).join(' ').toLowerCase().replaceAll('_', '-')
    const location = [order.tableNumber, order.tableId, order.table?.number, order.table?.name, order.tableName, order.area]
      .filter(Boolean).join(' ').toLowerCase()
    const hasTable = Boolean(order.tableNumber || order.tableId || order.table?.number || order.table?.name || order.tableName)
    const key = /delivery|curbside/.test(`${orderType} ${location}`) ? 'delivery'
      : /take.?out|pickup|counter/.test(`${orderType} ${location}`) ? 'takeout'
        : /dine|table|restaurant|on.?site/.test(orderType) || hasTable ? 'dine-in' : 'takeout'
    counts[key] += 1
  }
  const total = periodOrders.value.length
  const percentages = definitions.map(channel => total ? counts[channel.key] / total * 100 : 0)
  const rounded = percentages.map(Math.floor)
  let remainder = total ? 100 - rounded.reduce((sum, value) => sum + value, 0) : 0
  const remainderOrder = percentages.map((value, index) => ({ index, fraction: value - rounded[index] })).sort((a, b) => b.fraction - a.fraction)
  for (let index = 0; index < remainder; index += 1) rounded[remainderOrder[index % remainderOrder.length].index] += 1
  return definitions.map((channel, index) => {
    const count = counts[channel.key]
    return { ...channel, count, percentage: rounded[index] }
  })
})
const channelGradient = computed(() => {
  const portions = channelRows.value.map((channel) => channel.percentage)
  if (!periodOrders.value.length) return 'conic-gradient(#e6edf5 0 100%)'
  const first = portions[0]
  const second = first + portions[1]
  return 'conic-gradient(#168bf5 0 ' + first + '%, #65a2ff ' + first + '% ' + second + '%, #b8d8f8 ' + second + '% 100%)'
})
const revenueSeries = computed(() => {
  if (period.value === 'Today') {
    const hourlyRevenue = Array(24).fill(0)
    for (const order of periodOrders.value) {
      const timestamp = orderTimestamp(order)
      if (!timestamp) continue
      const date = new Date(timestamp)
      if (date.toDateString() === new Date().toDateString()) hourlyRevenue[date.getHours()] += orderAmount(order)
    }
    return hourlyRevenue.map((value, hour) => ({ label: `${hour % 12 || 12}${hour < 12 ? 'a' : 'p'}`, value }))
  }
  if (period.value === 'This Month') {
    const now = new Date()
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const dailyRevenue = Array(daysInMonth).fill(0)
    for (const order of periodOrders.value) {
      const timestamp = orderTimestamp(order)
      if (!timestamp) continue
      const date = new Date(timestamp)
      if (date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()) {
        dailyRevenue[date.getDate() - 1] += orderAmount(order)
      }
    }
    return dailyRevenue.map((value, index) => ({ label: String(index + 1), value }))
  }
  const monday = new Date()
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + index)
    const value = periodOrders.value.filter((order) => {
      const timestamp = orderTimestamp(order)
      return timestamp && new Date(timestamp).toDateString() === day.toDateString()
    }).reduce((sum, order) => sum + orderAmount(order), 0)
    return { label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index], value }
  })
})
const revenueMax = computed(() => {
  const highest = Math.max(...revenueSeries.value.map(day => day.value), 0)
  return highest > 0 ? highest * 1.12 : 100
})
const revenueTicks = computed(() => [revenueMax.value, revenueMax.value * .75, revenueMax.value * .5, revenueMax.value * .25, 0])
const revenueAverage = computed(() => revenueSeries.value.reduce((sum, day) => sum + day.value, 0) / Math.max(revenueSeries.value.length, 1))
const revenueBars = computed(() => {
  const slot = 620 / revenueSeries.value.length
  return revenueSeries.value.map((point, index) => {
    const height = point.value / revenueMax.value * 170
    return { x: index * slot + slot * .2, y: 213 - height, width: slot * .6, height }
  })
})
const targetLineY = computed(() => 213 - (revenueAverage.value / revenueMax.value) * 170)
const targetLinePath = computed(() => {
  return `M0 ${targetLineY.value}H620`
})
const peakDay = computed(() => revenueSeries.value.reduce((peak, day) => day.value > peak.value ? day : peak, { label: '—', value: 0 }))

async function loadDashboard() {
  dashboardLoading.value = true
  await nextTick()
  try {
    rawOrders.value = await fetchOrders()
    menuItems.value = getMenuItems()
    categories.value = getCategories()
    dashboardError.value = 'Local demo data'
  } catch (error) {
    dashboardError.value = error.message || 'Could not load local dashboard data.'
  } finally {
    dashboardLoading.value = false
  }
}
function handleGlobalKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    document.querySelector('.dashboard-search input')?.focus()
    return
  }
  if (event.key === 'Escape') {
    closeOrder()
    searchFocused.value = false
    mobileNavOpen.value = false
  }
}
let stopOrderUpdates = () => {}
function applyOrderSnapshot(latestOrders) {
  rawOrders.value = latestOrders
  if (!selectedOrder.value) return
  const selectedId = String(selectedOrder.value.raw.id || selectedOrder.value.raw._id || selectedOrder.value.raw.orderNumber)
  const currentOrder = latestOrders.find(order => String(order.id || order._id || order.orderNumber) === selectedId)
  if (!currentOrder) { closeOrder(); return }
  selectedOrder.value = {
    ...selectedOrder.value,
    raw: currentOrder,
    status: String(currentOrder.status || 'pending').replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase()),
  }
  if (!statusUpdating.value) statusDraft.value = String(currentOrder.status || 'pending')
}
onMounted(() => {
  void loadDashboard()
  stopOrderUpdates = subscribeToOrderUpdates(applyOrderSnapshot)
  window.addEventListener('keydown', handleGlobalKeydown)
})
onBeforeUnmount(() => {
  stopOrderUpdates()
  window.removeEventListener('keydown', handleGlobalKeydown)
})
watch(period, () => { currentPage.value = 1 })

function toggleNotifications() {
  notificationOpen.value = !notificationOpen.value
  profileOpen.value = false
  if (notificationOpen.value) notificationsRead.value = true
}
function toggleProfile() {
  profileOpen.value = !profileOpen.value
  notificationOpen.value = false
}
function closeHeaderMenus() {
  notificationOpen.value = false
  profileOpen.value = false
}
function handleLogout() {
  clearLocalSession()
  window.location.href = '/admin/login'
}
</script>

<template>
  <main class="admin-dashboard" @click="closeHeaderMenus">
    <aside class="admin-sidebar" :class="{ 'mobile-open': mobileNavOpen }">
      <div class="admin-brand-wrap"><a class="admin-brand" href="/admin"><span class="brand-symbol">R</span><span>RestoAdmin</span></a><button class="mobile-nav-toggle" type="button" :aria-expanded="mobileNavOpen" aria-controls="admin-navigation" :aria-label="mobileNavOpen ? 'Close navigation' : 'Open navigation'" @click="mobileNavOpen = !mobileNavOpen"><span></span><span></span><span></span></button></div>
      <nav id="admin-navigation" class="admin-nav" :class="{ 'mobile-open': mobileNavOpen }" aria-label="Admin navigation">
        <a v-for="item in navigation" :key="item.label" :href="item.to" :class="{ active: item.active }">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path :d="item.icon" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
          <span>{{ item.label }}</span>
        </a>
      </nav>
      <button class="logout-link" :class="{ 'mobile-open': mobileNavOpen }" type="button" @click="handleLogout"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 17l5-5-5-5m5 5H3m9-9h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Logout</button>
    </aside>

    <section class="dashboard-main">
      <header class="dashboard-topbar">
        <div class="mobile-brand">RestoAdmin</div>
        <div class="dashboard-search-wrap"><label class="dashboard-search"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4.3 4.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><input v-model="searchQuery" type="search" placeholder="Search orders, customers, tables, menu..." @focus="searchFocused = true" @keydown.esc="searchFocused = false" /><button v-if="searchQuery" type="button" class="clear-search" aria-label="Clear search" @click="searchQuery = ''; searchFocused = false">×</button></label><div v-if="searchFocused && searchQuery.trim()" class="search-results"><p>Matching menu items</p><button v-for="item in matchingMenuItems" :key="item.id ?? item._id ?? item.name" type="button" @mousedown.prevent="searchQuery = item.name || item.title; searchFocused = false"><span>{{ item.name || item.title }}</span><small>{{ item.category?.name || item.category || item.categoryName || 'Menu item' }} <b>{{ money(item.price) }}</b></small></button><span v-if="!matchingMenuItems.length" class="search-empty">No menu items found. Orders, customers and tables are still filtered below.</span></div></div>
        <span class="role-pill">{{ adminTitle }}</span>
        <span v-if="isOffline" class="offline-pill" :title="dashboardError">Demo data</span>
        <div class="header-popovers">
          <div class="popover-anchor">
            <button class="notification" type="button" :aria-expanded="notificationOpen" aria-label="Notifications" @click.stop="toggleNotifications">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
              <i v-if="notificationItems.length && !notificationsRead"></i>
            </button>
            <section v-if="notificationOpen" class="header-dropdown notification-dropdown" aria-label="Recent order notifications" @click.stop>
              <header><div><b>Order updates</b><small>Recent activity from your orders</small></div><button type="button" aria-label="Close notifications" @click="notificationOpen = false">×</button></header>
              <p v-if="!notificationItems.length" class="dropdown-empty">You're all caught up.</p>
              <ul v-else><li v-for="order in notificationItems" :key="order.id"><span class="notification-mark"></span><span><b>{{ order.id }}</b><small>{{ order.status }} · {{ order.time }}</small></span></li></ul>
            </section>
          </div>
          <div class="popover-anchor">
            <button class="profile-trigger" type="button" :aria-expanded="profileOpen" @click.stop="toggleProfile">
              <span class="avatar">{{ adminInitials }}</span><span class="profile-name"><b>{{ adminName }}</b><small>{{ adminTitle }}</small></span><span class="profile-chevron">⌄</span>
            </button>
            <section v-if="profileOpen" class="header-dropdown profile-dropdown" aria-label="Profile menu" @click.stop>
              <div class="dropdown-user"><span class="avatar">{{ adminInitials }}</span><span><b>{{ adminName }}</b><small>{{ adminTitle }}</small></span></div>
              <a href="/admin">Dashboard</a>
              <button class="dropdown-logout" type="button" @click="handleLogout"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 17l5-5-5-5m5 5H3m9-9h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Sign out</button>
            </section>
          </div>
        </div>
      </header>

      <div class="dashboard-content">
        <div v-if="isOffline" class="offline-banner" role="status" :title="dashboardError">
          <span>Local demo data is active. Orders and status changes save in this browser.</span>
          <button type="button" :disabled="dashboardLoading" @click="loadDashboard">{{ dashboardLoading ? 'Refreshing…' : 'Refresh data' }}</button>
        </div>
        <div class="dashboard-title-row">
          <div><p class="live-state"><i></i> LIVE OPERATIONS <span>•</span> FLOOR ACTIVE</p><h1>Dashboard Overview <span>—</span> Grand Central<br class="title-break" /> Bistro</h1></div>
          <div class="title-actions"><div class="period-switch"><button v-for="item in periods" :key="item" type="button" :class="{ selected: period === item }" @click="period = item">{{ item }}</button></div><button class="export-button" type="button" @click="exportOrders"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Quick Export</button></div>
        </div>

        <section class="stat-grid" aria-label="Restaurant summary">
          <article v-for="stat in stats" :key="stat.label" class="stat-card">
            <div class="stat-top"><span>{{ stat.label }}</span><b :class="`tone-${stat.tone}`">{{ stat.icon }}</b></div>
            <strong class="stat-value">{{ stat.value }}</strong>
            <div class="stat-foot"><em :class="{ 'staff-coverage': stat.tone === 'gray' }">{{ stat.delta }}</em><span>{{ stat.note }}</span></div>
          </article>
        </section>

        <section class="analytics-grid">
          <article class="panel revenue-panel">
            <div class="panel-heading"><div><h2>Revenue</h2><p>{{ period === 'Today' ? 'Revenue by hour' : period === 'This Week' ? 'Revenue by day this week' : 'Revenue by day this month' }}</p></div><div class="chart-legend"><span><i></i>Revenue</span><span class="target-legend"><i></i>Average Target {{ money(revenueAverage) }}</span></div></div>
            <div class="chart-wrap">
              <div class="chart-y-labels"><span v-for="tick in revenueTicks" :key="tick">{{ money(tick) }}</span></div>
              <svg class="revenue-chart" viewBox="0 0 620 240" preserveAspectRatio="none" role="img" :aria-label="`Revenue by ${period === 'Today' ? 'hour' : 'day'} for ${period}`">
                <path class="grid-line" d="M0 43H620M0 85.5H620M0 128H620M0 170.5H620M0 213H620"/>
                <path class="target-line" :d="targetLinePath"/>
                <text class="target-value-label" x="616" :y="Math.max(15, targetLineY - 6)" text-anchor="end">{{ money(revenueAverage) }}</text>
                <rect v-for="(bar, index) in revenueBars" :key="revenueSeries[index].label" class="revenue-bar" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" rx="2"/>
              </svg>
              <div class="chart-x-labels"><template v-for="(day, index) in revenueSeries" :key="day.label"><span v-if="(period !== 'Today' || index % 2 === 0) && (period !== 'This Month' || index % 3 === 0 || index === revenueSeries.length - 1)">{{ day.label }}</span></template></div>
              <div v-if="peakDay.value > 0" class="peak-tip"><b>Peak: {{ peakDay.label }}</b><span>{{ money(peakDay.value) }}</span></div>
            </div>
          </article>

          <article class="panel channel-panel">
            <div class="panel-heading"><div><h2>Channel Distribution</h2><p>Customer dining flow breakdown</p></div><span class="small-chip">{{ period }}</span></div>
            <div class="donut-area"><div class="donut" :style="{ background: channelGradient }"><div><strong>{{ periodOrders.length.toLocaleString() }}</strong><span>TOTAL ORDERS</span></div></div></div>
            <ul class="channel-list"><li v-for="(channel, index) in channelRows" :key="channel.label"><span><i class="channel-dot" :class="['dinein', 'pickup', 'delivery'][index]"></i>{{ channel.label }}</span><span>{{ channel.count }} orders <b>{{ channel.percentage }}%</b></span></li></ul>
          </article>
        </section>

        <section class="lower-grid">
          <article id="orders" class="panel orders-panel">
            <div class="panel-heading"><div class="orders-title"><h2>Recent Live Orders</h2><span class="live-chip">Active Floor</span></div><a href="#orders">View All <span>→</span></a></div>
            <div class="orders-table-wrap"><table><thead><tr><th>Order ID</th><th>Customer</th><th>Table / Area</th><th>Items</th><th>Amount</th><th>Status</th><th>Time</th></tr></thead><tbody><tr v-if="dashboardLoading"><td colspan="7"><span class="table-loading"><i></i> Loading local orders…</span></td></tr><tr v-for="order in visibleOrders" :key="order.id" class="order-row" tabindex="0" @click="openOrder(order)" @keydown.enter="openOrder(order)" @keydown.space.prevent="openOrder(order)"><td><button type="button" class="order-id-link" @click.stop="openOrder(order)">{{ order.id }}</button></td><td>{{ order.customer }}</td><td><span class="table-tag">{{ order.table }}</span></td><td>{{ order.items }}</td><td>{{ order.amount }}</td><td><span class="status-tag" :class="statusClass(order.raw.status)">{{ statusLabel(order.raw.status) }}</span></td><td class="muted-cell">{{ order.time }}</td></tr><tr v-if="!dashboardLoading && visibleOrders.length === 0"><td colspan="7" class="no-results">No orders match your search.</td></tr></tbody></table></div>
            <div class="table-footer"><span>{{ orderRange }}</span><div class="pagination-controls"><button type="button" :disabled="currentPage === 1" aria-label="Previous page" @click="currentPage = Math.max(1, currentPage - 1)">Prev</button><button v-for="page in pageNumbers" :key="page" type="button" :aria-label="`Page ${page}`" :aria-current="currentPage === page ? 'page' : undefined" :class="{ 'current-page': currentPage === page }" @click="currentPage = page">{{ page }}</button><button type="button" :disabled="currentPage >= pageCount" aria-label="Next page" @click="currentPage = Math.min(pageCount, currentPage + 1)">Next</button></div></div>
          </article>

          <div class="side-stack">
            <article class="panel occupancy-panel"><div class="panel-heading"><div><h2>Floor & Kitchen Pace</h2><p>Table Occupancy <strong>24 / 32 Tables (75%)</strong></p></div><i class="online-dot"></i></div><div class="occupancy-track"><span></span></div><div class="pace-grid"><div><small>AVG PREP TIME</small><strong>18 <small>mins</small></strong><span class="good-text">◎ Target: &lt;20m</span></div><div><small>TICKET BACKLOG</small><strong>6 <small>tickets</small></strong><span>◷ Normal flow</span></div></div></article>
            <article class="panel top-items-panel"><div class="panel-heading"><h2>Top Menu Performers</h2><span class="small-chip">Today</span></div><ul class="top-items"><li v-for="item in topItems" :key="item.name"><span class="food-thumb" :class="item.color">{{ item.name.slice(0, 1) }}</span><span class="item-copy"><b>{{ item.name }}</b><small>{{ item.sold }}</small></span><span class="item-amount"><b>{{ item.amount }}</b><small>Rank {{ item.rank }}</small></span></li></ul><a class="inventory-link" href="#menu">Manage Menu Inventory <span>→</span></a></article>
          </div>
        </section>
      </div>
    </section>
    <Teleport to="body">
      <div v-if="selectedOrder" class="order-drawer-backdrop" @click.self="closeOrder">
        <aside class="order-drawer" role="dialog" aria-modal="true" :aria-label="'Order details ' + selectedOrder.id">
          <header class="drawer-header"><div><span class="drawer-eyebrow">ORDER DETAILS</span><h2>{{ selectedOrder.id }}</h2></div><button type="button" aria-label="Close order details" @click="closeOrder">×</button></header>
          <section class="drawer-section"><h3>Customer</h3><p class="drawer-customer">{{ selectedOrder.customer }}</p><p class="drawer-muted">{{ selectedOrder.raw.customer?.phone || selectedOrder.raw.phone || selectedOrder.raw.customerPhone || 'Phone number not provided' }}</p></section>
          <section class="drawer-section drawer-facts"><div><span>Table / Area</span><strong>{{ selectedOrder.table }}</strong></div><div><span>Order date & time</span><strong>{{ selectedOrderDate }}</strong></div><div><span>Payment method</span><strong>{{ statusLabel(String(selectedOrder.raw.paymentMethod || selectedOrder.raw.payment?.method || 'Not provided').replaceAll('-', ' ')) }}</strong></div><div><span>Current status</span><strong><span class="status-tag" :class="statusClass(selectedOrder.raw.status)">{{ statusLabel(selectedOrder.raw.status) }}</span></strong></div></section>
          <section class="drawer-section"><h3>Ordered items</h3><ul class="drawer-lines"><li v-for="(line, index) in selectedOrderLines" :key="index"><span><b>{{ line.name }}</b><small>Qty {{ line.quantity }} · {{ money(line.price) }} each</small></span><strong>{{ money(line.total) }}</strong></li><li v-if="!selectedOrderLines.length" class="drawer-muted">Item details are unavailable.</li></ul></section>
          <div class="drawer-costs"><div><span>Subtotal</span><strong>{{ money(selectedOrderSubtotal) }}</strong></div><div class="drawer-total"><span>Total price</span><strong>{{ money(orderAmount(selectedOrder.raw)) }}</strong></div></div>
          <section class="drawer-section status-editor"><label for="order-status">Update order status</label><select id="order-status" v-model="statusDraft"><option value="pending">Pending</option><option value="in_kitchen">In Kitchen</option><option value="preparing">Preparing</option><option value="ready">Ready</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select><p v-if="statusError" class="drawer-error" role="alert">{{ statusError }}</p><p v-if="statusSaved" class="drawer-success" role="status">Status updated and saved.</p><button type="button" class="status-save" :disabled="statusUpdating" @click="updateSelectedStatus">{{ statusUpdating ? 'Saving…' : 'Update status' }}</button></section>
        </aside>
      </div>
    </Teleport>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
.admin-dashboard,.admin-dashboard *{box-sizing:border-box}.admin-dashboard{min-height:100vh;display:flex;background:#f3f3f5;color:#20232a;font-family:'DM Sans',sans-serif;font-size:12px}.admin-sidebar{width:210px;flex:0 0 210px;min-height:100vh;display:flex;flex-direction:column;background:#fff;border-right:1px solid #ededf0}.admin-brand{height:64px;padding:0 18px;display:flex;align-items:center;gap:10px;color:#22252b;text-decoration:none;font-size:14px;font-weight:700}.brand-symbol{width:28px;height:28px;display:grid;place-items:center;border-radius:8px;background:#eef3ff;color:#1768f5;font-weight:700}.admin-nav{padding:16px 10px;display:grid;gap:4px}.admin-nav a{height:34px;padding:0 10px;display:flex;align-items:center;gap:10px;border-radius:8px;color:#4b505a;text-decoration:none;font-size:11px;font-weight:500}.admin-nav svg,.logout-link svg{width:15px;height:15px;flex:none}.admin-nav a:hover{background:#f5f7fb}.admin-nav a.active{color:#fff;background:#0964ed;font-weight:700}.logout-link{margin-top:auto;padding:15px 18px 22px;display:flex;align-items:center;gap:9px;color:#d63f3f;text-decoration:none;font-size:11px}.dashboard-main{flex:1;min-width:0}.dashboard-topbar{height:56px;padding:0 26px;display:flex;align-items:center;gap:12px;background:#fff;border-bottom:1px solid #ececf0}.mobile-brand{display:none}.dashboard-search{width:min(310px,30vw);height:30px;padding:0 9px;display:flex;align-items:center;gap:7px;border:1px solid #eceef2;border-radius:7px;background:#f8f9fb;color:#848b98}.dashboard-search svg{width:15px;height:15px;flex:none}.dashboard-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#343945;font:10px 'DM Sans',sans-serif}.dashboard-search kbd{padding:2px 4px;border:1px solid #dfe2e7;border-radius:4px;background:white;font-size:9px;white-space:nowrap}.role-pill,.small-chip,.live-chip{padding:4px 8px;border-radius:20px;color:#3154a0;background:#e9edff;font-size:9px;font-weight:700;white-space:nowrap}.profile-menu{margin-left:auto;display:flex;align-items:center;gap:8px}.notification{position:relative;width:27px;height:27px;border:0;background:transparent;color:#5b6370}.notification svg{width:16px;height:16px}.notification i{position:absolute;top:4px;right:5px;width:5px;height:5px;border:1px solid #fff;border-radius:50%;background:#ec4545}.avatar{width:25px;height:25px;display:grid;place-items:center;border-radius:50%;background:#e9d6c8;color:#704d39;font-size:8px;font-weight:700}.profile-name{display:grid;gap:1px}.profile-name b{font-size:9px}.profile-name small{color:#838995;font-size:8px}.profile-chevron{color:#8c929d}.dashboard-content{max-width:1600px;margin:0 auto;padding:22px 26px 28px}.dashboard-title-row{margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:18px}.live-state{margin:0 0 5px;color:#737985;font-size:8px;letter-spacing:.35px}.live-state i,.online-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#1ab574}.live-state span{padding:0 3px;color:#a8adb5}.dashboard-title-row h1{margin:0;color:#252830;font-size:21px;line-height:1.2;letter-spacing:-.45px}.dashboard-title-row h1 span{color:#888e99;font-weight:400}.title-break{display:none}.title-actions{display:flex;align-items:center;gap:8px}.period-switch{padding:3px;display:flex;gap:2px;border-radius:20px;background:#e9e9ed}.period-switch button{padding:6px 10px;border:0;border-radius:16px;background:transparent;color:#616671;font:600 9px 'DM Sans',sans-serif;cursor:pointer}.period-switch button.selected{background:#fff;color:#252830;box-shadow:0 1px 3px #0001}.export-button{height:30px;padding:0 12px;display:flex;align-items:center;gap:6px;border:0;border-radius:17px;background:#0964ed;color:white;font:600 9px 'DM Sans',sans-serif;cursor:pointer}.export-button svg{width:13px;height:13px}.stat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}.stat-card,.panel{border-radius:17px;background:#fff;box-shadow:0 1px 2px #20253308}.stat-card{min-height:91px;padding:14px 15px}.stat-top{display:flex;align-items:center;justify-content:space-between;color:#7b818d;font-size:8px;letter-spacing:.35px;text-transform:uppercase}.stat-top b{width:21px;height:21px;display:grid;place-items:center;border-radius:50%;font-size:10px}.tone-blue{background:#e4edff;color:#1768f5}.tone-indigo{background:#e9eaff;color:#5960e9}.tone-green{background:#def5e9;color:#178c56}.tone-gray{background:#ececf0;color:#616775}.stat-value{display:block;margin:6px 0 5px;color:#252830;font-size:17px;letter-spacing:-.3px}.stat-foot{display:flex;align-items:center;gap:6px;color:#8b9099;font-size:8px}.stat-foot em{padding:2px 5px;border-radius:10px;background:#e1f7eb;color:#13874e;font-style:normal;font-weight:700}.analytics-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(255px,1fr);gap:13px;margin-bottom:14px}.panel{padding:14px 15px}.panel-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.panel-heading h2{margin:0;color:#282b33;font-size:12px;font-weight:600}.panel-heading p{margin:4px 0 0;color:#8a909b;font-size:8px}.chart-legend{display:flex;gap:7px}.chart-legend span{padding:4px 6px;border-radius:10px;background:#f4f5f7;color:#555c69;font-size:8px;white-space:nowrap}.chart-legend i{display:inline-block;width:6px;height:6px;margin-right:4px;border-radius:50%;background:#1768f5}.chart-legend span+span i{background:#b8bdc6}.chart-wrap{position:relative;height:185px;margin:10px 3px 0 24px;padding-bottom:20px}.chart-y-labels{position:absolute;top:-3px;bottom:18px;left:-26px;display:flex;flex-direction:column;justify-content:space-between;color:#9aa0aa;font-size:7px}.revenue-chart{width:100%;height:160px;overflow:visible}.grid-line{fill:none;stroke:#edf0f4;stroke-width:1;stroke-dasharray:3 4}.target-line{fill:none;stroke:#b8c4d8;stroke-width:1.3;stroke-dasharray:3 4}.revenue-area{fill:url(#revenueFill)}.revenue-line{fill:none;stroke:#1768f5;stroke-width:3;stroke-linecap:round}.chart-x-labels{position:absolute;right:0;bottom:0;left:0;display:flex;justify-content:space-between;color:#9298a2;font-size:7px}.chart-x-labels b{color:#1768f5;font-weight:600}.peak-tip{position:absolute;top:23px;right:22%;padding:5px 8px;display:grid;border-radius:9px;background:#20252c;color:white;font-size:7px;box-shadow:0 2px 6px #0002}.peak-tip span{margin-top:2px;color:#d8dde5}.small-chip{background:#f1f2f5;color:#707681}.donut-area{height:150px;display:grid;place-items:center}.donut{width:118px;height:118px;display:grid;place-items:center;border-radius:50%;background:conic-gradient(#1768f5 0 64%,#5e91fa 64% 88%,#c8d8ff 88% 100%)}.donut::before{content:'';position:absolute;width:84px;height:84px;border-radius:50%;background:#fff}.donut>div{position:relative;display:grid;justify-items:center}.donut strong{font-size:18px}.donut span{margin-top:2px;color:#7e8490;font-size:7px;letter-spacing:.4px}.channel-list{margin:0;padding:0;display:grid;gap:9px;list-style:none}.channel-list li,.channel-list li>span:first-child{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#59606b;font-size:8px}.channel-list li>span:last-child{color:#8a909a;white-space:nowrap}.channel-list b{margin-left:8px;color:#3e444e}.channel-dot{width:7px;height:7px;margin-right:5px;display:inline-block;border-radius:50%;background:#1768f5}.pickup{background:#5e91fa}.delivery{background:#c0d2ff}.lower-grid{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(255px,1fr);gap:13px}.orders-panel{min-width:0;padding:14px 13px 10px}.orders-title{display:flex;align-items:center;gap:8px}.live-chip{padding:3px 6px;font-size:7px}.panel-heading>a{color:#1768f5;text-decoration:none;font-size:8px;font-weight:600}.panel-heading>a span{padding-left:3px}.orders-table-wrap{margin-top:10px;overflow-x:auto}table{width:100%;border-collapse:collapse;white-space:nowrap;text-align:left}th{padding:7px 6px;border-bottom:1px solid #eef0f2;color:#858b96;font-size:7px;font-weight:500;text-transform:uppercase}td{padding:7px 6px;border-bottom:1px solid #f0f1f3;color:#3e434d;font-size:8px}td>a{color:#1768f5;text-decoration:none;font-weight:600}.table-tag{padding:3px 5px;border-radius:6px;background:#f0f1f4;color:#5d6370;font-size:7px}.status-tag{padding:3px 6px;border-radius:8px;background:#e1f5e9;color:#168551;font-size:7px}.status-tag.in-kitchen{background:#e7ecff;color:#465bc4}.status-tag.pending{background:#f2f0e8;color:#8b7743}.muted-cell{color:#9399a3}.table-footer{padding:9px 3px 0;display:flex;align-items:center;justify-content:space-between;color:#9197a1;font-size:7px}.table-footer div{display:flex;gap:4px}.table-footer button{padding:4px 7px;border:1px solid #e8eaee;border-radius:6px;background:#fff;color:#5f6571;font:7px 'DM Sans',sans-serif}.table-footer button.current-page{border-color:#1768f5;background:#1768f5;color:white}.side-stack{display:grid;align-content:start;gap:13px}.occupancy-panel .panel-heading p{margin-top:7px}.occupancy-panel .panel-heading p strong{margin-left:7px;color:#464c56;font-weight:600}.online-dot{width:7px;height:7px;margin-top:3px}.occupancy-track{height:5px;margin:10px 0 12px;border-radius:10px;background:#e9eaee}.occupancy-track span{width:75%;height:100%;display:block;border-radius:inherit;background:#1768f5}.pace-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pace-grid>div{padding:8px;border-radius:9px;background:#f7f8fa}.pace-grid small{display:block;color:#858b95;font-size:7px;letter-spacing:.2px}.pace-grid strong{display:block;margin:3px 0;color:#30343c;font-size:15px}.pace-grid strong small{display:inline;color:#7f8590;font-size:8px}.pace-grid span{color:#707783;font-size:7px}.pace-grid .good-text{color:#168551}.top-items-panel{padding-bottom:10px}.top-items{margin:11px 0 9px;padding:0;display:grid;gap:8px;list-style:none}.top-items li{display:flex;align-items:center;gap:8px;min-width:0}.food-thumb{width:29px;height:29px;flex:none;display:grid;place-items:center;border-radius:50%;color:#fff;font-family:Georgia,serif;font-size:13px;font-weight:700;background:linear-gradient(135deg,#674a36,#d4aa73)}.food-thumb.salmon{background:linear-gradient(135deg,#e67e53,#f4c79c)}.food-thumb.burger{background:linear-gradient(135deg,#59422b,#ad7842)}.food-thumb.pizza{background:linear-gradient(135deg,#dcaa5e,#6d934b)}.item-copy,.item-amount{min-width:0;display:grid;gap:2px}.item-copy{flex:1}.item-copy b{overflow:hidden;color:#343943;font-size:8px;text-overflow:ellipsis;white-space:nowrap}.item-copy small,.item-amount small{color:#9197a1;font-size:7px}.item-amount{text-align:right}.item-amount b{color:#353a43;font-size:8px}.item-amount small{color:#168551}.inventory-link{padding:7px 8px;display:flex;justify-content:space-between;border-radius:8px;background:#f2f3f5;color:#444a54;text-decoration:none;font-size:8px;font-weight:600}
@media(max-width:1100px){.admin-sidebar{width:185px;flex-basis:185px}.dashboard-content{padding-inline:18px}.dashboard-topbar{padding-inline:18px}.analytics-grid,.lower-grid{grid-template-columns:minmax(0,1.5fr) minmax(230px,.9fr)}.stat-grid{gap:8px}.stat-card{padding:12px}.stat-value{font-size:15px}}
@media(max-width:820px){.admin-sidebar{width:62px;flex-basis:62px}.admin-brand{justify-content:center;padding:0}.admin-brand>span:last-child,.admin-nav a span,.logout-link{display:none}.admin-nav{padding-inline:9px}.admin-nav a{justify-content:center;padding:0}.dashboard-topbar{gap:8px}.dashboard-search{width:min(280px,42vw)}.role-pill{display:none}.profile-name{display:none}.stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.analytics-grid,.lower-grid{grid-template-columns:1fr}.side-stack{grid-template-columns:1fr 1fr}.title-break{display:block}}
@media(max-width:560px){.admin-dashboard{display:block}.admin-sidebar{width:100%;min-height:auto;height:52px;display:block;border-right:0;border-bottom:1px solid #ececf0}.admin-brand{height:52px;justify-content:flex-start;padding:0 15px}.admin-brand>span:last-child{display:block}.admin-nav{display:none}.dashboard-topbar{height:auto;min-height:54px;padding:8px 12px;flex-wrap:wrap}.mobile-brand{display:block;font-size:12px;font-weight:700}.dashboard-search{order:3;width:100%}.profile-menu{gap:5px}.dashboard-content{padding:16px 12px 24px}.dashboard-title-row{align-items:flex-start;flex-direction:column}.dashboard-title-row h1{font-size:18px}.title-actions{width:100%;justify-content:space-between}.period-switch button{padding-inline:8px}.stat-grid{gap:8px}.stat-card{min-height:82px;padding:10px}.stat-value{font-size:14px}.panel{padding:12px;border-radius:13px}.panel-heading{flex-wrap:wrap}.chart-legend{width:100%}.chart-wrap{height:170px}.revenue-chart{height:145px}.side-stack{grid-template-columns:1fr}.orders-panel{padding-inline:10px}.table-footer{align-items:flex-start;gap:8px;flex-direction:column}.title-break{display:none}}
</style>
<style>
.admin-dashboard { background: #f6f7f9; }
.donut { position: relative; background: conic-gradient(#007bff 0 64%, #65a2ff 64% 88%, #c8dcff 88% 100%); }
.admin-nav a.active, .export-button, .table-footer button.current-page { background-color: #007bff; }
.stat-foot em.staff-coverage { color: #1768d8; background: #e5efff; }
.revenue-line { stroke: #007bff; }
.status-tag.pending { color: #737986; background: #eef0f3; }
.no-results { padding: 28px 8px; color: #858b96; text-align: center; }
.table-footer button:disabled { opacity: .45; cursor: not-allowed; }
.dashboard-alert { margin: 0 0 14px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; gap: 12px; border: 1px solid #f1c9c3; border-radius: 9px; background: #fff4f2; color: #9e463b; font-size: 11px; }
.dashboard-alert button { padding: 5px 10px; border: 0; border-radius: 6px; background: #fff; color: #8d342c; font: 600 10px 'DM Sans',sans-serif; cursor: pointer; }
.chart-x-labels span.today { color: #007bff; font-weight: 700; }
.top-items:empty::after { content: 'Order item details are not available yet.'; display: block; padding: 16px 4px; color: #858b96; font-size: 10px; }
.occupancy-panel .panel-heading p { font-size: 0; }
.occupancy-panel .panel-heading p::after { content: 'Table metrics are not available yet.'; font-size: 8px; }
.occupancy-track { display: none; }
.pace-grid { display: block; }
.pace-grid > div { display: none; }
.pace-grid::after { content: 'Preparation and staffing metrics are not available yet.'; display: block; padding-top: 4px; color: #858b96; font-size: 9px; }
@media(min-width:1101px) { .admin-sidebar { width: 240px; flex-basis: 240px; } }
</style>
<style>
.admin-dashboard { width: 100%; height: 100vh; min-height: 0; overflow: hidden; display: flex; background: #f6f7f9; }
.admin-sidebar { position: relative; width: 270px; height: 100vh; min-height: 0; flex: 0 0 270px; justify-content: space-between; overflow-y: auto; }
.admin-brand { height: 76px; flex: 0 0 76px; padding: 0 24px; gap: 12px; font-size: 21px; }
.brand-symbol { width: 42px; height: 42px; font-size: 19px; }
.admin-nav { padding: 18px 14px; gap: 7px; }
.admin-nav a { height: 48px; padding: 0 16px; gap: 13px; font-size: 15px; }
.admin-nav svg, .logout-link svg { width: 20px; height: 20px; }
.logout-link { min-height: 58px; padding: 16px 24px; gap: 12px; font-size: 14px; }
.dashboard-main { height: 100vh; min-height: 0; display: flex; flex: 1 1 auto; flex-direction: column; overflow: hidden; }
.dashboard-topbar { position: sticky; top: 0; z-index: 5; height: 72px; min-height: 72px; flex: 0 0 72px; padding: 0 32px; gap: 16px; }
.dashboard-search { width: clamp(360px, 31vw, 420px); height: 44px; padding: 0 13px; gap: 10px; }
.dashboard-search svg { width: 19px; height: 19px; }
.dashboard-search input { font-size: 14px; }
.dashboard-search kbd { padding: 4px 6px; font-size: 10px; }
.role-pill, .offline-pill { padding: 7px 11px; font-size: 11px; }
.offline-pill { border-radius: 18px; color: #946319; background: #fff3d7; font-weight: 700; white-space: nowrap; }
.notification { width: 36px; height: 36px; }
.notification svg { width: 20px; height: 20px; }
.avatar { width: 36px; height: 36px; font-size: 11px; }
.profile-menu { gap: 11px; }
.profile-name b { font-size: 12px; }
.profile-name small { font-size: 10px; }
.dashboard-content { width: 100%; max-width: none; height: auto; min-height: 0; flex: 1 1 auto; margin: 0; padding: 28px 32px; overflow-y: auto; overscroll-behavior: contain; scrollbar-gutter: stable; }
.dashboard-alert, .offline-banner { margin: 0 0 18px; padding: 11px 14px; display: flex; align-items: center; justify-content: space-between; gap: 14px; border: 1px solid #f1dfb7; border-radius: 10px; background: #fffaf0; color: #805b1c; font-size: 12px; }
.offline-banner button { padding: 7px 12px; border: 1px solid #eddfc3; border-radius: 7px; background: #fff; color: #805b1c; font: 600 12px 'DM Sans', sans-serif; cursor: pointer; }
.dashboard-title-row { margin-bottom: 24px; gap: 24px; }
.live-state { margin-bottom: 8px; font-size: 11px; }
.dashboard-title-row h1 { font-size: 30px; letter-spacing: -.65px; }
.title-actions { gap: 12px; }
.period-switch { padding: 4px; }
.period-switch button { padding: 9px 13px; font-size: 12px; }
.export-button { height: 42px; padding: 0 17px; gap: 8px; font-size: 12px; }
.export-button svg { width: 17px; height: 17px; }
.stat-grid { gap: 18px; margin-bottom: 24px; }
.stat-card { min-height: 150px; padding: 22px 24px; border-radius: 18px; }
.stat-top { font-size: 12px; letter-spacing: .5px; }
.stat-top b { width: 44px; height: 44px; font-size: 18px; }
.stat-value { margin: 12px 0 10px; font-size: clamp(24px, 2vw, 32px); letter-spacing: -.6px; }
.stat-foot { gap: 9px; font-size: 11px; }
.stat-foot em { padding: 4px 8px; font-size: 10px; }
.analytics-grid { grid-template-columns: minmax(0, 1.62fr) minmax(340px, 1fr); gap: 24px; margin-bottom: 24px; }
.lower-grid { grid-template-columns: minmax(0, 1.62fr) minmax(340px, 1fr); gap: 24px; }
.panel { padding: 24px; border-radius: 18px; }
.panel-heading { gap: 14px; }
.panel-heading h2 { font-size: 18px; font-weight: 700; }
.panel-heading p { font-size: 11px; }
.chart-legend { gap: 9px; }
.chart-legend span, .small-chip { padding: 6px 9px; font-size: 10px; }
.chart-wrap { height: 270px; margin-top: 17px; }
.revenue-chart { height: 235px; }
.chart-y-labels { font-size: 10px; }
.chart-x-labels { font-size: 10px; }
.peak-tip { top: 28px; padding: 8px 11px; font-size: 9px; }
.donut-area { height: 210px; }
.donut { width: 156px; height: 156px; }
.donut::before { width: 112px; height: 112px; }
.donut strong { font-size: 23px; }
.donut span { font-size: 9px; }
.channel-list { gap: 13px; }
.channel-list li, .channel-list li > span:first-child { gap: 10px; font-size: 11px; }
.channel-list li > span:last-child { font-size: 10px; }
.orders-panel { padding: 22px 20px 16px; }
.orders-title { gap: 11px; }
.live-chip { padding: 5px 8px; font-size: 9px; }
.panel-heading > a { font-size: 11px; }
.orders-table-wrap { margin-top: 16px; }
th { padding: 12px 14px; font-size: 11px; }
td { padding: 14px; font-size: 13px; }
.table-tag, .status-tag { padding: 5px 8px; font-size: 10px; }
.table-footer { padding: 14px 4px 0; font-size: 10px; }
.table-footer button { padding: 7px 10px; font-size: 10px; }
.side-stack { gap: 24px; }
.occupancy-panel .panel-heading p { font-size: 0; }
.occupancy-panel .panel-heading p::after { font-size: 11px; }
.pace-grid::after { font-size: 12px; }
.top-items { margin: 16px 0 14px; gap: 13px; }
.top-items li { gap: 12px; }
.food-thumb { width: 42px; height: 42px; font-size: 17px; }
.item-copy b { font-size: 12px; }
.item-copy small, .item-amount small { font-size: 10px; }
.item-amount b { font-size: 12px; }
.inventory-link { padding: 11px 13px; font-size: 11px; }
.top-items:empty::after { padding: 22px 6px; font-size: 12px; }
.no-results { padding: 34px 12px; font-size: 13px; }
@media (max-width: 1200px) {
  .admin-sidebar { width: 225px; flex-basis: 225px; }
  .dashboard-content { padding: 24px; }
  .analytics-grid, .lower-grid { grid-template-columns: minmax(0, 1fr); }
  .side-stack { grid-template-columns: 1fr 1fr; }
  .stat-card { padding: 20px; }
}
@media (max-width: 820px) and (min-width: 561px) {
  .admin-sidebar { width: 76px; flex-basis: 76px; }
  .admin-brand { justify-content: center; padding: 0; }
  .admin-brand > span:last-child, .admin-nav a span, .logout-link { display: none; }
  .admin-nav { padding: 18px 12px; }
  .admin-nav a { justify-content: center; padding: 0; }
  .dashboard-topbar { padding-inline: 20px; gap: 10px; }
  .dashboard-search { width: min(360px, 44vw); }
  .role-pill { display: none; }
  .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .admin-dashboard { height: 100dvh; min-height: 0; display: flex; flex-direction: column; }
  .admin-sidebar { width: 100%; height: 56px; min-height: 56px; flex: 0 0 56px; display: block; overflow: hidden; border-right: 0; border-bottom: 1px solid #ececf0; }
  .admin-brand { height: 56px; justify-content: flex-start; padding: 0 16px; font-size: 18px; }
  .brand-symbol { width: 34px; height: 34px; font-size: 16px; }
  .admin-brand > span:last-child { display: block; }
  .admin-nav, .logout-link { display: none; }
  .dashboard-main { height: calc(100dvh - 56px); min-height: 0; }
  .dashboard-topbar { height: auto; min-height: 112px; flex: 0 0 auto; padding: 10px 14px; flex-wrap: wrap; gap: 8px; }
  .mobile-brand { display: none; }
  .dashboard-search { order: 5; width: 100%; height: 40px; }
  .dashboard-search input { font-size: 13px; }
  .profile-menu { gap: 7px; }
  .profile-name, .role-pill { display: none; }
  .dashboard-content { padding: 20px 14px 28px; }
  .dashboard-title-row { align-items: flex-start; flex-direction: column; }
  .dashboard-title-row h1 { font-size: 23px; }
  .title-actions { width: 100%; justify-content: space-between; flex-wrap: wrap; }
  .period-switch button { padding: 8px 9px; font-size: 10px; }
  .stat-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .stat-card { min-height: 122px; padding: 14px; }
  .stat-top { font-size: 9px; }
  .stat-top b { width: 32px; height: 32px; }
  .stat-value { font-size: 20px; }
  .stat-foot { flex-wrap: wrap; font-size: 9px; }
  .analytics-grid, .lower-grid, .side-stack { grid-template-columns: 1fr; gap: 14px; }
  .panel { padding: 17px; border-radius: 14px; }
  .panel-heading h2 { font-size: 16px; }
  .chart-legend { width: 100%; }
  .chart-wrap { height: 215px; margin-left: 24px; }
  .revenue-chart { height: 185px; }
  .channel-list li, .channel-list li > span:first-child { font-size: 10px; }
  .orders-panel { padding: 16px 12px; }
  th { padding: 10px; font-size: 9px; }
  td { padding: 11px 10px; font-size: 10px; }
  .table-footer { align-items: flex-start; flex-direction: column; gap: 10px; }
  .offline-pill { padding: 5px 8px; font-size: 9px; }
}
</style>
<style>
.header-popovers { margin-left: auto; display: flex; align-items: center; gap: 18px; }
.popover-anchor { position: relative; display: flex; align-items: center; }
.profile-menu { display: none; }
.profile-trigger { min-height: 44px; padding: 4px 6px; display: flex; align-items: center; gap: 11px; border: 0; border-radius: 10px; background: transparent; color: #20232a; text-align: left; cursor: pointer; transition: background .16s; }
.profile-trigger:hover, .profile-trigger[aria-expanded="true"] { background: #f4f6f9; }
.profile-trigger .profile-name { display: grid; }
.profile-chevron { color: #7d8490; font-size: 12px; transition: transform .16s; }
.profile-trigger[aria-expanded="true"] .profile-chevron { transform: rotate(180deg); }
.header-dropdown { position: absolute; z-index: 20; top: calc(100% + 12px); right: 0; width: 340px; overflow: hidden; border: 1px solid #e8ebf0; border-radius: 14px; background: #fff; box-shadow: 0 16px 40px #1d2b3d20; color: #242a34; }
.notification-dropdown > header { padding: 17px 18px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eef0f3; }
.notification-dropdown > header > div, .notification-dropdown li > span:last-child { display: grid; gap: 4px; }
.notification-dropdown > header b { font-size: 14px; }
.notification-dropdown small { color: #838b98; font-size: 11px; }
.notification-dropdown > header button { width: 28px; height: 28px; border: 0; border-radius: 7px; background: #f3f5f8; color: #737b87; font-size: 19px; cursor: pointer; }
.notification-dropdown ul { margin: 0; padding: 5px 0; list-style: none; }
.notification-dropdown li { min-height: 62px; padding: 10px 18px; display: flex; align-items: center; gap: 11px; border-bottom: 1px solid #f1f2f4; }
.notification-dropdown li:last-child { border-bottom: 0; }
.notification-dropdown li b { font-size: 12px; }
.notification-mark { width: 9px; height: 9px; flex: none; border-radius: 50%; background: #0d8aff; box-shadow: 0 0 0 4px #e8f3ff; }
.dropdown-empty { margin: 0; padding: 22px 18px; color: #838b98; font-size: 12px; }
.profile-dropdown { width: 250px; padding: 8px; }
.dropdown-user { padding: 10px 9px 13px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #eef0f3; }
.dropdown-user > span:last-child { display: grid; gap: 3px; }
.dropdown-user b { font-size: 13px; }
.dropdown-user small { color: #838b98; font-size: 11px; }
.profile-dropdown > a, .dropdown-logout { width: 100%; min-height: 40px; padding: 0 10px; display: flex; align-items: center; gap: 9px; border: 0; border-radius: 8px; background: transparent; color: #404754; text-align: left; text-decoration: none; font: 500 12px 'DM Sans',sans-serif; cursor: pointer; }
.profile-dropdown > a { margin-top: 5px; }
.profile-dropdown > a:hover { background: #f4f6f9; }
.dropdown-logout { color: #d34b4b; }
.dropdown-logout:hover { background: #fff2f0; }
.dropdown-logout svg { width: 16px; height: 16px; }
@media(max-width:560px) {
  .header-popovers { margin-left: auto; gap: 9px; }
  .profile-trigger { min-height: 40px; gap: 7px; }
  .profile-trigger .profile-name { display: none; }
  .header-dropdown { position: fixed; top: 104px; right: 12px; width: min(340px, calc(100vw - 24px)); }
  .profile-dropdown { width: min(250px, calc(100vw - 24px)); }
}
</style>
<style>
.period-switch { width: 316px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: stretch; gap: 4px; padding: 4px; border: 1px solid #c8d2df; border-radius: 999px; background: #e9eff6; box-shadow: inset 0 1px 2px #1f35500c; }
.period-switch button { width: 100%; min-width: 0; min-height: 40px; padding: 8px 9px; display: flex; align-items: center; justify-content: center; border: 1px solid transparent; border-radius: 999px; background: transparent; color: #4d5a6b; white-space: nowrap; font-size: 13px; line-height: 1; font-weight: 600; transition: background .16s, border-color .16s, color .16s, box-shadow .16s; }
.period-switch button:hover:not(.selected) { border-color: #c6d4e3; background: #f7faff; color: #24364b; }
.period-switch button.selected { border-color: #006fe8; background: #087ff0; color: #fff; box-shadow: 0 2px 5px #087ff044; }
.period-switch button:focus-visible { outline: 3px solid #087ff044; outline-offset: 2px; }
@media(max-width:560px) {
  .period-switch { width: 100%; }
  .period-switch button { min-height: 36px; padding: 7px 4px; font-size: 10px; }
}
</style>
<style>
.admin-dashboard { width: 100%; height: 100vh; min-height: 0; overflow: hidden; display: flex; background: #e9edf3; }
.admin-sidebar { width: 260px; height: 100vh; min-height: 0; flex: 0 0 260px; }
.admin-nav a.active { box-shadow: 0 6px 16px rgba(13, 138, 255, .28); }
.dashboard-main { height: 100vh; min-height: 0; overflow: hidden; display: flex; flex: 1 1 auto; flex-direction: column; }
.dashboard-topbar { position: sticky; z-index: 10; top: 0; flex: 0 0 56px; }
.dashboard-content { width: 100%; max-width: 1600px; flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; scroll-behavior: smooth; padding: 24px 28px; }
.admin-dashboard .stat-card, .admin-dashboard .panel { background: #fff; border: 1px solid rgba(15, 23, 42, .1); border-radius: 16px; box-shadow: 0 18px 36px -5px rgba(15, 23, 42, .24), 0 7px 16px -3px rgba(15, 23, 42, .16); }
.admin-sidebar, .dashboard-topbar { box-shadow: 0 8px 24px rgba(15, 23, 42, .2); }
.admin-brand { font-size: 21px; }
.admin-nav { gap: 10px; padding: 22px 16px; }
.admin-nav a { min-height: 54px; height: auto; padding: 0 16px; border: 1px solid #e8edf3; border-radius: 12px; background: #fff; color: #344155; font-size: 15px; box-shadow: 0 8px 18px rgba(15, 23, 42, .2); }
.admin-nav a:hover:not(.active) { background: #fff; border-color: #d9e1eb; box-shadow: 0 10px 22px rgba(15, 23, 42, .24); }
.admin-nav a.active { border-color: #087ff0; background: #087ff0; color: #fff; box-shadow: 0 8px 20px rgba(13, 138, 255, .42); }
.admin-nav svg { width: 20px; height: 20px; }
.logout-link { margin: 12px 16px 22px; padding: 14px 16px; border: 1px solid #f4dddd; border-radius: 12px; background: #fff; font-size: 14px; box-shadow: 0 8px 18px rgba(15, 23, 42, .18); }
.dashboard-search, .role-pill, .offline-pill, .period-switch, .export-button,
.notification, .profile-trigger, .header-dropdown, .table-tag, .status-tag,
.live-chip, .small-chip, .pace-grid > div, .inventory-link, .table-footer button,
.admin-nav a, .logout-link { box-shadow: 0 5px 13px rgba(15, 23, 42, .16); }
.period-switch button, .dashboard-search kbd, .admin-nav a.active, .drawer-header > button,
.status-editor select, .status-save { box-shadow: 0 6px 16px rgba(15, 23, 42, .22); }
.admin-nav a.active { box-shadow: 0 7px 18px rgba(13, 138, 255, .4); }
.order-row { cursor: pointer; transition: background-color .15s ease; }
.order-row:hover, .order-row:focus-visible { outline: none; background: #f3f8ff; }
.order-row:focus-visible { box-shadow: inset 0 0 0 2px #1684f8; }
.order-drawer-backdrop { position: fixed; z-index: 1000; inset: 0; display: flex; justify-content: flex-end; background: rgba(17, 27, 43, .46); animation: drawer-fade .18s ease-out; }
.order-drawer { width: min(520px, 100vw); height: 100%; overflow-y: auto; padding: 28px; background: #fff; color: #202b3a; box-shadow: -18px 0 48px rgba(15, 23, 42, .2); animation: drawer-slide .22s ease-out; }
.drawer-header { display: flex; align-items: flex-start; justify-content: space-between; padding-bottom: 22px; border-bottom: 1px solid #e8edf4; }
.drawer-eyebrow { color: #5782b6; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
.drawer-header h2 { margin: 7px 0 0; font-size: 25px; }
.drawer-header > button { width: 38px; height: 38px; border: 1px solid #dfe6ef; border-radius: 11px; background: white; color: #58677a; font-size: 25px; cursor: pointer; }
.drawer-section { padding: 22px 0; border-bottom: 1px solid #edf0f4; }
.drawer-section h3 { margin: 0 0 13px; font-size: 15px; }
.drawer-customer { margin: 0 0 5px; font-size: 18px; font-weight: 700; }
.drawer-muted { margin: 0; color: #8290a1; font-size: 13px; }
.drawer-facts { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.drawer-facts div { display: grid; gap: 6px; }
.drawer-facts span, .drawer-total span { color: #7f8b9c; font-size: 12px; }
.drawer-facts strong { font-size: 14px; }
.drawer-lines { margin: 0; padding: 0; display: grid; gap: 16px; list-style: none; }
.drawer-lines li { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.drawer-lines li > span { display: grid; gap: 5px; }
.drawer-lines b, .drawer-lines > li > strong { color: #2b3748; font-size: 14px; }
.drawer-lines small { color: #8792a1; font-size: 12px; }
.drawer-total { padding: 20px 0; display: flex; justify-content: space-between; align-items: center; }
.drawer-total strong { font-size: 24px; }
.status-editor { display: grid; gap: 11px; }
.status-editor label { font-size: 14px; font-weight: 700; }
.status-editor select { width: 100%; height: 46px; padding: 0 12px; border: 1px solid #ced8e5; border-radius: 10px; background: white; color: #2b3748; font: inherit; }
.status-save { min-height: 46px; border: 0; border-radius: 10px; background: #087ff0; color: white; font: 700 14px inherit; cursor: pointer; }
.status-save:disabled { opacity: .65; cursor: wait; }
.drawer-error, .drawer-success { margin: 0; font-size: 13px; }
.drawer-error { color: #bd3434; }
.drawer-success { color: #168551; }
@keyframes drawer-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes drawer-slide { from { transform: translateX(30px); opacity: .8; } to { transform: translateX(0); opacity: 1; } }
@media (max-width: 560px) {
  .admin-dashboard { height: 100dvh; flex-direction: column; }
  .admin-sidebar { width: 100%; height: 56px; min-height: 56px; flex: 0 0 56px; }
  .dashboard-main { height: auto; min-height: 0; flex: 1 1 0; }
  .dashboard-content { min-height: 0; padding: 20px 14px 28px; }
  .order-drawer { padding: 22px 18px; }
}
</style>
<style>
.admin-dashboard { --accent: #168bf5; --accent-dark: #0877da; --line: #e6ebf2; --muted: #738196; background: #f4f7fb; color: #243247; }
.admin-sidebar { z-index: 12; background: #fff; border-color: var(--line); box-shadow: 8px 0 28px #20334c0d; }
.admin-brand-wrap { height: 76px; flex: 0 0 76px; display: flex; align-items: center; justify-content: space-between; }
.admin-brand { flex: 1; }
.brand-symbol { background: #eaf4ff; color: var(--accent); }
.admin-nav { gap: 7px; }
.admin-nav a { transition: color .16s ease, background .16s ease, transform .16s ease, box-shadow .16s ease; }
.admin-nav a:hover:not(.active) { color: #116fc4; background: #eef6ff; transform: translateX(2px); }
.admin-nav svg, .logout-link svg { width: 20px; height: 20px; }
.admin-nav a.active { background: var(--accent); border-color: var(--accent); box-shadow: 0 6px 16px #168bf533; }
.logout-link { width: calc(100% - 32px); flex: 0 0 auto; margin: auto 16px 20px; justify-content: flex-start; border: 1px solid #f2dede; background: #fff; cursor: pointer; font: 600 14px 'DM Sans', sans-serif; transition: color .16s, background .16s, border-color .16s; }
.logout-link:hover { border-color: #f1cccc; background: #fff6f5; }
.dashboard-topbar { box-shadow: 0 3px 18px #20334c0c; }
.dashboard-search-wrap { position: relative; width: clamp(320px, 35vw, 500px); flex: 0 1 500px; }
.dashboard-search { width: 100%; border-color: #dfe7f0; background: #f8fafc; transition: border-color .16s, box-shadow .16s; }
.dashboard-search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px #168bf51c; }
.clear-search { width: 25px; height: 25px; flex: none; border: 0; border-radius: 50%; background: #e8edf4; color: #56657a; font-size: 18px; cursor: pointer; }
.search-results { position: absolute; z-index: 30; top: calc(100% + 9px); left: 0; width: 100%; max-height: 330px; overflow: auto; padding: 8px; border: 1px solid var(--line); border-radius: 12px; background: #fff; box-shadow: 0 16px 36px #1d2b3d20; }
.search-results > p { margin: 4px 8px 7px; color: #7a8799; font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.search-results > button { width: 100%; padding: 9px 10px; display: grid; gap: 4px; border: 0; border-radius: 8px; background: transparent; color: #29384d; text-align: left; cursor: pointer; }
.search-results > button:hover { background: #f0f7ff; }
.search-results small { display: flex; justify-content: space-between; color: #7b8798; font-size: 11px; }
.search-empty { display: block; padding: 10px; color: var(--muted); font-size: 12px; line-height: 1.5; }
.header-popovers { margin-left: auto; }
.dashboard-content { background: #f4f7fb; }
.admin-dashboard .stat-card, .admin-dashboard .panel { border-color: #e7ecf3; box-shadow: 0 4px 18px #21344d0a; }
.orders-table-wrap { border: 1px solid #edf0f4; border-radius: 10px; }
.orders-table-wrap table { min-width: 760px; }
.orders-table-wrap th { padding: 13px 12px; color: #68778b; font-size: 10px; font-weight: 700; letter-spacing: .05em; }
.orders-table-wrap td { padding: 13px 12px; font-size: 12px; }
.order-row { transition: background-color .16s ease; }
.order-row:hover, .order-row:focus-visible { background: #f2f8ff; }
.order-id-link { padding: 2px 0; border: 0; background: none; color: var(--accent-dark); font: 700 12px 'DM Sans', sans-serif; text-decoration: underline; text-decoration-color: #168bf566; text-underline-offset: 3px; cursor: pointer; }
.order-id-link:hover { color: #045aa8; text-decoration-color: currentColor; }
.status-tag { display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px; border: 1px solid transparent; border-radius: 999px; font-size: 10px; font-weight: 700; line-height: 1; white-space: nowrap; }
.status-tag::before { width: 6px; height: 6px; border-radius: 50%; background: currentColor; content: ''; }
.status-tag.pending { color: #986500; background: #fff5d8; border-color: #f7e8b5; }
.status-tag.in-kitchen { color: #116fc4; background: #e8f4ff; border-color: #cfe7ff; }
.status-tag.preparing { color: #b65c08; background: #fff0df; border-color: #ffdfbd; }
.status-tag.completed { color: #16804a; background: #e6f7ed; border-color: #c9ecd6; }
.status-tag.cancelled { color: #bd3e45; background: #fff0f0; border-color: #f6d4d6; }
.table-footer { color: #647389; }
.pagination-controls { align-items: center; gap: 5px; }
.table-footer .pagination-controls button { min-width: 34px; min-height: 32px; padding: 5px 9px; border-color: #e0e7ef; border-radius: 8px; color: #46566c; font: 600 11px 'DM Sans', sans-serif; transition: border-color .15s, color .15s, background .15s; }
.table-footer .pagination-controls button:hover:not(:disabled):not(.current-page) { border-color: #b9d9fa; color: var(--accent-dark); background: #f1f8ff; }
.table-footer .pagination-controls button.current-page { border-color: var(--accent); background: var(--accent); color: #fff; }
.table-footer .pagination-controls button:disabled { cursor: not-allowed; }
.table-loading { min-height: 64px; display: flex; justify-content: center; align-items: center; gap: 9px; color: #6e7d91; font-size: 12px; }
.table-loading i { width: 15px; height: 15px; border: 2px solid #cfe5fb; border-top-color: var(--accent); border-radius: 50%; animation: loading-spin .7s linear infinite; }
.offline-banner { border-color: #d8e9fb; background: #f1f8ff; color: #315e88; }
.offline-banner button { border-color: #cfe4f9; color: #116fc4; }
.drawer-costs { padding-top: 14px; }
.drawer-costs > div:first-child { display: flex; justify-content: space-between; color: #718096; font-size: 13px; }
.drawer-costs > div:first-child strong { color: #38485d; }
.drawer-costs .drawer-total { padding: 14px 0 4px; }
.drawer-total strong { color: #1f3550; }
.drawer-facts { row-gap: 18px; }
.drawer-facts strong { line-height: 1.4; }
.status-editor { padding-bottom: 6px; }
.status-editor select:focus-visible, .status-save:focus-visible, .drawer-header > button:focus-visible, .mobile-nav-toggle:focus-visible { outline: 3px solid #168bf544; outline-offset: 2px; }
.status-save { background: var(--accent); transition: background .16s, transform .16s; }
.status-save:hover:not(:disabled) { background: var(--accent-dark); transform: translateY(-1px); }
.mobile-nav-toggle { display: none; }
@keyframes loading-spin { to { transform: rotate(360deg); } }
@media (max-width: 820px) {
  .dashboard-search-wrap { width: min(360px, 42vw); flex-basis: min(360px, 42vw); }
}
@media (max-width: 820px) and (min-width: 561px) {
  .logout-link { width: 46px; height: 46px; min-height: 46px; margin: auto auto 16px; padding: 12px; display: flex; justify-content: center; overflow: hidden; font-size: 0; }
}
@media (max-width: 560px) {
  .admin-dashboard { display: flex; }
  .admin-sidebar { height: 56px; max-height: calc(100dvh - 56px); flex: 0 0 56px; overflow: hidden; transition: height .18s ease, box-shadow .18s ease; }
  .admin-sidebar.mobile-open { height: auto; flex-basis: auto; overflow-y: auto; box-shadow: 0 14px 30px #20334d24; }
  .admin-brand-wrap { height: 56px; padding: 0 12px; }
  .admin-brand { height: 56px; padding: 0 4px; }
  .mobile-nav-toggle { width: 40px; height: 40px; padding: 10px; display: grid; align-content: center; gap: 4px; border: 1px solid #e0e8f1; border-radius: 10px; background: #fff; cursor: pointer; }
  .mobile-nav-toggle span { width: 18px; height: 2px; border-radius: 3px; background: #3d536d; }
  .admin-nav, .logout-link { display: none; }
  .admin-nav.mobile-open { padding: 8px 12px 12px; display: grid; }
  .admin-nav.mobile-open a { min-height: 44px; justify-content: flex-start; padding: 0 12px; }
  .admin-nav.mobile-open a span { display: inline; }
  .logout-link.mobile-open { width: calc(100% - 24px); min-height: 46px; margin: 0 12px 12px; padding: 10px 12px; display: flex; }
  .dashboard-main { height: auto; min-height: 0; flex: 1 1 0; }
  .dashboard-search-wrap { order: 5; width: 100%; flex: 1 0 100%; }
  .dashboard-search { width: 100%; }
  .dashboard-content { padding: 16px 12px 24px; }
  .dashboard-title-row h1 { font-size: 23px; }
  .drawer-facts { grid-template-columns: 1fr 1fr; }
  .table-footer { align-items: flex-start; }
  .pagination-controls { width: 100%; flex-wrap: wrap; }
  .header-dropdown { top: 104px; }
}
.revenue-bar { fill: #168bf5; transition: opacity .15s ease; }
.revenue-bar:hover { fill: #086fd0; }
.target-line { stroke: #d59b25; stroke-width: 1.5; }
.target-value-label { fill: #9b6a0a; font-size: 12px; font-weight: 700; paint-order: stroke; stroke: #fff; stroke-width: 4px; stroke-linejoin: round; }
.chart-legend .target-legend i { width: 10px; height: 0; margin-bottom: 2px; border-top: 2px dashed #d59b25; border-radius: 0; background: transparent; }
</style>
