<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { teamMembers } from '../../stores/team'
import { getCurrentUser, getUserInitials, getUserName, getUserRoleLabel } from '../../utils/currentUser'
import { fetchOrders, subscribeToOrderUpdates, updateKitchenOrderStatus } from '../../services/orderService'

const props = defineProps({ page: { type: String, required: true } })
const route = useRoute()
const navigation = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z' },
  { label: 'Manage Users', href: '/admin/users', icon: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-7.5a4 4 0 0 1 0 7.8M20 21v-2a4 4 0 0 0-3-3.9' },
  { label: 'Manage Menu', href: '/admin/menu', icon: 'M4 5h16M4 12h16M4 19h16M8 3v4M16 10v4M10 17v4' },
  { label: 'Manage Tables', href: '/admin/tables', icon: 'M3 8h18v8H3zM6 16v4M18 16v4M6 8V5h12v3' },
  { label: 'Manage Orders', href: '/admin/orders', icon: 'M6 3h12v18H6zM9 7h6M9 11h6M9 15h4' },
  { label: 'View Reports', href: '/admin/reports', icon: 'M4 20V9m5 11V4m5 16v-8m5 8V6' },
  { label: 'Analytics', href: '/admin/analytics', icon: 'M3 17 9 11l4 4 8-9M15 6h6v6' },
  { label: 'Export Data', href: '/admin/export', icon: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4' },
  { label: 'System Settings', href: '/admin/settings', icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6' },
  { label: 'Backup Data', href: '/admin/backup', icon: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4' },
]
const pageInfo = {
  users: ['Manage Users', 'Manage your restaurant team, roles, and shift access.'],
  menu: ['Manage Menu', 'Keep your menu items, pricing, and availability up to date.'],
  tables: ['Manage Tables', 'See floor availability and update table assignments.'],
  orders: ['Manage Orders', 'Review guest orders and keep the kitchen moving.'],
  reports: ['View Reports', 'Review sales performance for your restaurant.'],
  analytics: ['Analytics', 'Understand service patterns and guest behavior.'],
  export: ['Export Data', 'Download restaurant records for your selected date range.'],
  settings: ['System Settings', 'Manage restaurant details and service preferences.'],
  backup: ['Backup Data', 'Create and restore local data backups.'],
}
const title = computed(() => pageInfo[props.page]?.[0] || 'RestoAdmin')
const description = computed(() => pageInfo[props.page]?.[1] || '')
const search = ref('')
const toast = ref('')
const toastTimer = ref(0)
function notify(message) { toast.value = message; window.clearTimeout(toastTimer.value); toastTimer.value = window.setTimeout(() => { toast.value = '' }, 2800) }
const users = teamMembers
const currentUser = getCurrentUser()
const currentUserName = getUserName(currentUser)
const currentUserRole = getUserRoleLabel(currentUser)
const currentUserInitials = getUserInitials(currentUser)
const userRole = ref('All roles')
const userRoles = ['All roles', 'Admin', 'Manager', 'Cashier', 'Waiter']
const shifts = ['Morning', 'Evening', 'Night']
const filteredUsers = computed(() => users.value.filter((item) => (userRole.value === 'All roles' || item.role === userRole.value) && `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(search.value.toLowerCase())))
const menuItems = ref([
  { id: 1, name: 'Truffle Mushroom Risotto', category: 'Main Course', price: 24, prep: 18, emoji: '🍚', available: true },
  { id: 2, name: 'Grilled Atlantic Salmon', category: 'Main Course', price: 29, prep: 22, emoji: '🐟', available: true },
  { id: 3, name: 'Wagyu Beef Burger', category: 'Main Course', price: 26, prep: 20, emoji: '🍔', available: true },
  { id: 4, name: 'Burrata & Heirloom Tomato', category: 'Appetizers', price: 16, prep: 10, emoji: '🥗', available: true },
  { id: 5, name: 'Crispy Calamari', category: 'Appetizers', price: 14, prep: 12, emoji: '🍤', available: false },
  { id: 6, name: 'House Lemonade', category: 'Drinks', price: 6, prep: 3, emoji: '🍋', available: true },
  { id: 7, name: 'Chocolate Tart', category: 'Desserts', price: 11, prep: 5, emoji: '🍰', available: true },
])
const menuCategories = ['All', 'Main Course', 'Appetizers', 'Drinks', 'Desserts']
const menuCategory = ref('All')
const filteredMenu = computed(() => menuItems.value.filter((item) => (menuCategory.value === 'All' || item.category === menuCategory.value) && `${item.name} ${item.category}`.toLowerCase().includes(search.value.toLowerCase())))
const tables = ref(Array.from({ length: 16 }, (_, index) => ({ id: index + 1, number: `T-${String(index + 1).padStart(2, '0')}`, seats: [2, 4, 4, 6][index % 4], area: ['Main Floor', 'Patio', 'Booths', 'Private Room'][Math.floor(index / 4)], status: ['Available', 'Occupied', 'Reserved', 'Available'][index % 4], guest: index % 4 === 1 ? ['Julian Hernandez', 'Sophia Chen', 'Marcus Sterling', 'Liam O’Connor'][Math.floor(index / 4)] : '' })))
const areas = ['All Areas', 'Main Floor', 'Patio', 'Booths', 'Private Room']
const tableArea = ref('All Areas')
const filteredTables = computed(() => tables.value.filter((item) => (tableArea.value === 'All Areas' || item.area === tableArea.value) && `${item.number} ${item.area} ${item.guest}`.toLowerCase().includes(search.value.toLowerCase())))
const orderStatuses = ['Pending', 'In Kitchen', 'Preparing', 'Ready', 'Completed', 'Cancelled']
const orderFilters = ['All', ...orderStatuses]
const orders = ref([])
const ordersLoading = ref(true)
const selectedOrder = ref(null)
function toWorkspaceOrder(order) {
  const status = String(order.status || 'pending').replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())
  const orderNumber = String(order.orderNumber || order.id || '').replace(/^#/, '')
  const createdAt = order.createdAt ? new Date(order.createdAt) : null
  return {
    rawId: order.id,
    id: `#${orderNumber}`,
    customer: order.customerName || 'Guest',
    table: order.tableNumber || String(order.orderType || 'takeaway').replaceAll('_', ' '),
    items: (order.items || []).map(item => ({ name: item.name, qty: item.quantity, price: item.unitPrice })),
    total: Number(order.totalAmount) || 0,
    status,
    paymentStatus: order.paymentStatus || 'unpaid',
    paymentMethod: order.paymentMethod || '',
    time: createdAt && !Number.isNaN(createdAt.valueOf()) ? new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(createdAt) : '—',
  }
}
const filteredOrders = computed(() => orders.value.map(toWorkspaceOrder).filter((item) => (orderFilter.value === 'All' || item.status === orderFilter.value) && `${item.id} ${item.customer} ${item.table}`.toLowerCase().includes(search.value.toLowerCase())))
async function refreshOrders(snapshot) {
  ordersLoading.value = true
  try { orders.value = snapshot || await fetchOrders() }
  finally { ordersLoading.value = false }
}
async function updateWorkspaceOrderStatus(order, status) {
  const updated = await updateKitchenOrderStatus(order.rawId, status.toLowerCase().replaceAll(' ', '_'))
  if (!updated) return
  const index = orders.value.findIndex(item => String(item.id) === String(updated.id))
  if (index >= 0) orders.value[index] = updated
  if (selectedOrder.value?.rawId === order.rawId) selectedOrder.value = toWorkspaceOrder(updated)
}
async function saveSelectedOrderStatus() {
  if (!selectedOrder.value) return
  await updateWorkspaceOrderStatus(selectedOrder.value, selectedOrder.value.status)
  notify('Order status updated and shared with the cashier.')
}
let stopOrderUpdates = () => {}
onMounted(() => {
  void refreshOrders()
  stopOrderUpdates = subscribeToOrderUpdates(snapshot => { void refreshOrders(snapshot) })
})
onUnmounted(() => stopOrderUpdates())
const reportRange = ref('Last 7 Days')
const reportRows = computed(() => {
  const days = reportRange.value === 'Today' ? ['Today'] : reportRange.value === 'This Month' ? ['Jun 1', 'Jun 2', 'Jun 3', 'Jun 4', 'Jun 5', 'Jun 6', 'Jun 7', 'Jun 8', 'Jun 9', 'Jun 10'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return days.map((day, index) => ({ day, orders: [38, 42, 35, 51, 58, 73, 64, 49, 67, 71][index % 10], revenue: [1820, 2140, 1675, 2630, 3180, 4260, 3890, 2480, 3540, 4110][index % 10] }))
})
const reportRevenue = computed(() => reportRows.value.reduce((sum, item) => sum + item.revenue, 0))
const exportTypes = ['Orders History', 'Menu Catalog', 'Staff & Shift Logs', 'Financial Summary']
const selectedExports = ref(['Orders History'])
const exportFormat = ref('CSV')
const exportRange = ref('Last 7 Days')
const settings = ref({ name: 'Grand Central Bistro', address: '125 Market Street, San Francisco, CA', phone: '+1 (415) 555-0198', currency: 'USD', vat: 8.5, service: 5, receiptFooter: 'Thank you for dining with us!', printer: 'Front Counter Printer', autoPrint: true })
const backupAutomatic = ref(true)
const backups = ref([{ id: 1, name: 'Automatic backup', date: new Date(Date.now() - 86400000).toISOString(), size: '2.4 MB' }])
const modal = ref(false)
const modalKind = ref('')
const editingId = ref(null)
const draft = ref({})
const confirmRestore = ref(null)
const filteredGeneric = computed(() => {
  if (props.page === 'users') return filteredUsers.value
  if (props.page === 'menu') return filteredMenu.value
  if (props.page === 'tables') return filteredTables.value
  return filteredOrders.value
})
const managerCount = computed(() => users.value.filter((user) => ['Admin', 'Manager'].includes(user.role)).length)
const floorStaffCount = computed(() => users.value.length - managerCount.value)
const staffOnShift = computed(() => users.value.filter((user) => user.active).length)
function money(amount) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: settings.value.currency || 'USD' }).format(Number(amount) || 0) }
function openAdd(kind) {
  modalKind.value = kind; editingId.value = null
  draft.value = kind === 'users' ? { name: '', email: '', role: 'Waiter', shift: 'Evening', active: true }
    : kind === 'menu' ? { name: '', category: 'Main Course', price: 0, prep: 15, emoji: '🍽️', available: true }
      : { seats: 4, area: 'Main Floor', status: 'Available', guest: '' }
  modal.value = true
}
function openEdit(kind, item) { modalKind.value = kind; editingId.value = item.id; draft.value = { ...item }; modal.value = true }
function saveDraft() {
  if (modalKind.value === 'users') {
    if (!draft.value.name.trim() || !draft.value.email.trim()) return notify('Enter a name and email address.')
    if (editingId.value) users.value = users.value.map((item) => item.id === editingId.value ? { ...draft.value } : item)
    else users.value.unshift({ ...draft.value, id: Date.now() })
  } else if (modalKind.value === 'menu') {
    if (!draft.value.name.trim()) return notify('Enter a dish name.')
    if (editingId.value) menuItems.value = menuItems.value.map((item) => item.id === editingId.value ? { ...draft.value } : item)
    else menuItems.value.unshift({ ...draft.value, id: Date.now() })
  } else {
    const id = Math.max(0, ...tables.value.map((item) => item.id)) + 1
    tables.value.unshift({ ...draft.value, id, number: `T-${String(id).padStart(2, '0')}` })
  }
  modal.value = false; notify(editingId.value ? 'Changes saved.' : 'Added successfully.')
}
function removeItem(kind, item) {
  if (!window.confirm(`Delete ${item.name || item.number}?`)) return
  if (kind === 'users') users.value = users.value.filter((entry) => entry.id !== item.id)
  if (kind === 'menu') menuItems.value = menuItems.value.filter((entry) => entry.id !== item.id)
  if (kind === 'tables') tables.value = tables.value.filter((entry) => entry.id !== item.id)
  notify('Item deleted.')
}
function toggleExport(type) { selectedExports.value = selectedExports.value.includes(type) ? selectedExports.value.filter((item) => item !== type) : [...selectedExports.value, type] }
function downloadFile(filename, content, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const link = document.createElement('a')
  link.href = url; link.download = filename; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function downloadCsv(filename, headers, rows) { downloadFile(filename, [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')) }
function exportReport() { downloadCsv('restaurant-sales-report.csv', ['Day', 'Orders', 'Revenue'], reportRows.value.map((row) => [row.day, row.orders, row.revenue])) }
function exportSelected() {
  if (!selectedExports.value.length) return notify('Select at least one data set.')
  const data = Object.fromEntries(selectedExports.value.map((type) => [type, type === 'Orders History' ? orders.value : type === 'Menu Catalog' ? menuItems.value : type === 'Staff & Shift Logs' ? users.value : reportRows.value]))
  if (exportFormat.value === 'JSON') downloadFile('restoadmin-export.json', JSON.stringify(data, null, 2), 'application/json')
  else if (exportFormat.value === 'Excel/XLSX') {
    const html = `<html><head><meta charset="utf-8"></head><body><table><tr>${Object.keys(data).map((name) => `<th>${name}</th>`).join('')}</tr><tr><td colspan="${Object.keys(data).length}">${JSON.stringify(data)}</td></tr></table></body></html>`
    downloadFile('restoadmin-export.xls', html, 'application/vnd.ms-excel')
  } else downloadFile('restoadmin-export.csv', Object.entries(data).map(([name, rows]) => `${name}\n${rows.map((row) => Object.values(row).join(',')).join('\n')}`).join('\n\n'))
  notify('Your export download has started.')
}
function createBackup() {
  const entry = { id: Date.now(), name: 'Manual backup', date: new Date().toISOString(), size: `${(1.2 + Math.random() * 2).toFixed(1)} MB`, payload: { users: users.value, menuItems: menuItems.value, tables: tables.value, orders: orders.value, settings: settings.value } }
  backups.value.unshift(entry); notify('Backup created successfully.')
}
function downloadBackup(backup) { const { payload = {}, ...metadata } = backup; downloadFile(`restoadmin-backup-${backup.id}.json`, JSON.stringify({ metadata, payload }, null, 2), 'application/json') }
function restoreBackup(backup) { confirmRestore.value = backup }
function confirmRestoreNow() {
  const backup = confirmRestore.value
  if (!backup?.payload) { notify('This backup is available for download only.'); confirmRestore.value = null; return }
  users.value = backup.payload.users; menuItems.value = backup.payload.menuItems; tables.value = backup.payload.tables; orders.value = backup.payload.orders; settings.value = backup.payload.settings
  confirmRestore.value = null; notify('Backup restored.')
}
function printReceipt(order) { const content = [`${settings.value.name}`, `Receipt for ${order.id}`, `Customer: ${order.customer}`, `Table: ${order.table}`, ...order.items.map((item) => `${item.qty} × ${item.name} — ${money(item.qty * item.price)}`), `TOTAL ${money(order.total)}`].join('\n'); const popup = window.open('', '_blank', 'width=420,height=620'); if (popup) { popup.document.write(`<pre style="font:16px monospace;white-space:pre-wrap">${content}</pre>`); popup.document.close(); popup.print() } }
function logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/admin/login' }
function saveSettings() { localStorage.setItem('restoadmin-settings', JSON.stringify(settings.value)); notify('Settings saved successfully.') }
</script>

<template>
  <div class="workspace-shell">
    <aside class="workspace-sidebar">
      <a class="workspace-brand" href="/admin/dashboard"><span>R</span>RestoAdmin</a>
      <nav><a v-for="item in navigation" :key="item.href" :href="item.href" :class="{ active: route.path === item.href }"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="item.icon" /></svg><span>{{ item.label }}</span></a></nav>
      <button class="workspace-logout" @click="logout">↪　Logout</button>
    </aside>
    <section class="workspace-main">
      <header class="workspace-header"><label class="workspace-search">⌕ <input v-model="search" placeholder="Search orders, tables, items..." /><kbd>⌘K</kbd></label><span class="workspace-role">{{ currentUserRole }}</span><div class="workspace-user"><span class="avatar">{{ currentUserInitials }}</span><span><b>{{ currentUserName }}</b><small>{{ currentUserRole }}</small></span></div></header>
      <main class="workspace-content">
        <p class="workspace-eyebrow"><i></i> LIVE OPERATIONS · FLOOR ACTIVE</p><div class="workspace-title"><div><h1>{{ title }}</h1><p>{{ description }}</p></div><span class="date-label">Grand Central Bistro</span></div>

        <template v-if="page === 'users'">
          <section class="workspace-kpis"><article><small>TOTAL STAFF</small><strong>{{ managerCount + floorStaffCount }}</strong><span>Team members</span></article><article><small>ACTIVE ON SHIFT</small><strong>{{ staffOnShift }}</strong><span>Available today</span></article><article><small>MANAGERS</small><strong>{{ managerCount }}</strong><span>Leadership team</span></article><article><small>KITCHEN / FLOOR</small><strong>{{ floorStaffCount }}</strong><span>Cashier and service staff</span></article></section>
          <section class="workspace-card"><div class="card-heading"><div><h2>Team directory</h2><p>Staff access and roles</p></div><div class="card-tools"><select v-model="userRole"><option v-for="role in userRoles" :key="role">{{ role }}</option></select><button class="primary-button" @click="openAdd('users')">＋ Add Staff</button></div></div><div class="table-scroll"><table><thead><tr><th>STAFF MEMBER</th><th>ROLE</th><th>SHIFT</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody><tr v-for="user in filteredUsers" :key="user.id"><td><b>{{ user.name }}</b><small>{{ user.email }}</small></td><td>{{ user.role }}</td><td>{{ user.shift }}</td><td><button class="status-toggle" :class="user.active ? 'good' : 'muted'" @click="user.active = !user.active">{{ user.active ? 'Active' : 'Inactive' }}</button></td><td><button class="text-action" @click="openEdit('users', user)">Edit</button><button class="text-action danger" @click="removeItem('users', user)">Delete</button></td></tr></tbody></table></div></section>
        </template>

        <template v-else-if="page === 'menu'">
          <section class="workspace-card filter-card"><div class="tabs"><button v-for="category in menuCategories" :key="category" :class="{ selected: menuCategory === category }" @click="menuCategory = category">{{ category }}</button></div><button class="primary-button" @click="openAdd('menu')">＋ Add Menu Item</button></section>
          <section class="menu-grid"><article v-for="item in filteredMenu" :key="item.id" class="menu-item-card"><div class="menu-art">{{ item.emoji }}</div><div class="menu-item-body"><div class="menu-meta"><span>{{ item.category }}</span><span>{{ item.prep }} min</span></div><h2>{{ item.name }}</h2><div class="menu-bottom"><strong>{{ money(item.price) }}</strong><button class="status-toggle" :class="item.available ? 'good' : 'muted'" @click="item.available = !item.available">{{ item.available ? 'In Stock' : 'Sold Out' }}</button></div><div class="menu-actions"><button class="text-action" @click="openEdit('menu', item)">Edit item</button><button class="text-action danger" @click="removeItem('menu', item)">Delete</button></div></div></article></section>
        </template>

        <template v-else-if="page === 'tables'">
          <section class="workspace-card filter-card"><div class="tabs"><button v-for="area in areas" :key="area" :class="{ selected: tableArea === area }" @click="tableArea = area">{{ area }}</button></div><button class="primary-button" @click="openAdd('tables')">＋ Add Table</button></section><section class="table-card-grid"><article v-for="table in filteredTables" :key="table.id" class="floor-table"><div class="floor-table-top"><b>{{ table.number }}</b><span class="table-status" :class="table.status.toLowerCase()">{{ table.status }}</span></div><p>{{ table.area }}</p><strong>{{ table.seats }} Seats</strong><div class="table-guest">{{ table.guest || 'Ready for guests' }}</div><label>Update status <select v-model="table.status"><option>Available</option><option>Occupied</option><option>Reserved</option></select></label><button class="text-action danger" @click="removeItem('tables', table)">Remove table</button></article></section>
        </template>

        <template v-else-if="page === 'orders'">
          <section class="workspace-card"><div class="tabs order-tabs"><button v-for="status in orderFilters" :key="status" :class="{ selected: orderFilter === status }" @click="orderFilter = status">{{ status }}</button></div><div class="card-heading"><div><h2>All orders <span class="count-pill">{{ filteredOrders.length }}</span></h2><p>Orders #ORD-9841 through #ORD-9825</p></div></div><div class="table-scroll"><table><thead><tr><th>ORDER ID</th><th>CUSTOMER</th><th>TABLE / AREA</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th><th>TIME</th></tr></thead><tbody><tr v-if="ordersLoading"><td colspan="7">Loading shared orders…</td></tr><tr v-else-if="!filteredOrders.length"><td colspan="7">No orders received yet.</td></tr><tr v-for="order in filteredOrders" :key="order.id" class="clickable-row" @click="selectedOrder = order"><td><button class="order-link">{{ order.id }}</button></td><td><b>{{ order.customer }}</b></td><td>{{ order.table }}</td><td>{{ order.items.reduce((sum,item) => sum + item.qty, 0) }}</td><td>{{ money(order.total) }}</td><td><select class="inline-status" :value="order.status" @click.stop @change="updateWorkspaceOrderStatus(order, $event.target.value)"><option v-for="status in orderStatuses" :key="status">{{ status }}</option></select></td><td>{{ order.time }}</td></tr></tbody></table></div></section>
        </template>

        <template v-else-if="page === 'reports'">
          <section class="workspace-card report-toolbar"><div><h2>Sales overview</h2><p>Revenue and order activity</p></div><select v-model="reportRange"><option>Today</option><option>Last 7 Days</option><option>This Month</option></select></section><section class="workspace-kpis"><article><small>NET REVENUE</small><strong>{{ money(reportRevenue * .92) }}</strong><span>After estimated tax</span></article><article><small>TAX COLLECTED</small><strong>{{ money(reportRevenue * .08) }}</strong><span>Estimated VAT</span></article><article><small>AVG ORDER VALUE</small><strong>{{ money(reportRevenue / reportRows.reduce((sum, row) => sum + row.orders, 0)) }}</strong><span>Across selected period</span></article><article><small>REFUNDS</small><strong>{{ money(124) }}</strong><span>2 transactions</span></article></section><section class="workspace-card"><div class="card-heading"><div><h2>Daily sales breakdown</h2><p>{{ reportRange }} performance</p></div><button class="primary-button" @click="exportReport">⇩ Download CSV Report</button></div><div class="table-scroll"><table><thead><tr><th>DAY</th><th>ORDERS</th><th>NET SALES</th><th>AVERAGE ORDER</th></tr></thead><tbody><tr v-for="row in reportRows" :key="row.day"><td><b>{{ row.day }}</b></td><td>{{ row.orders }}</td><td>{{ money(row.revenue) }}</td><td>{{ money(row.revenue / row.orders) }}</td></tr></tbody></table></div></section>
        </template>

        <template v-else-if="page === 'analytics'">
          <section class="workspace-kpis"><article><small>TABLE TURNOVER RATE</small><strong>2.8×</strong><span>+0.3 vs last month</span></article><article><small>CUSTOMER RETURN RATE</small><strong>38.4%</strong><span>Returning guests</span></article><article><small>PEAK DINING HOUR</small><strong>7–8 PM</strong><span>Highest order volume</span></article><article><small>AVG. TABLE TIME</small><strong>64 min</strong><span>Across all areas</span></article></section><section class="analytics-cards"><article class="workspace-card"><div class="card-heading"><div><h2>Peak dining hours</h2><p>Guest orders by hour</p></div><span class="date-label">This week</span></div><div class="bar-chart"><div v-for="(hour, index) in ['11a','12p','1p','2p','3p','4p','5p','6p','7p','8p','9p']" :key="hour"><span :style="{ height: [22,42,36,20,18,28,48,72,96,84,55][index] + '%' }"></span><small>{{ hour }}</small></div></div></article><article class="workspace-card"><div class="card-heading"><div><h2>Top selling categories</h2><p>Share of menu revenue</p></div></div><div class="category-metrics"><div v-for="item in [{name:'Main Course',value:48,color:'#0d8aff'},{name:'Appetizers',value:22,color:'#43b581'},{name:'Drinks',value:18,color:'#f3ad42'},{name:'Desserts',value:12,color:'#a58bff'}]" :key="item.name"><span><i :style="{background:item.color}"></i>{{ item.name }}</span><b>{{ item.value }}%</b><div><i :style="{width:item.value+'%',background:item.color}"></i></div></div></div></article></section>
        </template>

        <template v-else-if="page === 'export'">
          <section class="workspace-card export-options"><div class="card-heading"><div><h2>Choose data to export</h2><p>Select one or more datasets for your report.</p></div></div><div class="export-grid"><button v-for="(type, index) in exportTypes" :key="type" class="export-choice" :class="{ chosen: selectedExports.includes(type) }" @click="toggleExport(type)"><span>{{ ['▤','☷','♙','$'][index] }}</span><b>{{ type }}</b><small>{{ ['Order details and payment history','Current dishes, categories and pricing','Team member and shift records','Revenue, tax and refund summaries'][index] }}</small><i>{{ selectedExports.includes(type) ? '✓ Selected' : 'Select' }}</i></button></div><div class="export-settings"><label>Date range<select v-model="exportRange"><option>Today</option><option>Last 7 Days</option><option>This Month</option><option>All time</option></select></label><label>File format<select v-model="exportFormat"><option>CSV</option><option>JSON</option><option>Excel/XLSX</option></select></label><button class="primary-button" @click="exportSelected">⇩ Export Now</button></div></section>
        </template>

        <template v-else-if="page === 'settings'">
          <form class="settings-stack" @submit.prevent="saveSettings"><section class="workspace-card settings-card"><div class="card-heading"><div><h2>Restaurant Profile</h2><p>Business details shown on receipts and reports</p></div></div><div class="settings-grid"><label>Restaurant name<input v-model="settings.name" /></label><label>Address<input v-model="settings.address" /></label><label>Phone number<input v-model="settings.phone" /></label><label>Currency<select v-model="settings.currency"><option>USD</option><option>EUR</option><option>GBP</option><option>CAD</option></select></label></div></section><section class="workspace-card settings-card"><div class="card-heading"><div><h2>Tax & Service Charge</h2><p>Applied to eligible guest orders</p></div></div><div class="settings-grid"><label>VAT / sales tax (%)<input v-model.number="settings.vat" type="number" min="0" max="100" step="0.1" /></label><label>Service fee (%)<input v-model.number="settings.service" type="number" min="0" max="100" step="0.1" /></label></div></section><section class="workspace-card settings-card"><div class="card-heading"><div><h2>Receipt & Printer Preferences</h2><p>Customize printed guest receipts</p></div></div><div class="settings-grid"><label class="wide-field">Receipt footer<input v-model="settings.receiptFooter" /></label><label>Printer<select v-model="settings.printer"><option>Front Counter Printer</option><option>Kitchen Printer</option><option>Receipt Printer 2</option></select></label><label class="switch-field">Automatically print receipts<input v-model="settings.autoPrint" type="checkbox" /></label></div></section><div class="settings-save"><button class="primary-button">Save Changes</button></div></form>
        </template>

        <template v-else-if="page === 'backup'">
          <section class="workspace-card backup-hero"><div><span class="backup-icon">⤓</span><h2>Protect your restaurant data</h2><p>Create a downloadable snapshot of staff, menu, tables, orders, and settings.</p></div><button class="primary-button" @click="createBackup">＋ Create Instant Backup</button></section><section class="workspace-card backup-settings"><div><h2>Automatic backup schedule</h2><p>Keep a rolling daily backup of your restaurant data.</p></div><label class="switch-field">{{ backupAutomatic ? 'Enabled' : 'Disabled' }}<input v-model="backupAutomatic" type="checkbox" /></label></section><section class="workspace-card"><div class="card-heading"><div><h2>Backup History</h2><p>{{ backups.length }} available backup{{ backups.length === 1 ? '' : 's' }}</p></div></div><div class="table-scroll"><table><thead><tr><th>BACKUP</th><th>CREATED</th><th>SIZE</th><th>ACTIONS</th></tr></thead><tbody><tr v-for="backup in backups" :key="backup.id"><td><b>{{ backup.name }}</b></td><td>{{ new Date(backup.date).toLocaleString() }}</td><td>{{ backup.size }}</td><td><button class="text-action" @click="downloadBackup(backup)">Download JSON</button><button class="text-action" @click="restoreBackup(backup)">Restore</button></td></tr></tbody></table></div></section>
        </template>
      </main>
    </section>

    <div v-if="modal" class="workspace-overlay" @click.self="modal = false"><form class="workspace-modal" @submit.prevent="saveDraft"><header><div><small>{{ editingId ? 'EDIT DETAILS' : 'NEW RECORD' }}</small><h2>{{ modalKind === 'users' ? (editingId ? 'Edit staff member' : 'Add staff member') : modalKind === 'menu' ? (editingId ? 'Edit menu item' : 'Add menu item') : 'Add restaurant table' }}</h2></div><button type="button" @click="modal = false">×</button></header><template v-if="modalKind === 'users'"><label>Full name<input v-model="draft.name" required /></label><label>Email address<input v-model="draft.email" type="email" required /></label><label>Role<select v-model="draft.role"><option v-for="role in userRoles.slice(1)" :key="role">{{ role }}</option></select></label><label>Shift<select v-model="draft.shift"><option v-for="shift in shifts" :key="shift">{{ shift }}</option></select></label><label class="switch-field">Active account<input v-model="draft.active" type="checkbox" /></label></template><template v-else-if="modalKind === 'menu'"><label>Dish name<input v-model="draft.name" required /></label><label>Category<select v-model="draft.category"><option v-for="category in menuCategories.slice(1)" :key="category">{{ category }}</option></select></label><div class="settings-grid"><label>Price<input v-model.number="draft.price" type="number" min="0" step="0.01" /></label><label>Prep time (minutes)<input v-model.number="draft.prep" type="number" min="1" /></label></div><label>Icon / emoji<input v-model="draft.emoji" /></label></template><template v-else><label>Area<select v-model="draft.area"><option v-for="area in areas.slice(1)" :key="area">{{ area }}</option></select></label><label>Seats<input v-model.number="draft.seats" type="number" min="1" max="20" /></label><label>Status<select v-model="draft.status"><option>Available</option><option>Occupied</option><option>Reserved</option></select></label><label>Assigned guest (optional)<input v-model="draft.guest" /></label></template><footer><button type="button" class="secondary-button" @click="modal = false">Cancel</button><button class="primary-button">{{ editingId ? 'Save changes' : 'Add record' }}</button></footer></form></div>
    <div v-if="selectedOrder" class="workspace-overlay drawer-overlay" @click.self="selectedOrder = null"><aside class="order-details-drawer"><header><div><small>ORDER DETAILS</small><h2>{{ selectedOrder.id }}</h2></div><button @click="selectedOrder = null">×</button></header><section><h3>Customer</h3><b>{{ selectedOrder.customer }}</b><p>Table / area: {{ selectedOrder.table }}</p></section><section><h3>Ordered items</h3><p v-for="item in selectedOrder.items" :key="item.name">{{ item.qty }} × {{ item.name }} <b>{{ money(item.qty * item.price) }}</b></p></section><div class="drawer-total"><span>Payment total</span><b>{{ money(selectedOrder.total) }}</b></div><section><p>Payment: {{ selectedOrder.paymentStatus }}<span v-if="selectedOrder.paymentMethod"> · {{ selectedOrder.paymentMethod }}</span></p></section><label>Order status<select v-model="selectedOrder.status"><option v-for="status in orderStatuses" :key="status">{{ status }}</option></select></label><div class="drawer-actions"><button class="secondary-button" @click="printReceipt(selectedOrder)">▣ Print Receipt</button><button class="primary-button" @click="saveSelectedOrderStatus">Update Status</button></div></aside></div>
    <div v-if="confirmRestore" class="workspace-overlay"><section class="confirm-modal"><h2>Restore this backup?</h2><p>This replaces current local demo data with the selected snapshot.</p><footer><button class="secondary-button" @click="confirmRestore = null">Cancel</button><button class="primary-button" @click="confirmRestoreNow">Restore backup</button></footer></section></div>
    <div v-if="toast" class="workspace-toast" role="status">✓ {{ toast }}</div>
  </div>
</template>

<style>
.workspace-shell,.workspace-shell *{box-sizing:border-box}.workspace-shell{--blue:#0d8aff;--ink:#1e2c40;height:100vh;display:flex;overflow:hidden;background:#e9edf3;color:#263448;font:14px/1.45 'DM Sans',Inter,Arial,sans-serif}.workspace-sidebar{width:260px;flex:0 0 260px;height:100vh;display:flex;flex-direction:column;background:#fff;border-right:1px solid #e3e8ef;box-shadow:8px 0 24px #0f172a1c;z-index:2}.workspace-brand{height:78px;padding:0 25px;display:flex;align-items:center;gap:14px;color:#172439;text-decoration:none;font-size:21px;font-weight:800}.workspace-brand span{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#edf4ff;color:var(--blue);font-size:23px}.workspace-sidebar nav{padding:12px 16px;display:grid;gap:9px}.workspace-sidebar nav a{min-height:52px;padding:0 15px;display:flex;align-items:center;gap:14px;border:1px solid #e7ebf1;border-radius:12px;background:#fff;box-shadow:0 8px 18px #0f172a26;color:#354155;text-decoration:none;font-size:15px;transition:.15s}.workspace-sidebar nav a:hover{transform:translateY(-1px);box-shadow:0 10px 22px #0f172a30}.workspace-sidebar nav a.active{border-color:var(--blue);background:var(--blue);box-shadow:0 8px 20px #0d8aff70;color:#fff;font-weight:700}.workspace-sidebar nav svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.workspace-logout{margin:auto 16px 20px;padding:14px 15px;border:1px solid #f2dddd;border-radius:12px;background:#fff;box-shadow:0 8px 18px #0f172a20;color:#e24141;text-align:left;font:inherit;cursor:pointer}.workspace-main{flex:1;min-width:0;height:100vh;display:flex;flex-direction:column;overflow:hidden}.workspace-header{height:82px;flex:0 0 82px;padding:0 34px;display:flex;align-items:center;gap:20px;background:#fff;border-bottom:1px solid #e7ebf1;box-shadow:0 5px 18px #0f172a17}.workspace-search{width:min(520px,45vw);height:54px;padding:0 18px;display:flex;align-items:center;gap:12px;border:1px solid #e2e7ee;border-radius:13px;background:#f7f9fc;box-shadow:0 7px 16px #0f172a18;color:#8792a1;font-size:23px}.workspace-search input{width:100%;border:0;outline:0;background:transparent;color:#263448;font:15px inherit}.workspace-search kbd{padding:3px 7px;border:1px solid #d9e0e9;border-radius:7px;background:#fff;font:12px inherit;white-space:nowrap}.workspace-role,.date-label{padding:9px 14px;border-radius:99px;background:#e9efff;color:#3457a6;font-weight:700;white-space:nowrap}.workspace-user{margin-left:auto;display:flex;align-items:center;gap:12px}.workspace-user .avatar{width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:#ead7c9;color:#78513c;font-weight:700}.workspace-user>span:last-child{display:grid;gap:2px}.workspace-user small{color:#8490a0}.workspace-content{width:100%;max-width:1700px;margin:0 auto;padding:30px 34px 48px;overflow-y:auto;overscroll-behavior:contain;scroll-behavior:smooth}.workspace-eyebrow{margin:0 0 9px;color:#708097;font-size:12px;font-weight:700;letter-spacing:.1em}.workspace-eyebrow i{width:8px;height:8px;margin-right:8px;display:inline-block;border-radius:50%;background:#20b879}.workspace-title{margin-bottom:25px;display:flex;align-items:center;justify-content:space-between;gap:20px}.workspace-title h1{margin:0;color:var(--ink);font-size:34px;letter-spacing:-.04em}.workspace-title p{margin:7px 0 0;color:#79869a;font-size:15px}.workspace-card,.workspace-kpis article,.menu-item-card,.floor-table{border:1px solid #e7ecf3;border-radius:16px;background:#fff;box-shadow:0 4px 18px #21344d0a}.workspace-card{margin-bottom:23px;padding:24px}.card-heading{margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:16px}.card-heading h2,.workspace-card>h2{margin:0;color:#253348;font-size:19px}.card-heading p,.workspace-card>p{margin:5px 0 0;color:#8792a1}.card-tools{display:flex;align-items:center;gap:10px}.card-tools select,.report-toolbar select,.export-settings select{height:42px;padding:0 13px;border:1px solid #d8e1ec;border-radius:10px;background:#fff;color:#344155;font:inherit}.primary-button,.secondary-button{min-height:43px;padding:0 17px;border:1px solid transparent;border-radius:10px;background:var(--blue);box-shadow:0 7px 16px #0d8aff4a;color:#fff;font:700 14px inherit;cursor:pointer}.primary-button:hover{background:#0879df}.secondary-button{border-color:#dbe3ed;background:#fff;box-shadow:0 5px 12px #0f172a1c;color:#43536a}.workspace-kpis{margin-bottom:23px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.workspace-kpis article{min-height:145px;padding:22px}.workspace-kpis small{display:block;color:#7e8b9d;font-size:12px;font-weight:700;letter-spacing:.08em}.workspace-kpis strong{display:block;margin:10px 0 4px;color:#1e2c40;font-size:30px}.workspace-kpis span{color:#8290a1}.table-scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}th{padding:13px 14px;border-bottom:1px solid #e9edf2;color:#7e8a9a;font-size:11px;letter-spacing:.07em}td{padding:15px 14px;border-bottom:1px solid #eff2f6;color:#475468}td b{color:#2a374a}td small{display:block;margin-top:3px;color:#8a96a6}tbody tr:last-child td{border-bottom:0}.status-toggle,.table-status{padding:6px 11px;border:0;border-radius:99px;font-size:12px;font-weight:700}.status-toggle{cursor:pointer}.status-toggle.good,.table-status.available{background:#e2f7eb;color:#168350}.status-toggle.muted{background:#edf0f4;color:#6f7b8b}.text-action,.order-link{margin-right:9px;padding:4px 6px;border:0;background:transparent;color:#087ce8;font:600 13px inherit;cursor:pointer}.text-action.danger{color:#d84444}.filter-card{display:flex;align-items:center;justify-content:space-between;gap:18px}.tabs{display:flex;gap:7px;flex-wrap:wrap}.tabs button{min-height:38px;padding:0 15px;border:1px solid transparent;border-radius:99px;background:#f1f4f8;color:#637186;font:600 13px inherit;cursor:pointer}.tabs button.selected{border-color:#0d8aff;background:#0d8aff;box-shadow:0 6px 15px #0d8aff48;color:#fff}.menu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.menu-item-card{overflow:hidden}.menu-art{height:150px;display:grid;place-items:center;background:linear-gradient(135deg,#fff4e8,#f4e4d3);font-size:64px}.menu-item-body{padding:18px}.menu-meta,.menu-bottom,.menu-actions{display:flex;align-items:center;justify-content:space-between;gap:10px}.menu-meta{color:#8290a1;font-size:12px}.menu-item-body h2{min-height:48px;margin:10px 0;color:#263448;font-size:18px}.menu-bottom strong{font-size:20px}.menu-actions{margin-top:15px;padding-top:12px;border-top:1px solid #edf0f4}.table-card-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.floor-table{padding:20px}.floor-table-top{display:flex;align-items:center;justify-content:space-between}.floor-table-top>b{font-size:22px}.table-status.occupied{background:#e3efff;color:#1474d2}.table-status.reserved{background:#fff2d8;color:#a76a06}.floor-table p{color:#8190a1}.floor-table>strong{font-size:16px}.table-guest{min-height:37px;margin:12px 0;padding:9px;border-radius:8px;background:#f5f7fa;color:#68768a;font-size:12px}.floor-table label{display:grid;gap:5px;color:#7d8999;font-size:12px}.floor-table select,.inline-status{height:35px;padding:0 8px;border:1px solid #dbe3ed;border-radius:8px;background:white;color:#43536a;font:inherit}.floor-table>.text-action{margin-top:12px}.order-tabs{margin-bottom:20px}.count-pill{padding:3px 8px;border-radius:99px;background:#edf3ff;color:#2678cd;font-size:12px}.clickable-row{cursor:pointer}.clickable-row:hover{background:#f5f9ff}.order-link{font-weight:700}.report-toolbar{display:flex;align-items:center;justify-content:space-between}.report-toolbar h2{margin:0}.report-toolbar p{margin:5px 0 0;color:#8290a1}.analytics-cards{display:grid;grid-template-columns:1.2fr 1fr;gap:22px}.analytics-cards .workspace-card{min-height:350px}.bar-chart{height:240px;padding:25px 10px 0;display:flex;align-items:flex-end;justify-content:space-around;border-bottom:1px solid #edf0f4}.bar-chart>div{height:100%;width:6%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:9px}.bar-chart span{width:100%;min-height:8px;border-radius:7px 7px 0 0;background:linear-gradient(180deg,#32a0ff,#0d8aff);box-shadow:0 5px 12px #0d8aff33}.bar-chart small{color:#8491a1;font-size:11px}.category-metrics{display:grid;gap:21px;margin-top:35px}.category-metrics>div{display:grid;grid-template-columns:1fr auto;gap:9px}.category-metrics span{color:#57657a}.category-metrics span i{width:9px;height:9px;margin-right:8px;display:inline-block;border-radius:50%}.category-metrics b{color:#263448}.category-metrics>div>div{grid-column:1/-1;height:9px;border-radius:99px;background:#eff2f6;overflow:hidden}.category-metrics>div>div i{height:100%;display:block;border-radius:inherit}.export-options>.card-heading{margin-bottom:23px}.export-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.export-choice{min-height:135px;padding:18px;display:grid;grid-template-columns:42px 1fr auto;align-items:center;gap:5px 13px;border:1px solid #e0e7f0;border-radius:14px;background:#fff;box-shadow:0 7px 16px #0f172a15;text-align:left;cursor:pointer}.export-choice.chosen{border-color:#0d8aff;box-shadow:0 8px 22px #0d8aff30}.export-choice>span{grid-row:span 3;width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#edf5ff;color:#0d8aff;font-size:23px}.export-choice b{font-size:15px}.export-choice small{color:#8793a3}.export-choice>i{grid-column:2/-1;color:#0d80eb;font-size:12px;font-style:normal}.export-settings{margin-top:24px;padding-top:20px;display:flex;align-items:flex-end;gap:15px;border-top:1px solid #edf0f4}.export-settings label,.settings-grid label,.workspace-modal>label{display:grid;flex:1;gap:7px;color:#516075;font-size:13px;font-weight:600}.export-settings select{display:block;width:100%;margin-top:4px}.settings-stack{display:grid;gap:3px}.settings-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.settings-grid input,.settings-grid select,.workspace-modal input,.workspace-modal select{height:45px;padding:0 12px;border:1px solid #d9e2ec;border-radius:10px;background:#fff;color:#344155;font:14px inherit}.wide-field{grid-column:span 2}.switch-field{display:flex;align-items:center;justify-content:space-between;gap:20px;color:#516075;font-size:13px}.switch-field input{width:19px;height:19px;accent-color:#0d8aff}.settings-save{display:flex;justify-content:flex-end;margin:0 0 25px}.backup-hero{display:flex;align-items:center;justify-content:space-between;gap:25px;padding:30px}.backup-hero>div{max-width:620px}.backup-icon{width:50px;height:50px;display:grid;place-items:center;border-radius:14px;background:#eaf4ff;color:#0d8aff;font-size:26px}.backup-hero h2{margin:15px 0 6px;font-size:22px}.backup-hero p{color:#7e8b9b}.backup-settings{display:flex;justify-content:space-between;align-items:center}.backup-settings h2{margin:0;font-size:17px}.backup-settings p{margin:5px 0 0;color:#8793a3}.workspace-overlay{position:fixed;z-index:40;inset:0;padding:20px;display:grid;place-items:center;background:#13243c75;backdrop-filter:blur(3px)}.workspace-modal,.confirm-modal{width:min(530px,100%);max-height:90vh;overflow-y:auto;padding:25px;border:1px solid #e5eaf1;border-radius:18px;background:#fff;box-shadow:0 24px 65px #0f172a52}.workspace-modal header,.order-details-drawer header{margin-bottom:22px;display:flex;justify-content:space-between;align-items:flex-start}.workspace-modal header small,.order-details-drawer header small{color:#71839a;font-size:11px;font-weight:700;letter-spacing:.1em}.workspace-modal h2,.order-details-drawer h2,.confirm-modal h2{margin:5px 0 0;color:#253348}.workspace-modal header button,.order-details-drawer header button{width:37px;height:37px;border:1px solid #e0e6ee;border-radius:10px;background:white;color:#66758a;font-size:24px;cursor:pointer}.workspace-modal>label{margin-bottom:15px}.workspace-modal footer,.confirm-modal footer{margin-top:23px;display:flex;justify-content:flex-end;gap:10px}.order-details-drawer{justify-self:end;width:min(520px,100%);height:calc(100vh + 40px);margin:-20px -20px -20px 0;padding:30px;overflow:auto;background:#fff;box-shadow:-18px 0 48px #0f172a42}.drawer-overlay{display:flex;justify-content:flex-end}.order-details-drawer section{padding:21px 0;border-bottom:1px solid #edf0f4}.order-details-drawer h3{margin:0 0 12px}.order-details-drawer p{color:#647287}.order-details-drawer section p b{float:right}.drawer-total{padding:22px 0;display:flex;justify-content:space-between;font-size:17px}.order-details-drawer>label{display:grid;gap:8px;font-weight:700}.order-details-drawer select{height:44px;padding:0 10px;border:1px solid #d9e1eb;border-radius:9px}.drawer-actions{margin-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:10px}.confirm-modal p{color:#738197}.workspace-toast{position:fixed;z-index:60;right:28px;bottom:28px;padding:14px 20px;border:1px solid #bfe8d0;border-radius:12px;background:#f0fff6;box-shadow:0 12px 30px #0f172a26;color:#167549;font-weight:700}
@media(max-width:1100px){.workspace-sidebar{width:220px;flex-basis:220px}.workspace-sidebar nav{padding-inline:12px}.workspace-content{padding:25px 22px}.table-card-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.menu-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace-kpis{gap:12px}.workspace-kpis article{padding:17px}.workspace-header{padding-inline:22px}}
@media(max-width:760px){.workspace-shell{height:100dvh;flex-direction:column}.workspace-sidebar{width:100%;height:auto;flex:0 0 auto}.workspace-brand{height:58px}.workspace-sidebar nav{padding:0 12px 10px;display:flex;overflow-x:auto}.workspace-sidebar nav a{min-width:max-content;min-height:42px;padding:0 12px;font-size:13px}.workspace-sidebar nav i{font-size:16px}.workspace-logout{display:none}.workspace-main{height:calc(100dvh - 120px)}.workspace-header{height:auto;min-height:64px;flex-basis:auto;padding:10px 14px;gap:10px;flex-wrap:wrap}.workspace-search{width:100%;height:43px;order:3}.workspace-role{display:none}.workspace-user{margin-left:auto}.workspace-content{padding:20px 14px 35px}.workspace-title{align-items:flex-start;flex-direction:column}.workspace-title h1{font-size:29px}.workspace-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace-kpis article{min-height:120px}.table-card-grid,.analytics-cards,.menu-grid{grid-template-columns:1fr}.filter-card,.backup-hero{align-items:stretch;flex-direction:column}.export-grid{grid-template-columns:1fr}.export-settings{align-items:stretch;flex-direction:column}.export-settings label{width:100%}.card-tools{flex-wrap:wrap}.settings-grid{grid-template-columns:1fr}.wide-field{grid-column:auto}.workspace-card{padding:17px}.workspace-modal{padding:19px}.order-details-drawer{padding:23px}.date-label{display:none}}
</style>
