<script setup>
import { clearAuthToken } from '../../api/tokenStorage'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  BarChart3,
  ClipboardList,
  DatabaseBackup,
  Download,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  ScrollText,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  UserCog,
  Users,
  UtensilsCrossed,
} from 'lucide-vue-next'
import AdminProfileModal from '../../components/admin/AdminProfileModal.vue'
import LanguageSwitcher from '../../components/common/LanguageSwitcher.vue'
import { menuItemApi } from '../../api/menuItemApi'
import { menuImageApi } from '../../api/menuImageApi'
import { categoryApi } from '../../api/categoryApi'
import { userApi } from '../../api/userApi'
import { tableApi } from '../../api/tableApi'
import { addressApi } from '../../api/addressApi'
import { orderApi } from '../../api/orderApi'
import { settingsApi } from '../../api/settingsApi'
import { contactApi } from '../../api/contactApi'
import { useCurrentUser } from '../../composables/useCurrentUser'
import { useI18n } from '../../stores/i18n'
import { menuItems, categories, menuLoading, menuError, menuSource, loadMenu } from '../../stores/menu'
import { menuItemImage } from '../../utils/menuItemImage'
import { unwrapApiCollection } from '../../api/axios'

const props = defineProps({ page: { type: String, required: true } })
const route = useRoute()
const router = useRouter()
const { t, tr } = useI18n()
const { user: currentUser, name: currentUserName, role: currentUserRole, initials: currentUserInitials, avatarUrl: currentUserAvatar, loadCurrentUser } = useCurrentUser()
const profileModalOpen = ref(false)
const navigation = [
  ['admin.nav.dashboard', '/admin/dashboard', LayoutDashboard],
  ['admin.nav.users', '/admin/users', Users],
  ['admin.nav.categories', '/admin/categories', FolderKanban],
  ['admin.nav.menu', '/admin/menu', UtensilsCrossed],
  ['admin.nav.addresses', '/admin/addresses', MapPin],
  ['admin.nav.tables', '/admin/tables', UtensilsCrossed],
  ['admin.nav.orders', '/admin/orders', ClipboardList],
  ['admin.nav.contacts', '/admin/contacts', Mail],
  ['admin.nav.reports', '/admin/reports', BarChart3],
  ['admin.nav.analytics', '/admin/analytics', TrendingUp],
  ['admin.nav.auditLogs', '/admin/audit-logs', ScrollText],
  ['admin.nav.export', '/admin/export', Download],
  ['admin.nav.settings', '/admin/settings', Settings],
  ['admin.nav.backup', '/admin/backup', DatabaseBackup],
]
const title = computed(() => t(`admin.page.${props.page}.title`))
const description = computed(() => t(`admin.page.${props.page}.desc`))
const search = ref('')
const toast = ref('')
const toastTimer = ref(0)
function notify(message) { toast.value = message; window.clearTimeout(toastTimer.value); toastTimer.value = window.setTimeout(() => { toast.value = '' }, 2800) }
function saveErrorMessage(error, action) {
  if (error.response?.status === 401) return 'Please sign in again before using this admin action.'
  if (error.response?.status === 403) return 'This account does not have the ADMIN role. Accounts created from Register are customer accounts; sign in with an administrator account or ask an existing admin to change your role.'
  return error.response?.data?.message || `Could not ${action}. Check the connection and try again.`
}
const users = ref([])
const usersLoading = ref(false)
const usersError = ref('')
const userRole = ref('All roles')
const userRoles = ['All roles', 'ADMIN', 'WAITER', 'KITCHEN_STAFF', 'CASHIER', 'PUBLIC_USER']
const roleLabels = { ADMIN: 'Admin', WAITER: 'Waiter', KITCHEN_STAFF: 'Kitchen staff', CASHIER: 'Cashier', PUBLIC_USER: 'Customer' }
function userRoleLabel(role) { return roleLabels[role] || role || 'Customer' }
const filteredUsers = computed(() => users.value.filter((item) => (userRole.value === 'All roles' || item.role === userRole.value) && `${item.name} ${item.username} ${item.email} ${userRoleLabel(item.role)}`.toLowerCase().includes(search.value.toLowerCase())))
function userCount(role) { return role === 'All roles' ? users.value.length : users.value.filter((user) => user.role === role).length }
function userInitials(name) { return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() }
function mapUser(user) {
  return { ...user, name: user.displayName || user.username, role: user.role || 'PUBLIC_USER', active: user.status === 'ACTIVE' }
}
async function loadUsers() {
  usersLoading.value = true
  usersError.value = ''
  try {
    const { data } = await userApi.getAll()
    users.value = unwrapApiCollection(data, ['content', 'users', 'items', 'results', 'data']).map(mapUser)
  } catch (error) {
    usersError.value = saveErrorMessage(error, 'load users')
  } finally {
    usersLoading.value = false
  }
}
function exportUsers() {
  downloadCsv('restaurant-team.csv', ['Name', 'Email', 'Role', 'Shift', 'Status'], filteredUsers.value.map((user) => [user.name, user.email, user.role, user.shift, user.active ? 'Active' : 'Inactive']))
  notify('Team directory export downloaded.')
}
function categoryLabel(category) { return typeof category === 'string' ? category : category?.name || '' }
function refreshAdminMenu() { return loadMenu({ includeUnavailable: true }) }
const adminMenuItems = computed(() => menuItems.value.map((item) => ({
  ...item,
  id: item.id ?? item._id,
  categoryLabel: categoryLabel(item.category || item.categoryName),
  categoryId: item.categoryId ?? item.category?.id ?? item.category?._id ?? '',
  prep: item.preparationTime ?? item.prepTime ?? item.prep ?? 0,
  available: item.isAvailable ?? item.available ?? true,
  image: menuItemImage(item),
})))
const menuCategories = computed(() => ['All', ...new Set(categories.value.map(categoryLabel).filter(Boolean))])
const menuCategory = ref('All')
const filteredMenu = computed(() => adminMenuItems.value.filter((item) => (menuCategory.value === 'All' || item.categoryLabel === menuCategory.value) && `${item.name} ${item.categoryLabel}`.toLowerCase().includes(search.value.toLowerCase())))
const availableMenuCount = computed(() => adminMenuItems.value.filter((item) => item.available).length)
const menuCategoryCount = computed(() => new Set(adminMenuItems.value.map((item) => item.categoryLabel).filter(Boolean)).size)
const menuSaving = ref(false)
const menuActionError = ref('')
const managedCategories = ref([])
const categoryDialog = ref(false)
const editingCategoryId = ref(null)
const categoryName = ref('')
const categoryActive = ref(true)
const categoryIconFile = ref(null)
const categoryIconPreview = ref('')
const categorySaving = ref(false)
const continueToMenuAfterCategory = ref(false)
async function loadManagedCategories() {
  try {
    const { data } = await categoryApi.getManage()
    managedCategories.value = Array.isArray(data) ? data : (data?.content ?? data?.items ?? [])
  } catch {
    managedCategories.value = categories.value
  }
}
function resolveAssetUrl(url) {
  if (!url) return ''
  const s = String(url).trim()
  if (/^(https?:|data:|blob:)/i.test(s)) return s
  return s.startsWith('/') ? s : `/${s}`
}
const sourceCategories = computed(() => (managedCategories.value.length ? managedCategories.value : categories.value))
const adminCategories = computed(() =>
  sourceCategories.value.map((cat) => {
    const id = cat?.id ?? cat?._id ?? cat?.name
    const name = categoryLabel(cat)
    const count = adminMenuItems.value.filter(
      (item) => String(item.categoryId || '') === String(id) || item.categoryLabel.toLowerCase() === name.toLowerCase()
    ).length
    return {
      id,
      name,
      count,
      iconUrl: resolveAssetUrl(cat?.iconUrl || cat?.icon || ''),
      sortOrder: cat?.sortOrder ?? 0,
      active: cat?.isActive !== false && cat?.active !== false,
      raw: cat,
    }
  })
)
const filteredCategories = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return adminCategories.value
  return adminCategories.value.filter((cat) => cat.name.toLowerCase().includes(q))
})
onMounted(() => {
  loadCurrentUser()
  if (props.page === 'menu' || props.page === 'categories' || props.page === 'analytics') {
    refreshAdminMenu()
    loadManagedCategories()
  }
  if (props.page === 'users' || props.page === 'export') loadUsers()
  if (props.page === 'tables') loadTablesFromApi()
  if (['orders', 'reports', 'analytics', 'export'].includes(props.page)) loadOrdersFromApi()
  if (props.page === 'export') {
    refreshAdminMenu()
    loadManagedCategories()
    loadTablesFromApi()
  }
  if (props.page === 'settings') loadSettingsFromApi()
  if (props.page === 'contacts') loadContacts()
})
function startMenuItem() {
  if (!categories.value.length) {
    notify(tr('Please create a category first in the Categories page.'))
    return
  }
  openAdd('menu')
}
function startCategory() {
  continueToMenuAfterCategory.value = false
  editingCategoryId.value = null
  categoryName.value = ''
  categoryActive.value = true
  categoryIconFile.value = null
  categoryIconPreview.value = ''
  categoryDialog.value = true
}
function editCategory(cat) {
  continueToMenuAfterCategory.value = false
  editingCategoryId.value = cat.id
  categoryName.value = cat.name
  categoryActive.value = cat.active
  categoryIconFile.value = null
  categoryIconPreview.value = cat.iconUrl || ''
  categoryDialog.value = true
}
function selectCategoryIcon(event) {
  const file = event.target.files?.[0]
  if (!file) return
  categoryIconFile.value = file
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') categoryIconPreview.value = reader.result
  }
  reader.readAsDataURL(file)
}
async function createCategory() {
  menuActionError.value = ''
  const name = categoryName.value.trim()
  if (!name) return notify('Enter a category name.')
  categorySaving.value = true
  try {
    if (editingCategoryId.value) {
      await categoryApi.update(editingCategoryId.value, {
        name,
        sortOrder: sourceCategories.value.find((c) => (c.id ?? c._id) === editingCategoryId.value)?.sortOrder ?? 0,
        isActive: categoryActive.value,
        iconFile: categoryIconFile.value,
      })
      await Promise.all([refreshAdminMenu(), loadManagedCategories()])
      categoryDialog.value = false
      editingCategoryId.value = null
      categoryName.value = ''
      categoryIconFile.value = null
      notify('Category updated.')
    } else {
      await categoryApi.create({
        name,
        sortOrder: sourceCategories.value.length,
        isActive: categoryActive.value,
        iconFile: categoryIconFile.value,
      })
      await Promise.all([refreshAdminMenu(), loadManagedCategories()])
      categoryDialog.value = false
      categoryName.value = ''
      categoryIconFile.value = null
      if (continueToMenuAfterCategory.value && categories.value.length) {
        continueToMenuAfterCategory.value = false
        openAdd('menu')
        notify('Category created. Add your menu item.')
      } else {
        continueToMenuAfterCategory.value = false
        notify('Category created.')
      }
    }
  } catch (error) {
    menuActionError.value = saveErrorMessage(error, editingCategoryId.value ? 'update category' : 'create category')
    notify(menuActionError.value)
  } finally {
    categorySaving.value = false
  }
}
async function toggleCategoryActive(cat) {
  menuActionError.value = ''
  try {
    await categoryApi.update(cat.id, {
      name: cat.name,
      sortOrder: cat.sortOrder ?? 0,
      isActive: !cat.active,
    })
    await Promise.all([refreshAdminMenu(), loadManagedCategories()])
    notify(!cat.active ? tr('Category is now active.') : tr('Category is now hidden.'))
  } catch (error) {
    menuActionError.value = saveErrorMessage(error, 'update category status')
    notify(menuActionError.value)
  }
}
async function deleteCategory(cat) {
  if (!window.confirm(`Delete category "${cat.name}"?`)) return
  menuActionError.value = ''
  try {
    await categoryApi.delete(cat.id)
    await Promise.all([refreshAdminMenu(), loadManagedCategories()])
    notify('Category deleted.')
  } catch (error) {
    menuActionError.value = saveErrorMessage(error, 'delete category')
    notify(menuActionError.value)
  }
}
function menuPayload(draft) {
  return {
    name: draft.name.trim(),
    description: draft.description?.trim() || '',
    price: Number(draft.price) || 0,
    categoryId: Number(draft.categoryId),
    isAvailable: Boolean(draft.available),
  }
}

function localMenuRecord(draft, id) {
  const category = categories.value.find((entry) => String(entry.id ?? entry._id) === String(draft.categoryId))
  return {
    ...(draft.id ? draft : {}),
    id: id ?? draft.id ?? `local-${Date.now()}`,
    name: draft.name.trim(),
    description: draft.description?.trim() || '',
    price: Number(draft.price) || 0,
    category,
    categoryId: draft.categoryId,
    preparationTime: Number(draft.prep) || 0,
    isAvailable: Boolean(draft.available),
    ...(draft.image ? { imageUrl: draft.image } : {}),
  }
}
const tables = ref([])
const areas = ref(['All Areas'])
const tableAddresses = ref([])
const tableArea = ref('All Areas')
const openingTableId = ref(null)
const filteredTables = computed(() => tables.value.filter((item) => (tableArea.value === 'All Areas' || item.area === tableArea.value) && `${item.number} ${item.area} ${item.guest}`.toLowerCase().includes(search.value.toLowerCase())))
async function loadTablesFromApi() {
  try {
    const [tablesRes, addrRes] = await Promise.allSettled([tableApi.getAll(), addressApi.getAll()])
    if (tablesRes.status === 'fulfilled') {
      const list = unwrapApiCollection(tablesRes.value.data, ['content', 'tables', 'items', 'results', 'data'])
      tables.value = list.map((tItem) => {
        const rawStatus = String(tItem.status || 'AVAILABLE').toUpperCase()
        const status = rawStatus === 'OCCUPIED' ? 'Occupied' : rawStatus === 'RESERVED' ? 'Reserved' : 'Available'
        const area = tItem.address?.name || 'Main Floor'
        return {
          id: tItem.id,
          number: `T-${String(tItem.tableNumber ?? tItem.id).padStart(2, '0')}`,
          seats: Number(tItem.seats) || 4,
          area,
          status,
          guest: '',
        }
      })
    }
    const addrNames = new Set()
    if (addrRes.status === 'fulfilled') {
      tableAddresses.value = unwrapApiCollection(addrRes.value.data, ['content', 'addresses', 'items', 'results', 'data'])
      tableAddresses.value.forEach((a) => a?.name && addrNames.add(a.name))
    }
    tables.value.forEach((tItem) => tItem.area && addrNames.add(tItem.area))
    areas.value = ['All Areas', ...addrNames]
  } catch {
    // Keep empty state gracefully if backend is unreachable.
  }
}
async function openAdminTableSession(table) {
  if (openingTableId.value != null) return
  openingTableId.value = table.id
  try {
    await loadCurrentUser()
    const waiterId = currentUser.value?.id ?? currentUser.value?._id
    if (!waiterId) throw new Error('Your staff profile could not be loaded. Sign out and sign in again.')

    const { data: sessionsData } = await tableApi.getSessions({ tableId: Number(table.id) })
    const sessions = unwrapApiCollection(sessionsData, ['content', 'sessions', 'items', 'data', 'results'])
    let session = sessions.find((entry) => String(entry.status).toUpperCase() === 'OPEN')
    if (!session) {
      const { data } = await tableApi.openSession({
        tableId: Number(table.id),
        openedBy: Number(waiterId),
        guestCount: 1,
      })
      session = data?.session || data
    }
    const sessionId = session?.id ?? session?.sessionId
    if (sessionId == null) throw new Error('The table session did not return an ID. Refresh the table list and try again.')
    localStorage.setItem('waiter_selected_table', String(table.id))
    localStorage.setItem('waiter_selected_session', String(sessionId))
    await router.push({ path: '/waiter/create-order', query: { sessionId: String(sessionId) } })
  } catch (error) {
    notify(error.response?.data?.message || error.message || 'Could not open this table session.')
  } finally {
    openingTableId.value = null
  }
}
const orderStatuses = ['PENDING', 'PREPARING', 'READY', 'COMPLETED', 'CANCELED']
const orders = ref([])
const ordersError = ref('')
const ordersLoading = ref(false)
async function loadOrdersFromApi() {
  ordersLoading.value = true
  ordersError.value = ''
  try {
    const { data } = await orderApi.getAll()
    const list = unwrapApiCollection(data, ['content', 'orders', 'items', 'results', 'data'])
    orders.value = list.map((order) => {
      const rawId = order.id ?? order._id ?? order.orderNumber
      const session = order.session ?? order.diningSession ?? {}
      const remarks = String(order.remarks || '')
      const customerRemark = remarks.match(/(?:^| · )Customer:\s*([^·]+)/i)?.[1]?.trim()
      const sessionKey = order.sessionId ?? session.id ?? session.sessionId
      const tableName = session.table?.tableNumber ?? session.table?.name ?? order.table?.tableNumber ?? order.tableName
      return {
      id: `#ORD-${rawId ?? '—'}`,
      rawId,
      customer: order.customer?.name || order.customerName || customerRemark || (order.submittedBy ? `User #${order.submittedBy}` : 'Guest'),
      table: tableName ? `Table ${tableName}` : sessionKey ? `Session #${sessionKey}` : '—',
      items: Array.isArray(order.items)
        ? order.items.map((line) => ({
            menuItemId: line.menuItemId ?? line.menuItem?.id ?? line.menuItem?._id,
            name: line.menuItemName || line.name || `Item #${line.menuItemId || ''}`,
            qty: Number(line.quantity) || 1,
            price: Number(line.unitPrice ?? line.priceAtPurchase ?? line.price) || 0,
          }))
        : [],
      total: Number(order.totalAmount) || 0,
      status: String(order.status || 'PENDING').toUpperCase(),
      createdAt: order.createdAt ?? order.created_at ?? order.orderDate ?? null,
      time: (order.createdAt ?? order.created_at ?? order.orderDate)
        ? new Date(order.createdAt ?? order.created_at ?? order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '—',
      }
    })
  } catch (error) {
    orders.value = []
    ordersError.value = saveErrorMessage(error, 'load orders')
  } finally {
    ordersLoading.value = false
  }
}
const orderFilter = ref('All')
const orderFilters = ['All', ...orderStatuses]
const selectedOrder = ref(null)
const filteredOrders = computed(() => orders.value.filter((item) => (orderFilter.value === 'All' || item.status === orderFilter.value) && `${item.id} ${item.customer} ${item.table}`.toLowerCase().includes(search.value.toLowerCase())))
const orderSummary = computed(() => ({
  total: orders.value.length,
  pending: orders.value.filter((order) => order.status === 'PENDING').length,
  preparing: orders.value.filter((order) => order.status === 'PREPARING').length,
  completed: orders.value.filter((order) => ['COMPLETED', 'SERVED'].includes(order.status)).length,
  revenue: orders.value.filter((order) => ['COMPLETED', 'SERVED'].includes(order.status)).reduce((sum, order) => sum + Number(order.total || 0), 0),
}))
function orderCount(status) {
  return status === 'All' ? orders.value.length : orders.value.filter((order) => order.status === status).length
}
function exportOrders() {
  downloadCsv('restaurant-orders.csv', ['Order ID', 'Customer', 'Table / Area', 'Items', 'Total', 'Status', 'Time'], filteredOrders.value.map((order) => [order.id, order.customer, order.table, order.items.reduce((sum, item) => sum + item.qty, 0), order.total, order.status, order.time]))
  notify('Orders export downloaded.')
}
async function saveOrderStatus() {
  if (!selectedOrder.value) return
  try {
    if (selectedOrder.value.rawId) {
      await orderApi.updateStatus(selectedOrder.value.rawId, selectedOrder.value.status)
    }
    notify(`Order ${selectedOrder.value.id} updated to ${selectedOrder.value.status}.`)
    selectedOrder.value = null
  } catch (error) {
    notify(saveErrorMessage(error, 'update order status'))
  }
}
async function changeOrderStatus(order, status) {
  const previousStatus = order.status
  order.status = status
  try {
    await orderApi.updateStatus(order.rawId, status.toLowerCase())
    notify(`Order ${order.id} updated to ${status}.`)
  } catch (error) {
    order.status = previousStatus
    notify(saveErrorMessage(error, 'update order status'))
  }
}
async function loadSettingsFromApi() {
  try {
    const { data } = await settingsApi.getAll()
    const list = unwrapApiCollection(data, ['content', 'settings', 'items', 'results', 'data'])
    list.forEach((s) => {
      if (s?.key && s.key in settings.value) {
        const num = Number(s.value)
        settings.value[s.key] = (s.key === 'vat' || s.key === 'service') && !Number.isNaN(num)
          ? num
          : s.key === 'autoPrint'
            ? s.value === 'true'
            : s.value
      }
    })
  } catch {
    // Keep defaults if settings API is unavailable.
  }
}
const contactFilter = ref('All messages')
const selectedContact = ref(null)
const contacts = ref([])
const contactsLoading = ref(false)
const contactsError = ref('')
const contactFilters = ['All messages', 'New', 'In progress', 'Resolved']
const filteredContacts = computed(() => contacts.value.filter((contact) => (contactFilter.value === 'All messages' || contact.status === contactFilter.value) && `${contact.name} ${contact.email} ${contact.subject} ${contact.message}`.toLowerCase().includes(search.value.toLowerCase())))
const newContactCount = computed(() => contacts.value.filter((contact) => contact.status === 'New').length)
function contactCount(filter) { return filter === 'All messages' ? contacts.value.length : contacts.value.filter((contact) => contact.status === filter).length }
function openContact(contact) { selectedContact.value = contact }
function contactStatusLabel(status) {
  return ({ NEW: 'New', IN_PROGRESS: 'In progress', RESOLVED: 'Resolved' })[status] || status || 'New'
}
function contactStatusValue(status) {
  return ({ New: 'NEW', 'In progress': 'IN_PROGRESS', Resolved: 'RESOLVED' })[status] || 'NEW'
}
function contactInitials(name) {
  return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}
function contactDate(value) {
  const date = value ? new Date(value) : null
  return date && Number.isFinite(date.getTime()) ? date.toLocaleString() : 'Just received'
}
function contactReplyHref(contact) {
  return `mailto:${contact.email}?subject=${encodeURIComponent(`Re: ${contact.subject}`)}`
}
async function loadContacts() {
  contactsLoading.value = true
  contactsError.value = ''
  try {
    const { data } = await contactApi.getAll()
    contacts.value = unwrapApiCollection(data, ['content', 'messages', 'items', 'results', 'data'])
      .map((message) => ({ ...message, status: contactStatusLabel(message.status) }))
    if (selectedContact.value) {
      selectedContact.value = contacts.value.find((message) => message.id === selectedContact.value.id) || null
    }
  } catch (error) {
    contactsError.value = saveErrorMessage(error, 'load contact messages')
  } finally {
    contactsLoading.value = false
  }
}
async function updateContactStatus(status) {
  const contact = selectedContact.value
  if (!contact) return
  const previousStatus = contact.status
  contact.status = status
  try {
    await contactApi.updateStatus(contact.id, contactStatusValue(status))
    notify(`Message marked ${status.toLowerCase()}.`)
  } catch (error) {
    contact.status = previousStatus
    notify(saveErrorMessage(error, 'update message status'))
  }
}
const reportRange = ref('Last 7 Days')
function buildReportRows(range) {
  const today = new Date()
  if (range === 'All time') {
    const dateKeys = [...new Set(orders.value.map((order) => {
      const date = order.createdAt ? new Date(order.createdAt) : null
      return date && Number.isFinite(date.getTime()) ? new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString() : null
    }).filter(Boolean))].sort()
    return dateKeys.map((key) => {
      const date = new Date(key)
      const dayOrders = orders.value.filter((order) => order.createdAt && new Date(order.createdAt).toDateString() === date.toDateString())
      const completed = dayOrders.filter((order) => ['COMPLETED', 'SERVED'].includes(order.status))
      return { day: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), orders: dayOrders.length, completed: completed.length, revenue: completed.reduce((sum, order) => sum + Number(order.total || 0), 0) }
    })
  }
  const start = new Date(today.getFullYear(), today.getMonth(), range === 'This Month' ? 1 : today.getDate() - (range === 'Today' ? 0 : 6))
  const days = range === 'This Month' ? today.getDate() : range === 'Today' ? 1 : 7
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    const dayOrders = orders.value.filter((order) => {
      const createdAt = order.createdAt ? new Date(order.createdAt) : null
      return createdAt && Number.isFinite(createdAt.getTime()) && createdAt.toDateString() === date.toDateString()
    })
    const completed = dayOrders.filter((order) => ['COMPLETED', 'SERVED'].includes(order.status))
    return {
      day: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      orders: dayOrders.length,
      completed: completed.length,
      revenue: completed.reduce((sum, order) => sum + Number(order.total || 0), 0),
    }
  })
}
const reportRows = computed(() => buildReportRows(reportRange.value))
const reportRevenue = computed(() => reportRows.value.reduce((sum, item) => sum + item.revenue, 0))
const reportCompletedCount = computed(() => reportRows.value.reduce((sum, item) => sum + item.completed, 0))
const analyticsHourLabels = Array.from({ length: 15 }, (_, index) => index + 8)
const analyticsHours = computed(() => {
  const counts = analyticsHourLabels.map((hour) => ({ hour, count: 0 }))
  orders.value.forEach((order) => {
    const date = order.createdAt ? new Date(order.createdAt) : null
    const entry = date && counts.find((item) => item.hour === date.getHours())
    if (entry) entry.count += 1
  })
  const max = Math.max(...counts.map((item) => item.count), 1)
  return counts.map((item) => ({ ...item, height: Math.max(4, Math.round((item.count / max) * 100)), label: new Date(2000, 0, 1, item.hour).toLocaleTimeString([], { hour: 'numeric' }) }))
})
const analyticsPeakHour = computed(() => {
  const peak = analyticsHours.value.reduce((best, item) => item.count > best.count ? item : best, { count: 0, label: '—' })
  return peak.count ? peak.label : '—'
})
const analyticsCompletionRate = computed(() => orders.value.length
  ? Math.round((orders.value.filter((order) => ['COMPLETED', 'SERVED'].includes(order.status)).length / orders.value.length) * 100)
  : 0)
const analyticsAverageCompletedOrder = computed(() => orderSummary.value.completed
  ? orderSummary.value.revenue / orderSummary.value.completed
  : 0)
const analyticsCategories = computed(() => {
  const totals = new Map()
  orders.value.filter((order) => ['COMPLETED', 'SERVED'].includes(order.status)).forEach((order) => {
    order.items.forEach((line) => {
      const menuItem = adminMenuItems.value.find((item) => String(item.id) === String(line.menuItemId) || item.name === line.name)
      const category = menuItem?.categoryLabel || 'Uncategorized'
      totals.set(category, (totals.get(category) || 0) + Number(line.price || 0) * Number(line.qty || 0))
    })
  })
  const total = [...totals.values()].reduce((sum, amount) => sum + amount, 0)
  return [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([name, amount], index) => ({ name, value: total ? Math.round((amount / total) * 100) : 0, color: ['#c2410c', '#43b581', '#f3ad42', '#a58bff'][index % 4] }))
})
const exportTypes = ['Orders History', 'Menu Catalog', 'Staff & Shift Logs', 'Financial Summary']
const selectedExports = ref(['Orders History'])
const exportFormat = ref('CSV')
const exportRange = ref('Last 7 Days')
function readLocalSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem('restoadmin-settings') || 'null')
    return stored && typeof stored === 'object' ? stored : {}
  } catch {
    return {}
  }
}
const settings = ref({ name: 'Grand Central Bistro', address: '', phone: '', currency: 'USD', vat: 0, service: 0, receiptFooter: '', printer: '', autoPrint: false, ...readLocalSettings() })
const backups = ref([])
const backupLoading = ref(false)
const modal = ref(false)
const modalKind = ref('')
const editingId = ref(null)
const draft = ref({})
const filteredGeneric = computed(() => {
  if (props.page === 'users') return filteredUsers.value
  if (props.page === 'menu') return filteredMenu.value
  if (props.page === 'tables') return filteredTables.value
  return filteredOrders.value
})
const staffOnShift = computed(() => users.value.filter((user) => user.active).length)
function money(amount) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: settings.value.currency || 'USD' }).format(Number(amount) || 0) }
function openAdd(kind) {
  modalKind.value = kind; editingId.value = null
  draft.value = kind === 'users' ? { username: '', name: '', email: '', role: 'WAITER', password: '' }
    : kind === 'menu' ? { name: '', categoryId: categories.value[0]?.id ?? categories.value[0]?._id ?? '', price: 0, prep: 15, description: '', available: true }
      : { seats: 4, area: 'Main Floor', status: 'Available', guest: '' }
  modal.value = true
}
function startTable() {
  if (!tableAddresses.value.length) {
    notify('Create a dining area before adding a table.')
    return
  }
  const area = tableAddresses.value[0]
  const existingNumbers = tables.value
    .filter((item) => item.area === area.name)
    .map((item) => Number(String(item.number).replace(/\D/g, '')) || 0)
  modalKind.value = 'tables'
  editingId.value = null
  draft.value = { area: area.name, tableNumber: Math.max(0, ...existingNumbers) + 1, seats: 4 }
  modal.value = true
}
function openEdit(kind, item) {
  modalKind.value = kind; editingId.value = item.id
  draft.value = kind === 'menu' ? { ...item, categoryId: item.categoryId || '', available: item.available, imageFile: null } : { ...item, name: item.displayName || item.name, username: item.username, originalRole: item.role }
  modal.value = true
}
function selectMenuImage(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) return notify('Choose an image file.')
  if (file.size > 2 * 1024 * 1024) return notify('Choose an image smaller than 2 MB.')
  const reader = new FileReader()
  reader.onload = () => {
    draft.value.image = String(reader.result || '')
    draft.value.imageFile = file
  }
  reader.onerror = () => notify('Could not read that image. Please try another file.')
  reader.readAsDataURL(file)
}
async function saveDraft() {
  if (modalKind.value === 'users') {
    if (!draft.value.username?.trim() || !draft.value.name?.trim() || !draft.value.email?.trim()) return notify('Enter a username, display name, and email address.')
    if (!editingId.value && (draft.value.password || '').length < 8) return notify('Enter a password with at least 8 characters.')
    menuSaving.value = true
    try {
      const payload = { username: draft.value.username.trim(), email: draft.value.email.trim(), displayName: draft.value.name.trim(), ...(draft.value.password ? { password: draft.value.password } : {}) }
      if (editingId.value) {
        await userApi.update(editingId.value, payload)
        if (draft.value.role !== draft.value.originalRole) await userApi.updateRole(editingId.value, draft.value.role)
      } else {
        await userApi.create({ ...payload, password: draft.value.password, role: draft.value.role })
      }
      await loadUsers()
      modal.value = false
      notify(editingId.value ? 'User updated.' : 'User created.')
    } catch (error) {
      usersError.value = saveErrorMessage(error, 'save user')
      notify(usersError.value)
    } finally {
      menuSaving.value = false
    }
    return
  } else if (modalKind.value === 'menu') {
    menuActionError.value = ''
    if (!draft.value.name.trim()) return notify('Enter a dish name.')
    if (!draft.value.categoryId) return notify('Choose a menu category before saving.')
    const payload = menuPayload(draft.value)
    menuSaving.value = true
    try {
      if (editingId.value) {
        await menuItemApi.update(editingId.value, payload)
        if (draft.value.imageFile) await menuImageApi.add(editingId.value, [draft.value.imageFile])
      } else await menuItemApi.create(payload, draft.value.imageFile ? [draft.value.imageFile] : [])
      await refreshAdminMenu()
    } catch (error) {
      menuActionError.value = saveErrorMessage(error, 'save the menu item')
      notify(menuActionError.value)
      return
    } finally { menuSaving.value = false }
  } else {
    const address = tableAddresses.value.find((item) => item.name === draft.value.area)
    if (!address) return notify('Choose a dining area before saving the table.')
    menuSaving.value = true
    try {
      await tableApi.create({
        addressId: address.id,
        tableNumber: Number(draft.value.tableNumber),
        seats: Number(draft.value.seats),
      })
      await loadTablesFromApi()
    } catch (error) {
      notify(saveErrorMessage(error, 'create the table'))
      return
    } finally {
      menuSaving.value = false
    }
  }
  modal.value = false; notify(editingId.value ? 'Changes saved.' : 'Added successfully.')
}
async function removeItem(kind, item) {
  if (!window.confirm(`Delete ${item.name || item.number}?`)) return
  if (kind === 'users') {
    try {
      await userApi.delete(item.id)
      await loadUsers()
      notify('User deleted.')
    } catch (error) {
      usersError.value = saveErrorMessage(error, 'delete user')
      notify(usersError.value)
    }
    return
  }
  if (kind === 'menu') {
    try {
      await menuItemApi.delete(item.id)
      await refreshAdminMenu()
    } catch (error) {
      notify(error.response?.data?.message || 'Could not delete menu item from the server. Check your connection and permissions.')
      return
    }
  }
  if (kind === 'tables') tables.value = tables.value.filter((entry) => entry.id !== item.id)
  notify('Item deleted.')
}
async function toggleUserAccess(user) {
  const enabled = !user.active
  try {
    const { data } = user.status === 'LOCKED'
      ? await userApi.unlock(user.id)
      : await userApi.setEnabled(user.id, enabled)
    Object.assign(user, mapUser(data))
    notify(user.status === 'ACTIVE' ? `${user.name} enabled.` : user.status === 'INACTIVE' ? `${user.name} disabled.` : `${user.name} account updated.`)
  } catch (error) {
    usersError.value = saveErrorMessage(error, 'change account access')
    notify(usersError.value)
  }
}
async function toggleMenuAvailability(item) {
  const nextAvailable = !item.available
  try {
    await menuItemApi.update(item.id, menuPayload({ ...item, available: nextAvailable }))
    await refreshAdminMenu()
    notify(`${item.name} ${nextAvailable ? 'marked available' : 'marked sold out'}.`)
  } catch (error) {
    notify(error.response?.data?.message || 'Could not update menu availability. Check your connection and permissions.')
  }
}
function toggleExport(type) { selectedExports.value = selectedExports.value.includes(type) ? selectedExports.value.filter((item) => item !== type) : [...selectedExports.value, type] }
function includedInExportRange(createdAt) {
  if (exportRange.value === 'All time') return true
  if (!createdAt) return false
  const date = new Date(createdAt)
  if (!Number.isFinite(date.getTime())) return false
  const today = new Date()
  if (exportRange.value === 'Today') return date.toDateString() === today.toDateString()
  if (exportRange.value === 'This Month') return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth()
  const earliest = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6)
  return date >= earliest && date <= today
}
function downloadFile(filename, content, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const link = document.createElement('a')
  link.href = url; link.download = filename; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function downloadCsv(filename, headers, rows) { downloadFile(filename, [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')) }
function exportReport() { downloadCsv('restaurant-sales-report.csv', ['Day', 'Orders', 'Revenue'], reportRows.value.map((row) => [row.day, row.orders, row.revenue])) }
function exportSelected() {
  if (!selectedExports.value.length) return notify('Select at least one data set.')
  const data = Object.fromEntries(selectedExports.value.map((type) => [type,
    type === 'Orders History' ? orders.value.filter((order) => includedInExportRange(order.createdAt)) : type === 'Menu Catalog' ? adminMenuItems.value : type === 'Staff & Shift Logs' ? users.value : buildReportRows(exportRange.value),
  ]))
  if (exportFormat.value === 'JSON') downloadFile('restoadmin-export.json', JSON.stringify(data, null, 2), 'application/json')
  else {
    const schemas = {
      'Orders History': ['Order ID', 'Customer', 'Table / Session', 'Total', 'Status', 'Created at'],
      'Menu Catalog': ['ID', 'Name', 'Category', 'Price', 'Available'],
      'Staff & Shift Logs': ['ID', 'Name', 'Email', 'Role', 'Status'],
      'Financial Summary': ['Day', 'Orders', 'Completed orders', 'Completed sales'],
    }
    const rowsFor = (type, rows) => rows.map((row) => type === 'Orders History'
      ? [row.id, row.customer, row.table, row.total, row.status, row.createdAt]
      : type === 'Menu Catalog'
        ? [row.id, row.name, row.categoryLabel, row.price, row.available ? 'Available' : 'Sold out']
        : type === 'Staff & Shift Logs'
          ? [row.id, row.name, row.email, row.role, row.active ? 'Active' : 'Inactive']
          : [row.day, row.orders, row.completed, row.revenue])
    const csv = Object.entries(data).flatMap(([name, rows]) => [name, schemas[name], ...rowsFor(name, rows)])
      .map((row) => Array.isArray(row) ? row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',') : row)
      .join('\n')
    downloadFile('restaurant-export.csv', csv)
  }
  notify('Your export download has started.')
}
async function createBackup() {
  backupLoading.value = true
  const requests = await Promise.allSettled([
    userApi.getAll(), menuItemApi.getAll(), categoryApi.getAll(), tableApi.getAll(),
    addressApi.getAll(), orderApi.getAll(), settingsApi.getAll(),
  ])
  const failed = requests.find((request) => request.status === 'rejected')
  if (failed) {
    backupLoading.value = false
    notify(saveErrorMessage(failed.reason, 'create a complete backup'))
    return
  }
  const payload = {
    createdAt: new Date().toISOString(),
    users: unwrapApiCollection(requests[0].value.data, ['content', 'users', 'items', 'results', 'data']),
    menuItems: unwrapApiCollection(requests[1].value.data, ['content', 'menuItems', 'items', 'results', 'data']),
    categories: unwrapApiCollection(requests[2].value.data, ['content', 'categories', 'items', 'results', 'data']),
    tables: unwrapApiCollection(requests[3].value.data, ['content', 'tables', 'items', 'results', 'data']),
    addresses: unwrapApiCollection(requests[4].value.data, ['content', 'addresses', 'items', 'results', 'data']),
    orders: unwrapApiCollection(requests[5].value.data, ['content', 'orders', 'items', 'results', 'data']),
    settings: requests[6].value.data,
  }
  const content = JSON.stringify(payload, null, 2)
  const size = new Blob([content]).size
  const sizeLabel = size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`
  const entry = { id: Date.now(), name: 'Restaurant data snapshot', date: payload.createdAt, size: sizeLabel, content }
  backups.value.unshift(entry)
  downloadBackup(entry)
  backupLoading.value = false
  notify('Complete restaurant snapshot downloaded.')
}
function downloadBackup(backup) { downloadFile(`restaurant-backup-${backup.id}.json`, backup.content, 'application/json') }
function printReceipt(order) { const content = [`${settings.value.name}`, `Receipt for ${order.id}`, `Customer: ${order.customer}`, `Table: ${order.table}`, ...order.items.map((item) => `${item.qty} × ${item.name} — ${money(item.qty * item.price)}`), `TOTAL ${money(order.total)}`].join('\n'); const popup = window.open('', '_blank', 'width=420,height=620'); if (popup) { popup.document.write(`<pre style="font:16px monospace;white-space:pre-wrap">${content}</pre>`); popup.document.close(); popup.print() } }
function logout() { clearAuthToken(); localStorage.removeItem('user'); window.location.href = '/login' }
async function saveSettings() {
  let localSaved = false
  try {
    localStorage.setItem('restoadmin-settings', JSON.stringify(settings.value))
    localSaved = true
  } catch {
    // The server save below can still succeed if browser storage is blocked.
  }
  try {
    await Promise.all(
      Object.entries(settings.value).map(([key, val]) =>
        settingsApi.save({ key, value: String(val ?? ''), description: `Restaurant setting: ${key}` })
      )
    )
    notify('Settings saved to server.')
  } catch (error) {
    notify(localSaved ? 'Server save failed. Settings were saved in this browser only.' : saveErrorMessage(error, 'save settings'))
  }
}
</script>

<template>
  <div translate="no" class="notranslate workspace-shell d-flex vh-100">
    <aside class="workspace-sidebar d-flex flex-column">
      <RouterLink class="workspace-brand" to="/admin/dashboard">
        <span class="workspace-brand-badge"><UtensilsCrossed :size="18" /></span>
        <div class="workspace-brand-text">
          <b>Bistro<em>.</em>Order</b>
          <small>{{ t('admin.panel') }}</small>
        </div>
      </RouterLink>
      <nav aria-label="Admin navigation">
        <RouterLink v-for="item in navigation" :key="item[1]" :to="item[1]" :class="{ active: route.path === item[1] }">
          <component :is="item[2]" :size="16" class="nav-icon" />
          <span>{{ t(item[0]) }}</span>
        </RouterLink>
      </nav>
      <button class="workspace-logout" type="button" @click="logout">
        <LogOut :size="16" />
        <span>{{ t('admin.logout') }}</span>
      </button>
    </aside>
    <section class="workspace-main d-flex flex-column flex-grow-1">
      <header class="workspace-header">
        <label class="workspace-search">
          <Search :size="16" class="search-icon" />
          <input v-model="search" :placeholder="t('admin.searchPlaceholder')" />
          <kbd>⌘K</kbd>
        </label>
        <span class="workspace-role">{{ currentUserRole }}</span>
        <div class="workspace-header-right">
          <LanguageSwitcher />
          <button
            type="button"
            class="workspace-user workspace-user-btn"
            :title="t('admin.editProfile')"
            @click="profileModalOpen = true"
          >
            <span class="avatar">
              <img v-if="currentUserAvatar" :src="currentUserAvatar" alt="Avatar" class="avatar-img" />
              <template v-else>{{ currentUserInitials }}</template>
            </span>
            <span><b>{{ currentUserName }}</b><small>{{ currentUserRole }}</small></span>
            <UserCog :size="14" class="user-edit-cog" />
          </button>
        </div>
      </header>
      <main class="workspace-content container-fluid flex-grow-1 overflow-auto">
        <p class="workspace-eyebrow"><i></i> {{ t('admin.liveOperations') }}</p><div class="workspace-title"><div><h1>{{ title }}</h1><p>{{ description }}</p></div><span class="date-label">{{ t('admin.dashboard.subtitle') }}</span></div>
        <p v-if="ordersError && ['orders', 'reports', 'analytics', 'export'].includes(page)" class="error-box" role="alert">{{ ordersError }} <button class="text-action" type="button" @click="loadOrdersFromApi">{{ t('menu.tryAgain') }}</button></p>

        <template v-if="page === 'users'">
          <p v-if="usersError" class="error-box" role="alert">{{ usersError }} <button class="text-action" type="button" @click="loadUsers">Try again</button></p>
          <section class="workspace-kpis user-kpis"><article><small>TEAM MEMBERS</small><strong>{{ users.length }}</strong><span>People with restaurant access</span></article><article><small>ACTIVE ACCOUNTS</small><strong>{{ staffOnShift }}</strong><span>Ready for their shift</span></article><article><small>LEADERSHIP</small><strong>{{ users.filter(user => user.role === 'ADMIN').length }}</strong><span>Admins and managers</span></article><article><small>SERVICE TEAM</small><strong>{{ users.filter(user => ['KITCHEN_STAFF','WAITER','CASHIER'].includes(user.role)).length }}</strong><span>Kitchen and floor staff</span></article></section>
          <section class="workspace-card users-panel"><div class="users-panel-heading"><div class="users-title-group"><span class="users-heading-icon">♙</span><div><h2>Team directory</h2><p>Manage staff profiles, roles and shift access.</p></div></div><div class="users-actions"><button class="secondary-button btn btn-outline-secondary" @click="exportUsers">⇩ Export</button><button class="primary-button btn btn-primary" @click="openAdd('users')">＋ Add team member</button></div></div><div class="user-filter-row"><div class="tabs user-role-tabs" aria-label="Filter staff by role"><button v-for="role in userRoles" :key="role" :class="{ selected: userRole === role }" @click="userRole = role">{{ role === 'All roles' ? 'Everyone' : userRoleLabel(role) }}<span>{{ userCount(role) }}</span></button></div><span class="staff-count">{{ filteredUsers.length }} member{{ filteredUsers.length === 1 ? '' : 's' }}</span></div><div v-if="usersLoading" class="users-empty" role="status">Loading user accounts…</div><div v-else-if="filteredUsers.length" class="table-scroll"><table class="table table-hover align-middle mb-0 users-table"><thead><tr><th>TEAM MEMBER</th><th>ROLE</th><th>USERNAME</th><th>ACCOUNT</th><th>QUICK ACTIONS</th></tr></thead><tbody><tr v-for="user in filteredUsers" :key="user.id"><td><div class="team-member-cell"><span class="team-avatar" :class="'avatar-' + user.role.toLowerCase()">{{ userInitials(user.name) }}</span><span><b>{{ user.name }}</b><small>{{ user.email }}</small></span></div></td><td><span class="user-role-badge" :class="'role-' + user.role.toLowerCase()">{{ userRoleLabel(user.role) }}</span></td><td><span class="shift-label">{{ user.username }}</span></td><td><button class="account-state" :class="user.active ? 'account-active' : 'account-inactive'" :disabled="usersLoading" @click="toggleUserAccess(user)"><i></i>{{ user.status === 'LOCKED' ? 'Locked · unlock' : user.active ? 'Active' : 'Inactive' }}</button></td><td><div class="user-row-actions"><button class="user-edit-button" @click="openEdit('users', user)">Edit profile</button><button class="user-delete-button" :aria-label="`Delete ${user.name}`" @click="removeItem('users', user)">···</button></div></td></tr></tbody></table></div><div v-else class="users-empty"><span>♙</span><h3>{{ users.length ? 'No team members found' : 'No user accounts yet' }}</h3><p>{{ users.length ? 'Try a different role or update your search.' : 'Create a user account to get started.' }}</p><button class="secondary-button btn btn-outline-secondary" @click="userRole = 'All roles'; search = ''">Clear filters</button></div><footer class="users-panel-footer"><span>Showing <b>{{ filteredUsers.length }}</b> of <b>{{ users.length }}</b> team members</span><span>Changes are saved to the server</span></footer></section>
        </template>

        <template v-else-if="page === 'categories'">
          <section class="workspace-kpis menu-kpis">
            <article><small>{{ tr('TOTAL CATEGORIES') }}</small><strong>{{ adminCategories.length }}</strong><span>{{ tr('Menu sections') }}</span></article>
            <article><small>{{ tr('ACTIVE CATEGORIES') }}</small><strong>{{ adminCategories.filter(c => c.active).length }}</strong><span>{{ tr('Visible to guests') }}</span></article>
            <article><small>{{ tr('HIDDEN CATEGORIES') }}</small><strong>{{ adminCategories.filter(c => !c.active).length }}</strong><span>{{ tr('Draft or hidden') }}</span></article>
            <article><small>{{ tr('TOTAL DISHES') }}</small><strong>{{ adminMenuItems.length }}</strong><span>{{ tr('Assigned across categories') }}</span></article>
          </section>
          <p v-if="menuError" class="error-box" role="alert">{{ tr(menuError) }} <button class="text-action" @click="loadMenu">{{ tr('Try again') }}</button></p>
          <p v-if="menuActionError" class="error-box" role="alert">{{ tr(menuActionError) }}</p>
          <section class="workspace-card menu-toolbar">
            <div class="menu-toolbar-copy">
              <span class="menu-toolbar-icon"><FolderKanban :size="20" /></span>
              <div><h2>{{ tr('Menu categories') }}</h2><p>{{ tr('Create, rename, or remove categories used across the public menu.') }}</p></div>
            </div>
            <div class="menu-toolbar-actions">
              <button class="primary-button btn btn-primary" type="button" @click="startCategory">＋ {{ tr('Add category') }}</button>
            </div>
            <div class="menu-toolbar-bottom">
              <label class="menu-search"><Search :size="15" /> <input v-model="search" :placeholder="tr('Search categories')" aria-label="Search categories" /></label>
              <RouterLink to="/admin/menu" class="secondary-button btn btn-outline-secondary">{{ tr('Open Menu Items') }} →</RouterLink>
            </div>
          </section>
          <section v-if="filteredCategories.length" class="category-card-grid">
            <article v-for="cat in filteredCategories" :key="cat.id" class="floor-table category-admin-card">
              <div class="category-card-head">
                <div class="category-icon-box">
                  <img v-if="cat.iconUrl" :src="cat.iconUrl" :alt="cat.name" class="category-icon-img" />
                  <FolderKanban v-else :size="22" />
                </div>
                <div class="category-card-meta">
                  <b>{{ tr(cat.name) }}</b>
                  <span class="category-dish-count">{{ cat.count }} {{ cat.count === 1 ? tr('dish') : tr('dishes') }}</span>
                </div>
                <button
                  type="button"
                  class="table-status category-status-btn"
                  :class="cat.active ? 'available' : 'muted'"
                  :title="cat.active ? tr('Click to hide') : tr('Click to activate')"
                  @click="toggleCategoryActive(cat)"
                >
                  {{ cat.active ? tr('Active') : tr('Hidden') }}
                </button>
              </div>
              <div class="category-card-actions">
                <button class="cat-action-btn" type="button" @click="editCategory(cat)">
                  <Pencil :size="13" /> {{ tr('Edit') }}
                </button>
                <button class="cat-action-btn danger" type="button" @click="deleteCategory(cat)">
                  <Trash2 :size="13" /> {{ tr('Delete') }}
                </button>
              </div>
            </article>
          </section>
          <section v-else class="workspace-card menu-empty">
            <span><FolderKanban :size="22" /></span>
            <h2>{{ search ? tr('No matching categories') : tr('No categories yet') }}</h2>
            <p>{{ search ? tr('Try another search term.') : tr('Create your first category to organize menu items.') }}</p>
            <button v-if="search" class="secondary-button btn btn-outline-secondary" @click="search = ''">{{ tr('Clear search') }}</button>
            <button v-else class="primary-button btn btn-primary" @click="startCategory">＋ {{ tr('Add category') }}</button>
          </section>
        </template>

        <template v-else-if="page === 'menu'">
          <section class="workspace-kpis menu-kpis"><article><small>MENU ITEMS</small><strong>{{ menuItems.length }}</strong><span>Across {{ menuCategoryCount }} categories</span></article><article><small>AVAILABLE NOW</small><strong>{{ availableMenuCount }}</strong><span>Visible to customers</span></article><article><small>SOLD OUT</small><strong>{{ menuItems.length - availableMenuCount }}</strong><span>Temporarily unavailable</span></article><article><small>AVERAGE PRICE</small><strong>{{ money(menuItems.length ? menuItems.reduce((sum, item) => sum + Number(item.price || 0), 0) / menuItems.length : 0) }}</strong><span>Across the full menu</span></article></section>
          <p v-if="menuError" class="error-box" role="alert">{{ menuError }} <button class="text-action" @click="loadMenu">Try again</button></p>
          <p v-if="menuActionError" class="error-box" role="alert">{{ menuActionError }}</p>
          <div v-if="menuLoading && !menuItems.length" class="workspace-card menu-empty"><span>◌</span><h2>Loading the restaurant menu</h2><p>Getting the latest items from the menu catalog.</p></div>
          <section class="workspace-card menu-toolbar"><div class="menu-toolbar-copy"><span class="menu-toolbar-icon"><UtensilsCrossed :size="20" /></span><div><h2>{{ tr('Menu catalog') }}</h2><p>{{ tr('These are the same dishes guests see on the public menu.') }}</p></div></div><div class="menu-toolbar-actions"><button class="primary-button btn btn-primary" type="button" @click="startMenuItem">＋ {{ tr('Add menu item') }}</button></div><div class="menu-toolbar-bottom"><label class="menu-search"><Search :size="15" /> <input v-model="search" :placeholder="tr('Search menu items')" aria-label="Search menu items" /></label><div class="tabs" aria-label="Filter menu by category"><button v-for="category in menuCategories" :key="category" :class="{ selected: menuCategory === category }" @click="menuCategory = category">{{ category === 'All' ? t('home.all') : tr(category) }}<span v-if="category === 'All'">{{ menuItems.length }}</span></button></div></div></section>
          <div class="menu-results-heading"><div><h2>{{ menuCategory === 'All' ? 'All dishes' : menuCategory }}</h2><p>{{ filteredMenu.length }} item{{ filteredMenu.length === 1 ? '' : 's' }} in this view</p></div><span class="menu-live-label"><i></i>{{ menuSource === 'remote' ? 'Synced with public menu' : 'Shared in this browser' }}</span></div>
          <section v-if="filteredMenu.length" class="menu-grid"><article v-for="item in filteredMenu" :key="item.id" class="menu-item-card"><div class="menu-art"><img v-if="item.image" :src="item.image" :alt="item.name" /><span v-else>🍽️</span><span class="menu-availability" :class="item.available ? 'is-available' : 'is-unavailable'">{{ item.available ? 'Available' : 'Sold out' }}</span><button class="menu-edit-icon" aria-label="Edit menu item" @click="openEdit('menu', item)">✎</button></div><div class="menu-item-body"><div class="menu-meta"><span class="menu-category-label">{{ item.categoryLabel || 'Uncategorized' }}</span><span v-if="item.prep">◷ {{ item.prep }} min</span></div><h3>{{ item.name }}</h3><p class="menu-description">{{ item.description || 'No description has been added yet.' }}</p><div class="menu-bottom"><strong>{{ money(item.price) }}</strong><button class="menu-availability-toggle" :class="item.available ? 'is-available' : 'is-unavailable'" @click="toggleMenuAvailability(item)"><i></i>{{ item.available ? 'Mark sold out' : 'Mark available' }}</button></div><div class="menu-actions"><button class="text-action" @click="openEdit('menu', item)">Edit details</button><button class="text-action danger" @click="removeItem('menu', item)">Delete item</button></div></div></article></section>
          <section v-else-if="!menuLoading" class="workspace-card menu-empty"><span>☷</span><h2>{{ search || menuCategory !== 'All' ? 'No matching menu items' : 'Your menu is empty' }}</h2><p>{{ search || menuCategory !== 'All' ? 'Try clearing your search or selecting another category.' : 'Add items here and they will appear on the public menu.' }}</p><button v-if="search || menuCategory !== 'All'" class="secondary-button btn btn-outline-secondary" @click="search = ''; menuCategory = 'All'">Clear filters</button><button v-else class="primary-button btn btn-primary" :disabled="!categories.length" @click="openAdd('menu')">Add your first item</button></section>
          <section v-else class="workspace-card menu-empty"><span>⌕</span><h2>No menu items found</h2><p>Try another search or choose a different category.</p><button class="secondary-button btn btn-outline-secondary" @click="search = ''; menuCategory = 'All'">Clear filters</button></section>
        </template>

        <template v-else-if="page === 'tables'">
          <section class="workspace-card filter-card tables-filter-card">
            <div class="tabs"><button v-for="area in areas" :key="area" :class="{ selected: tableArea === area }" @click="tableArea = area">{{ area }}</button></div>
            <div class="tables-filter-actions">
              <RouterLink to="/waiter/tables" class="secondary-button btn btn-outline-secondary">Open table sessions</RouterLink>
              <button class="primary-button btn btn-primary" @click="startTable">＋ Add Table</button>
            </div>
          </section>
          <section v-if="filteredTables.length" class="table-card-grid">
            <article v-for="table in filteredTables" :key="table.id" class="floor-table">
              <div class="floor-table-top"><b>{{ table.number }}</b><span class="table-status" :class="table.status.toLowerCase()">{{ table.status }}</span></div>
              <p>{{ table.area }}</p>
              <strong>{{ table.seats }} Seats</strong>
              <div class="table-guest">{{ table.guest || 'Ready for guests' }}</div>
              <button
                type="button"
                class="secondary-button btn btn-outline-secondary admin-open-session"
                :disabled="openingTableId === table.id"
                @click="openAdminTableSession(table)"
              >{{ openingTableId === table.id ? 'Opening session…' : table.status === 'Occupied' ? 'Continue active session →' : 'Open session →' }}</button>
            </article>
          </section>
          <section v-else class="workspace-card menu-empty"><span>▦</span><h2>No tables in this area</h2><p>Add a table to make it available for dining sessions.</p></section>
        </template>

        <template v-else-if="page === 'orders'">
          <section class="workspace-kpis order-kpis"><article><small>TOTAL ORDERS</small><strong>{{ orderSummary.total }}</strong><span>All service channels</span></article><article><small>NEEDS ATTENTION</small><strong>{{ orderSummary.pending }}</strong><span>Waiting to be accepted</span></article><article><small>IN THE KITCHEN</small><strong>{{ orderSummary.preparing }}</strong><span>Being prepared now</span></article><article><small>COMPLETED SALES</small><strong>{{ money(orderSummary.revenue) }}</strong><span>{{ orderSummary.completed }} completed orders</span></article></section>
          <section class="workspace-card orders-panel"><div class="orders-panel-heading"><div><span class="orders-heading-icon">▣</span><div><h2>Order queue</h2><p>Track incoming orders and keep service moving.</p></div></div><button class="secondary-button btn btn-outline-secondary export-orders-button" @click="exportOrders">⇩ Export orders</button></div><div class="order-tabs-wrap"><div class="tabs order-tabs"><button v-for="status in orderFilters" :key="status" :class="{ selected: orderFilter === status }" @click="orderFilter = status">{{ status === 'Preparing' ? 'In progress' : status }}<span>{{ orderCount(status) }}</span></button></div></div><div class="orders-table-heading"><div><h3>{{ orderFilter === 'All' ? 'All orders' : orderFilter === 'Preparing' ? 'In progress' : orderFilter }} <span class="count-pill">{{ filteredOrders.length }}</span></h3><p>{{ search ? `Results matching “${search}”` : 'Select an order to view its details' }}</p></div><span class="orders-live"><i></i> Live queue</span></div><div v-if="filteredOrders.length" class="table-scroll"><table class="table table-hover align-middle mb-0 orders-table"><thead><tr><th>ORDER</th><th>GUEST</th><th>TABLE / TYPE</th><th>ITEMS</th><th>AMOUNT</th><th>STATUS</th><th>TIME</th><th></th></tr></thead><tbody><tr v-for="order in filteredOrders" :key="order.id" class="clickable-row" @click="selectedOrder = order"><td><button class="order-link">{{ order.id }}</button><small class="order-date-label">{{ order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—' }} · {{ order.time }}</small></td><td><b>{{ order.customer }}</b><small>Guest</small></td><td>{{ order.table }}</td><td><span class="order-item-count">{{ order.items.reduce((sum,item) => sum + item.qty, 0) }} items</span></td><td><b>{{ money(order.total) }}</b></td><td><select class="inline-status order-status" :class="'status-' + order.status.toLowerCase().replaceAll(' ', '-')" :value="order.status" :aria-label="`Status for ${order.id}`" @click.stop @change="changeOrderStatus(order, $event.target.value)"><option v-for="status in orderStatuses" :key="status">{{ status }}</option></select></td><td>{{ order.time }}</td><td><button class="order-open-button" :aria-label="`View ${order.id}`" @click.stop="selectedOrder = order">›</button></td></tr></tbody></table></div><div v-else class="orders-empty"><span>⌕</span><h3>No orders found</h3><p>Choose another status or change your search.</p><button class="secondary-button btn btn-outline-secondary" @click="orderFilter = 'All'; search = ''">Clear filters</button></div></section>
        </template>

        <template v-else-if="page === 'reports'">
          <section class="workspace-card report-toolbar"><div><h2>{{ tr('Sales overview') }}</h2><p>{{ tr('Revenue and order activity') }}</p></div><select v-model="reportRange"><option value="Today">{{ tr('Today') }}</option><option value="Last 7 Days">{{ tr('Last 7 Days') }}</option><option value="This Month">{{ tr('This Month') }}</option></select></section><section class="workspace-kpis"><article><small>{{ tr('COMPLETED SALES') }}</small><strong>{{ money(reportRevenue) }}</strong><span>{{ tr('Completed orders only') }}</span></article><article><small>{{ tr('ORDERS') }}</small><strong>{{ reportRows.reduce((sum, row) => sum + row.orders, 0) }}</strong><span>{{ tr('Across selected period') }}</span></article><article><small>{{ tr('AVG COMPLETED ORDER') }}</small><strong>{{ money(reportCompletedCount ? reportRevenue / reportCompletedCount : 0) }}</strong><span>{{ reportCompletedCount }} {{ tr('completed orders') }}</span></article><article><small>{{ tr('REFUNDS') }}</small><strong>—</strong><span>{{ tr('Payment refund data is not available') }}</span></article></section><section class="workspace-card"><div class="card-heading"><div><h2>{{ tr('Daily sales breakdown') }}</h2><p>{{ tr(reportRange) }} {{ tr('performance') }}</p></div><button class="primary-button btn btn-primary" @click="exportReport">⇩ {{ tr('Download CSV Report') }}</button></div><div class="table-scroll"><table><thead><tr><th>{{ tr('DAY') }}</th><th>{{ tr('ORDERS') }}</th><th>{{ tr('COMPLETED SALES') }}</th><th>{{ tr('AVERAGE COMPLETED ORDER') }}</th></tr></thead><tbody><tr v-for="row in reportRows" :key="row.day"><td><b>{{ row.day }}</b></td><td>{{ row.orders }}</td><td>{{ money(row.revenue) }}</td><td>{{ money(row.completed ? row.revenue / row.completed : 0) }}</td></tr></tbody></table></div></section>
        </template>

        <template v-else-if="page === 'analytics'">
          <section class="workspace-kpis"><article><small>{{ tr('TOTAL ORDERS') }}</small><strong>{{ orderSummary.total }}</strong><span>{{ tr('Loaded restaurant orders') }}</span></article><article><small>{{ tr('COMPLETION RATE') }}</small><strong>{{ analyticsCompletionRate }}%</strong><span>{{ tr('Completed or served orders') }}</span></article><article><small>{{ tr('PEAK ORDER HOUR') }}</small><strong>{{ analyticsPeakHour }}</strong><span>{{ tr('Based on order timestamps') }}</span></article><article><small>{{ tr('AVG COMPLETED ORDER') }}</small><strong>{{ money(analyticsAverageCompletedOrder) }}</strong><span>{{ orderSummary.completed }} {{ tr('completed orders') }}</span></article></section><section class="analytics-cards"><article class="workspace-card"><div class="card-heading"><div><h2>{{ tr('Orders by hour') }}</h2><p>{{ tr('Based on loaded order timestamps') }}</p></div></div><div v-if="orderSummary.total" class="bar-chart"><div v-for="hour in analyticsHours" :key="hour.hour"><span :style="{ height: hour.height + '%' }" :title="`${hour.count} orders`"></span><small>{{ hour.label }}</small></div></div><div v-else class="orders-empty"><p>{{ tr('No order data is available for this period.') }}</p></div></article><article class="workspace-card"><div class="card-heading"><div><h2>{{ tr('Top selling categories') }}</h2><p>{{ tr('Share of completed order item sales') }}</p></div></div><div v-if="analyticsCategories.length" class="category-metrics"><div v-for="item in analyticsCategories" :key="item.name"><span><i :style="{background:item.color}"></i>{{ tr(item.name) }}</span><b>{{ item.value }}%</b><div><i :style="{width:item.value+'%',background:item.color}"></i></div></div></div><div v-else class="orders-empty"><p>{{ tr('No completed order item data is available yet.') }}</p></div></article></section>
        </template>

        <template v-else-if="page === 'export'">
          <section class="workspace-card export-options"><div class="card-heading"><div><h2>{{ tr('Choose data to export') }}</h2><p>{{ tr('Select one or more datasets for your report.') }}</p></div></div><div class="export-grid"><button v-for="(type, index) in exportTypes" :key="type" class="export-choice" :class="{ chosen: selectedExports.includes(type) }" @click="toggleExport(type)"><span>{{ ['▤','☷','♙','$'][index] }}</span><b>{{ tr(type) }}</b><small>{{ tr(['Order records','Current dishes, categories and pricing','Team account records','Completed order sales'][index]) }}</small><i>{{ selectedExports.includes(type) ? `✓ ${tr('Selected')}` : tr('Select') }}</i></button></div><div class="export-settings"><label>{{ tr('Date range') }}<select v-model="exportRange"><option value="Today">{{ tr('Today') }}</option><option value="Last 7 Days">{{ tr('Last 7 Days') }}</option><option value="This Month">{{ tr('This Month') }}</option><option value="All time">{{ tr('All time') }}</option></select></label><label>{{ tr('File format') }}<select v-model="exportFormat"><option>CSV</option><option>JSON</option></select></label><button class="primary-button btn btn-primary" @click="exportSelected">⇩ {{ tr('Export Now') }}</button></div></section>
        </template>

        <template v-else-if="page === 'settings'">
          <form class="settings-stack" @submit.prevent="saveSettings"><section class="workspace-card settings-card"><div class="card-heading"><div><h2>{{ tr('Restaurant Profile') }}</h2><p>{{ tr('Business details shown on receipts and reports') }}</p></div></div><div class="settings-grid"><label>{{ tr('Restaurant name') }}<input v-model="settings.name" /></label><label>{{ tr('Address') }}<input v-model="settings.address" /></label><label>{{ tr('Phone number') }}<input v-model="settings.phone" /></label><label>{{ tr('Currency') }}<select v-model="settings.currency"><option>USD</option><option>EUR</option><option>GBP</option><option>CAD</option></select></label></div></section><section class="workspace-card settings-card"><div class="card-heading"><div><h2>{{ tr('Tax & Service Charge') }}</h2><p>{{ tr('Applied to eligible guest orders') }}</p></div></div><div class="settings-grid"><label>{{ tr('VAT / sales tax (%)') }}<input v-model.number="settings.vat" type="number" min="0" max="100" step="0.1" /></label><label>{{ tr('Service fee (%)') }}<input v-model.number="settings.service" type="number" min="0" max="100" step="0.1" /></label></div></section><section class="workspace-card settings-card"><div class="card-heading"><div><h2>{{ tr('Receipt & Printer Preferences') }}</h2><p>{{ tr('Customize printed guest receipts') }}</p></div></div><div class="settings-grid"><label class="wide-field">{{ tr('Receipt footer') }}<input v-model="settings.receiptFooter" /></label><label>{{ tr('Printer') }}<select v-model="settings.printer"><option>Front Counter Printer</option><option>Kitchen Printer</option><option>Receipt Printer 2</option></select></label><label class="switch-field">{{ tr('Automatically print receipts') }}<input v-model="settings.autoPrint" type="checkbox" /></label></div></section><div class="settings-save"><button class="primary-button btn btn-primary">{{ tr('Save Changes') }}</button></div></form>
        </template>

        <template v-else-if="page === 'contacts'">
          <section class="workspace-kpis contacts-kpis"><article><small>{{ tr('MESSAGES') }}</small><strong>{{ contacts.length }}</strong><span>{{ tr('Guest conversations') }}</span></article><article><small>{{ tr('NEW MESSAGES') }}</small><strong>{{ newContactCount }}</strong><span>{{ tr('Waiting for a reply') }}</span></article><article><small>{{ tr('IN PROGRESS') }}</small><strong>{{ contactCount('In progress') }}</strong><span>{{ tr('Being followed up') }}</span></article><article><small>{{ tr('RESOLVED') }}</small><strong>{{ contactCount('Resolved') }}</strong><span>{{ tr('Closed conversations') }}</span></article></section>
          <section class="workspace-card contact-inbox">
            <header class="contact-inbox-header">
              <div><span class="contact-inbox-icon">✉</span><span><h2>{{ tr('Guest inbox') }}</h2><small>{{ tr('Messages sent through your restaurant contact form.') }}</small></span></div>
              <button class="secondary-button btn btn-outline-secondary" :disabled="contactsLoading" @click="loadContacts">{{ contactsLoading ? tr('Refreshing…') : tr('Refresh inbox') }}</button>
            </header>
            <div class="contact-filter-bar">
              <div class="tabs">
                <button v-for="filter in contactFilters" :key="filter" :class="{ selected: contactFilter === filter }" @click="contactFilter = filter">
                  {{ tr(filter) }} <span>{{ contactCount(filter) }}</span>
                </button>
              </div>
            </div>
            <p v-if="contactsError" class="orders-error" role="alert">{{ contactsError }}</p>
            <div class="contact-inbox-body">
              <div class="contact-list">
                <p v-if="contactsLoading && !contacts.length" class="contact-list-empty">{{ tr('Loading messages…') }}</p>
                <p v-else-if="!filteredContacts.length" class="contact-list-empty">{{ contacts.length ? tr('No messages match this filter.') : tr('No guest messages yet.') }}</p>
                <button v-for="contact in filteredContacts" :key="contact.id" class="contact-list-item" :class="{ selected: selectedContact?.id === contact.id }" @click="openContact(contact)">
                  <span class="contact-avatar">{{ contactInitials(contact.name) }}</span>
                  <span class="contact-preview">
                    <span class="contact-preview-top"><b>{{ contact.name }}</b><small>{{ contactDate(contact.createdAt) }}</small></span>
                    <strong>{{ contact.subject }}</strong>
                    <span class="contact-snippet">{{ contact.message }}</span>
                    <span class="contact-status" :class="`contact-${contact.status.toLowerCase().replaceAll(' ', '-')}`"><i />{{ tr(contact.status) }}</span>
                  </span>
                </button>
              </div>
              <article v-if="selectedContact" class="contact-detail">
                <header><div><small>{{ tr('GUEST MESSAGE') }}</small><h2>{{ selectedContact.subject }}</h2><span>{{ contactDate(selectedContact.createdAt) }}</span></div></header>
                <div class="contact-sender"><span class="contact-avatar">{{ contactInitials(selectedContact.name) }}</span><span><b>{{ selectedContact.name }}</b><a :href="`mailto:${selectedContact.email}`">{{ selectedContact.email }}</a></span></div>
                <p class="contact-message-body">{{ selectedContact.message }}</p>
                <footer class="contact-detail-footer"><label>{{ tr('Message status') }}<select :value="selectedContact.status" @change="updateContactStatus($event.target.value)"><option v-for="status in contactFilters.slice(1)" :key="status" :value="status">{{ tr(status) }}</option></select></label><a class="primary-button btn btn-primary contact-reply-button" :href="contactReplyHref(selectedContact)">{{ tr('Reply by email') }}</a></footer>
              </article>
              <div v-else class="contact-detail contact-detail-empty"><span>✉</span><h3>{{ tr('Guest messages') }}</h3><p>{{ tr('Select a message to review it and reply.') }}</p></div>
            </div>
          </section>
        </template>

        <template v-else-if="page === 'backup'">
          <section class="workspace-card backup-hero"><div><span class="backup-icon">⤓</span><h2>{{ tr('Protect your restaurant data') }}</h2><p>{{ tr('Create a downloadable snapshot of staff, menu, categories, tables, addresses, orders, and settings.') }}</p></div><button class="primary-button btn btn-primary" :disabled="backupLoading" @click="createBackup">{{ backupLoading ? tr('Creating backup…') : `＋ ${tr('Create backup')}` }}</button></section><section class="workspace-card backup-settings"><div><h2>{{ tr('Automatic backups') }}</h2><p>{{ tr('Automatic schedules must be configured by your server or hosting provider.') }}</p></div></section><section class="workspace-card"><div class="card-heading"><div><h2>{{ tr('Backup History') }}</h2><p>{{ backups.length }} {{ tr('download(s) this session') }}</p></div></div><div v-if="!backups.length" class="orders-empty"><h3>{{ tr('No backups created yet') }}</h3><p>{{ tr('Create a backup to download a snapshot of the current server data.') }}</p></div><div v-else class="table-scroll"><table><thead><tr><th>{{ tr('BACKUP') }}</th><th>{{ tr('CREATED') }}</th><th>{{ tr('SIZE') }}</th><th>{{ tr('ACTIONS') }}</th></tr></thead><tbody><tr v-for="backup in backups" :key="backup.id"><td><b>{{ tr(backup.name) }}</b></td><td>{{ new Date(backup.date).toLocaleString() }}</td><td>{{ backup.size }}</td><td><button class="text-action" @click="downloadBackup(backup)">{{ tr('Download JSON') }}</button></td></tr></tbody></table></div></section>
        </template>
      </main>
    </section>

    <div v-if="categoryDialog" class="workspace-overlay" @click.self="categoryDialog = false"><form class="workspace-modal" @submit.prevent="createCategory"><header><div><small>MENU SETUP</small><h2>{{ editingCategoryId ? tr('Edit menu category') : tr('Add menu category') }}</h2></div><button type="button" @click="categoryDialog = false">×</button></header><label>{{ tr('Category name') }}<input class="form-control" v-model.trim="categoryName" required maxlength="60" placeholder="e.g. Pizza" /></label><div class="menu-image-field"><div class="menu-image-preview"><img v-if="categoryIconPreview" :src="categoryIconPreview" alt="Category icon preview" /><span v-else>✳</span></div><label class="menu-image-picker">{{ categoryIconPreview ? tr('Change icon') : tr('Add icon (optional)') }}<input type="file" accept="image/*" @change="selectCategoryIcon" /></label><small>PNG, JPEG, or WebP</small></div><label class="switch-field">{{ tr('Active on public menu') }}<input class="form-check-input" v-model="categoryActive" type="checkbox" /></label><footer><button type="button" class="secondary-button btn btn-outline-secondary" @click="categoryDialog = false">{{ tr('Cancel') }}</button><button class="primary-button btn btn-primary" :disabled="categorySaving">{{ categorySaving ? tr('Saving…') : editingCategoryId ? tr('Save changes') : tr('Create category') }}</button></footer></form></div>
    <div v-if="modal" class="workspace-overlay" @click.self="modal = false"><form class="workspace-modal" :class="{ 'menu-item-modal': modalKind === 'menu' }" @submit.prevent="saveDraft"><header><div><small>{{ editingId ? 'EDIT DETAILS' : 'NEW RECORD' }}</small><h2>{{ modalKind === 'users' ? (editingId ? 'Edit staff member' : 'Add staff member') : modalKind === 'menu' ? (editingId ? 'Edit menu item' : 'Add menu item') : 'Add restaurant table' }}</h2></div><button type="button" @click="modal = false">×</button></header><template v-if="modalKind === 'users'"><label>Username<input class="form-control" v-model.trim="draft.username" required minlength="2" maxlength="50" /></label><label>Full name<input class="form-control" v-model.trim="draft.name" required /></label><label>Email address<input class="form-control" v-model.trim="draft.email" type="email" required /></label><label>Role<select class="form-select" v-model="draft.role"><option v-for="role in userRoles.slice(1)" :key="role" :value="role">{{ userRoleLabel(role) }}</option></select></label><label>{{ editingId ? 'Set new password (optional)' : 'Temporary password' }}<input class="form-control" v-model="draft.password" type="password" minlength="8" :required="!editingId" /></label></template><template v-else-if="modalKind === 'menu'"><label>Dish name<input class="form-control" v-model="draft.name" required placeholder="e.g. Roasted tomato pasta" /></label><label>Description<textarea class="form-control" v-model="draft.description" rows="3" placeholder="Describe the ingredients and what makes this dish special" /></label><div class="menu-image-field"><div class="menu-image-preview"><img v-if="draft.image" :src="draft.image" alt="Menu item preview" /><span v-else>✳</span></div><label class="menu-image-picker">{{ draft.image ? 'Change image' : 'Add dish image' }}<input type="file" accept="image/*" @change="selectMenuImage" /></label><small>JPEG, PNG, or WebP · up to 2 MB</small></div><div class="settings-grid"><label>Category<select class="form-select" v-model="draft.categoryId" required><option value="" disabled>Select a category</option><option v-for="category in categories" :key="category.id ?? category._id" :value="category.id ?? category._id">{{ category.name }}</option></select></label><label>Price<input class="form-control" v-model.number="draft.price" type="number" min="0" step="0.01" required /></label><label>Prep time (minutes)<input class="form-control" v-model.number="draft.prep" type="number" min="0" /></label></div><label class="switch-field">Available to order<input class="form-check-input" v-model="draft.available" type="checkbox" /></label></template><template v-else><label>Dining area<select class="form-select" v-model="draft.area" required><option v-for="area in tableAddresses" :key="area.id" :value="area.name">{{ area.name }}</option></select></label><label>Table number<input class="form-control" v-model.number="draft.tableNumber" type="number" min="1" required /></label><label>Seats<input class="form-control" v-model.number="draft.seats" type="number" min="1" max="100" required /></label></template><footer><button type="button" class="secondary-button btn btn-outline-secondary" @click="modal = false">Cancel</button><button class="primary-button btn btn-primary" :disabled="menuSaving">{{ modalKind === 'menu' ? (menuSaving ? 'Saving…' : editingId ? 'Save changes' : 'Add to menu') : modalKind === 'tables' ? (menuSaving ? 'Saving…' : 'Add table') : editingId ? 'Save changes' : 'Add record' }}</button></footer></form></div>
    <div v-if="selectedOrder" class="workspace-overlay drawer-overlay" @click.self="selectedOrder = null"><aside class="order-details-drawer"><header><div><small>ORDER DETAILS</small><h2>{{ selectedOrder.id }}</h2><span class="drawer-order-time">Placed today at {{ selectedOrder.time }}</span></div><button aria-label="Close order details" @click="selectedOrder = null">×</button></header><div class="drawer-order-state"><span>Current status</span><b :class="'status-' + selectedOrder.status.toLowerCase().replaceAll(' ', '-')">{{ selectedOrder.status }}</b></div><section><h3>Guest & table</h3><div class="drawer-guest"><span class="drawer-guest-avatar">{{ selectedOrder.customer.split(' ').map(name => name[0]).slice(0, 2).join('') }}</span><div><b>{{ selectedOrder.customer }}</b><small>Guest order</small></div></div><p class="drawer-table-info"><span>Service location</span><b>{{ selectedOrder.table }}</b></p></section><section><div class="drawer-section-heading"><h3>Order items</h3><span>{{ selectedOrder.items.reduce((sum, item) => sum + item.qty, 0) }} items</span></div><div class="drawer-line-item" v-for="item in selectedOrder.items" :key="item.name"><span class="drawer-line-qty">{{ item.qty }}×</span><span>{{ item.name }}</span><b>{{ money(item.qty * item.price) }}</b></div></section><div class="drawer-total"><span>Order total</span><b>{{ money(selectedOrder.total) }}</b></div><label class="drawer-status-label">Update order status<select v-model="selectedOrder.status"><option v-for="status in orderStatuses" :key="status">{{ status }}</option></select></label><div class="drawer-actions"><button class="secondary-button btn btn-outline-secondary" @click="printReceipt(selectedOrder)">▣ Print receipt</button><button class="primary-button btn btn-primary" @click="saveOrderStatus">Save status</button></div></aside></div>
    <div v-if="toast" class="workspace-toast" role="status">✓ {{ toast }}</div>
    <AdminProfileModal :open="profileModalOpen" @close="profileModalOpen = false" @saved="notify(t('admin.editProfile'))" />
  </div>
</template>

<style>
.workspace-shell,.workspace-shell *{box-sizing:border-box}.workspace-shell{--blue:#c2410c;--ink:#1f1612;height:100vh;display:flex;overflow:hidden;background:#faf8f5;color:#231915;font:14px/1.5 'Inter',system-ui,-apple-system,sans-serif}.workspace-sidebar{width:204px;flex:0 0 204px;height:100vh;display:flex;flex-direction:column;background:#fffcfa;border-right:1px solid #e8dfd6;z-index:2}.workspace-brand{height:58px;padding:0 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #f0e8e0;color:#1f1612;text-decoration:none}.workspace-brand-badge{width:32px;height:32px;display:grid;place-items:center;border-radius:9px;background:#c2410c;color:#fff;box-shadow:0 3px 8px rgba(194,65,12,0.22)}.workspace-brand-text{display:grid;line-height:1.1}.workspace-brand-text b{font-size:14.5px;font-weight:700;letter-spacing:-0.02em;color:#1f1612}.workspace-brand-text em{font-style:normal;color:#c2410c}.workspace-brand-text small{margin-top:2px;font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8a7669}.workspace-sidebar nav{padding:10px;display:grid;gap:3px;overflow-y:auto}.workspace-sidebar nav a{min-height:35px;height:35px;padding:0 10px;display:flex;align-items:center;gap:9px;border:1px solid transparent;border-radius:9px;background:transparent;color:#5a483d;text-decoration:none;font-size:12.5px;font-weight:500;transition:background .15s,color .15s}.workspace-sidebar nav a:hover{background:#fff5ee;color:#9a3412}.workspace-sidebar nav a.active{border-color:#c2410c;background:#c2410c;box-shadow:0 3px 10px rgba(194,65,12,0.22);color:#fff;font-weight:600}.workspace-sidebar nav .nav-icon{flex:none;width:15px;height:15px}.workspace-logout{margin:auto 10px 12px;min-height:36px;padding:8px 10px;display:flex;align-items:center;gap:9px;border:1px solid #f0ded4;border-radius:9px;background:#fffcfa;color:#c2410c;text-align:left;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;transition:background .15s}.workspace-logout:hover{background:#fff3eb}.workspace-main{flex:1;min-width:0;height:100vh;display:flex;flex-direction:column;overflow:hidden}.workspace-header{height:58px;flex:0 0 58px;padding:0 24px;display:flex;align-items:center;gap:12px;background:#fffcfa;border-bottom:1px solid #e8dfd6}.workspace-search{width:min(340px,34vw);height:36px;padding:0 12px;display:flex;align-items:center;gap:9px;border:1px solid #e6ddd4;border-radius:10px;background:#faf7f4;color:#8a7669}.workspace-search .search-icon{flex:none;color:#9a8679}.workspace-search input{width:100%;border:0;outline:0;background:transparent;color:#231915;font:inherit;font-size:13px}.workspace-search kbd{padding:2px 6px;border:1px solid #e2d7cc;border-radius:6px;background:#fff;color:#8a7669;font:inherit;font-size:11px;white-space:nowrap}.workspace-role,.date-label{padding:5px 11px;border-radius:99px;background:#ffedd5;color:#9a3412;font-size:11px;font-weight:700;white-space:nowrap}.workspace-header-right{margin-left:auto;display:flex;align-items:center;gap:12px;flex-shrink:0}.workspace-user{display:flex;align-items:center;gap:9px;white-space:nowrap}.workspace-user-btn{border:1px solid transparent;border-radius:10px;background:transparent;padding:4px 8px;text-align:left;cursor:pointer;transition:background .15s,border-color .15s}.workspace-user-btn:hover{background:#fff5ee;border-color:#fed7aa}.user-edit-cog{color:#9a8679;margin-left:2px}.workspace-user .avatar{width:32px;height:32px;overflow:hidden;display:grid;place-items:center;border-radius:50%;background:#ffedd5;color:#9a3412;font-size:11px;font-weight:700}.avatar-img{width:100%;height:100%;object-fit:cover;display:block}.workspace-user>span:nth-child(2){display:grid;gap:1px;line-height:1.15}.workspace-user b{font-size:12.5px;color:#1f1612}.workspace-user small{font-size:10.5px;color:#8a7669}.workspace-content{width:100%;max-width:1700px;margin:0 auto;padding:24px 28px 44px;overflow-y:auto;overscroll-behavior:contain;scroll-behavior:smooth}.workspace-eyebrow{margin:0 0 9px;color:#708097;font-size:12px;font-weight:700;letter-spacing:.1em}.workspace-eyebrow i{width:8px;height:8px;margin-right:8px;display:inline-block;border-radius:50%;background:#20b879}.workspace-title{margin-bottom:25px;display:flex;align-items:center;justify-content:space-between;gap:20px}.workspace-title h1{margin:0;color:var(--ink);font-size:34px;letter-spacing:-.04em}.workspace-title p{margin:7px 0 0;color:#79869a;font-size:15px}.workspace-card,.workspace-kpis article,.menu-item-card,.floor-table{border:1px solid #e8dfd6;border-radius:16px;background:#fff;box-shadow:0 2px 12px rgba(35,25,21,0.04)}.workspace-card{margin-bottom:23px;padding:24px}.card-heading{margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:16px}.card-heading h2,.workspace-card>h2{margin:0;color:#231915;font-size:19px}.card-heading p,.workspace-card>p{margin:5px 0 0;color:#8792a1}.card-tools{display:flex;align-items:center;gap:10px}.card-tools select,.report-toolbar select,.export-settings select{height:42px;padding:0 13px;border:1px solid #d8e1ec;border-radius:10px;background:#fff;color:#344155;font:inherit}.primary-button,.secondary-button{min-height:43px;padding:0 17px;border:1px solid transparent;border-radius:10px;background:var(--blue);box-shadow:0 7px 16px #c2410c4a;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.primary-button:hover{background:#9a3412}.secondary-button{border-color:#e2d7cc;background:#fff;box-shadow:0 1px 3px rgba(35,25,21,0.04);color:#43536a}.workspace-kpis{margin-bottom:23px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.workspace-kpis article{min-height:145px;padding:22px}.workspace-kpis small{display:block;color:#7e8b9d;font-size:12px;font-weight:700;letter-spacing:.08em}.workspace-kpis strong{display:block;margin:10px 0 4px;color:#231915;font-size:30px}.workspace-kpis span{color:#8290a1}.table-scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}th{padding:13px 14px;border-bottom:1px solid #e9edf2;color:#7e8a9a;font-size:11px;letter-spacing:.07em}td{padding:15px 14px;border-bottom:1px solid #eff2f6;color:#475468}td b{color:#2a374a}td small{display:block;margin-top:3px;color:#8a96a6}tbody tr:last-child td{border-bottom:0}.status-toggle,.table-status{padding:6px 11px;border:0;border-radius:99px;font-size:12px;font-weight:700}.status-toggle{cursor:pointer}.status-toggle.good,.table-status.available{background:#e2f7eb;color:#168350}.status-toggle.muted{background:#edf0f4;color:#6f7b8b}.text-action,.order-link{margin-right:9px;padding:4px 6px;border:0;background:transparent;color:#9a3412;font:inherit;font-size:13px;font-weight:600;cursor:pointer}.text-action.danger{color:#d84444}.filter-card{display:flex;align-items:center;justify-content:space-between;gap:18px}.tabs{display:flex;gap:7px;flex-wrap:wrap}.tabs button{min-height:38px;padding:0 15px;border:1px solid transparent;border-radius:99px;background:#f6efe8;color:#637186;font:inherit;font-size:13px;font-weight:600;cursor:pointer}.tabs button.selected{border-color:#c2410c;background:#c2410c;box-shadow:0 6px 15px #c2410c48;color:#fff}.menu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.menu-item-card{overflow:hidden}.menu-art{height:150px;display:grid;place-items:center;background:linear-gradient(135deg,#fff4e8,#f4e4d3);font-size:64px}.menu-item-body{padding:18px}.menu-meta,.menu-bottom,.menu-actions{display:flex;align-items:center;justify-content:space-between;gap:10px}.menu-meta{color:#8290a1;font-size:12px}.menu-item-body h2{min-height:48px;margin:10px 0;color:#231915;font-size:18px}.menu-bottom strong{font-size:20px}.menu-actions{margin-top:15px;padding-top:12px;border-top:1px solid #edf0f4}.table-card-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.floor-table{padding:20px}.floor-table-top{display:flex;align-items:center;justify-content:space-between}.floor-table-top>b{font-size:22px}.table-status.occupied{background:#fff3eb;color:#9a3412}.table-status.reserved{background:#fff2d8;color:#a76a06}.floor-table p{color:#8190a1}.floor-table>strong{font-size:16px}.table-guest{min-height:37px;margin:12px 0;padding:9px;border-radius:8px;background:#f5f7fa;color:#68768a;font-size:12px}.floor-table label{display:grid;gap:5px;color:#7d8999;font-size:12px}.floor-table select,.inline-status{height:35px;padding:0 8px;border:1px solid #e2d7cc;border-radius:8px;background:white;color:#43536a;font:inherit}.floor-table>.text-action{margin-top:12px}.order-tabs{margin-bottom:20px}.count-pill{padding:3px 8px;border-radius:99px;background:#fff3eb;color:#9a3412;font-size:12px}.clickable-row{cursor:pointer}.clickable-row:hover{background:#fff7f2}.order-link{font-weight:700}.report-toolbar{display:flex;align-items:center;justify-content:space-between}.report-toolbar h2{margin:0}.report-toolbar p{margin:5px 0 0;color:#8290a1}.analytics-cards{display:grid;grid-template-columns:1.2fr 1fr;gap:22px}.analytics-cards .workspace-card{min-height:350px}.bar-chart{height:240px;padding:25px 10px 0;display:flex;align-items:flex-end;justify-content:space-around;border-bottom:1px solid #edf0f4}.bar-chart>div{height:100%;width:6%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:9px}.bar-chart span{width:100%;min-height:8px;border-radius:7px 7px 0 0;background:linear-gradient(180deg,#ea580c,#c2410c);box-shadow:0 5px 12px #c2410c33}.bar-chart small{color:#8491a1;font-size:11px}.category-metrics{display:grid;gap:21px;margin-top:35px}.category-metrics>div{display:grid;grid-template-columns:1fr auto;gap:9px}.category-metrics span{color:#57657a}.category-metrics span i{width:9px;height:9px;margin-right:8px;display:inline-block;border-radius:50%}.category-metrics b{color:#231915}.category-metrics>div>div{grid-column:1/-1;height:9px;border-radius:99px;background:#eff2f6;overflow:hidden}.category-metrics>div>div i{height:100%;display:block;border-radius:inherit}.export-options>.card-heading{margin-bottom:23px}.export-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.export-choice{min-height:135px;padding:18px;display:grid;grid-template-columns:42px 1fr auto;align-items:center;gap:5px 13px;border:1px solid #e0e7f0;border-radius:14px;background:#fff;box-shadow:0 1px 4px rgba(35,25,21,0.04);text-align:left;cursor:pointer}.export-choice.chosen{border-color:#c2410c;box-shadow:0 4px 14px rgba(194,65,12,0.18)}.export-choice>span{grid-row:span 3;width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#fff3eb;color:#c2410c;font-size:23px}.export-choice b{font-size:15px}.export-choice small{color:#8793a3}.export-choice>i{grid-column:2/-1;color:#c2410c;font-size:12px;font-style:normal}.export-settings{margin-top:24px;padding-top:20px;display:flex;align-items:flex-end;gap:15px;border-top:1px solid #edf0f4}.export-settings label,.settings-grid label,.workspace-modal>label{display:grid;flex:1;gap:7px;color:#516075;font-size:13px;font-weight:600}.export-settings select{display:block;width:100%;margin-top:4px}.settings-stack{display:grid;gap:3px}.settings-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.settings-grid input,.settings-grid select,.workspace-modal input,.workspace-modal select{height:45px;padding:0 12px;border:1px solid #d9e2ec;border-radius:10px;background:#fff;color:#344155;font:inherit;font-size:14px}.wide-field{grid-column:span 2}.switch-field{display:flex;align-items:center;justify-content:space-between;gap:20px;color:#516075;font-size:13px}.switch-field input{width:19px;height:19px;accent-color:#c2410c}.settings-save{display:flex;justify-content:flex-end;margin:0 0 25px}.backup-hero{display:flex;align-items:center;justify-content:space-between;gap:25px;padding:30px}.backup-hero>div{max-width:620px}.backup-icon{width:50px;height:50px;display:grid;place-items:center;border-radius:14px;background:#fff3eb;color:#c2410c;font-size:26px}.backup-hero h2{margin:15px 0 6px;font-size:22px}.backup-hero p{color:#7e8b9b}.backup-settings{display:flex;justify-content:space-between;align-items:center}.backup-settings h2{margin:0;font-size:17px}.backup-settings p{margin:5px 0 0;color:#8793a3}.workspace-overlay{position:fixed;z-index:40;inset:0;padding:20px;display:grid;place-items:center;background:#13243c75;backdrop-filter:blur(3px)}.workspace-modal,.confirm-modal{width:min(530px,100%);max-height:90vh;overflow-y:auto;padding:25px;border:1px solid #e5eaf1;border-radius:18px;background:#fff;box-shadow:0 20px 50px rgba(35,25,21,0.2)}.workspace-modal header,.order-details-drawer header{margin-bottom:22px;display:flex;justify-content:space-between;align-items:flex-start}.workspace-modal header small,.order-details-drawer header small{color:#71839a;font-size:11px;font-weight:700;letter-spacing:.1em}.workspace-modal h2,.order-details-drawer h2,.confirm-modal h2{margin:5px 0 0;color:#231915}.workspace-modal header button,.order-details-drawer header button{width:37px;height:37px;border:1px solid #e0e6ee;border-radius:10px;background:white;color:#66758a;font-size:24px;cursor:pointer}.workspace-modal>label{margin-bottom:15px}.workspace-modal footer,.confirm-modal footer{margin-top:23px;display:flex;justify-content:flex-end;gap:10px}.order-details-drawer{justify-self:end;width:min(520px,100%);height:calc(100vh + 40px);margin:-20px -20px -20px 0;padding:30px;overflow:auto;background:#fff;box-shadow:-12px 0 36px rgba(35,25,21,0.14)}.drawer-overlay{display:flex;justify-content:flex-end}.order-details-drawer section{padding:21px 0;border-bottom:1px solid #edf0f4}.order-details-drawer h3{margin:0 0 12px}.order-details-drawer p{color:#647287}.order-details-drawer section p b{float:right}.drawer-total{padding:22px 0;display:flex;justify-content:space-between;font-size:17px}.order-details-drawer>label{display:grid;gap:8px;font-weight:700}.order-details-drawer select{height:44px;padding:0 10px;border:1px solid #d9e1eb;border-radius:9px}.drawer-actions{margin-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:10px}.confirm-modal p{color:#738197}.workspace-toast{position:fixed;z-index:60;right:28px;bottom:28px;padding:14px 20px;border:1px solid #bfe8d0;border-radius:12px;background:#f0fff6;box-shadow:0 8px 24px rgba(35,25,21,0.12);color:#167549;font-weight:700}
@media(max-width:1100px){.workspace-sidebar{width:220px;flex-basis:220px}.workspace-sidebar nav{padding-inline:12px}.workspace-content{padding:25px 22px}.table-card-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.menu-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace-kpis{gap:12px}.workspace-kpis article{padding:17px}.workspace-header{padding-inline:22px}}
.category-card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.category-admin-card { padding: 18px; display: flex; flex-direction: column; gap: 14px; transition: border-color .18s ease, box-shadow .18s ease, transform .18s ease; }
.category-admin-card:hover { border-color: #fdba74; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(35, 25, 21, 0.06); }
.category-card-head { display: flex; align-items: center; gap: 12px; }
.category-icon-box { width: 48px; height: 48px; flex: 0 0 48px; display: grid; place-items: center; overflow: hidden; border-radius: 12px; border: 1px solid #fed7aa; background: #fff3eb; color: #c2410c; }
.category-icon-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.category-card-meta { min-width: 0; flex: 1; display: grid; gap: 2px; }
.category-card-meta b { font-size: 15.5px; color: #1f1612; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.category-dish-count { font-size: 12px; color: #7c695d; }
.table-status.available { background: #e6f7ed; color: #16794c; border: 1px solid #bfe8cf; }
.table-status.muted { background: #f3ede7; color: #6e5d52; border: 1px solid #e2d7cc; }
.category-status-btn { padding: 5px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; cursor: pointer; transition: filter .15s; flex: 0 0 auto; }
.category-status-btn:hover { filter: brightness(0.95); }
.category-card-actions { display: flex; align-items: center; gap: 8px; padding-top: 12px; border-top: 1px solid #efe7de; }
.cat-action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px; border: 1px solid #e6ddd4; border-radius: 8px; background: #fffcfa; color: #4a372c; font-size: 12px; font-weight: 600; cursor: pointer; transition: background .15s, border-color .15s, color .15s; }
.cat-action-btn:hover { background: #fff3eb; border-color: #fdba74; color: #9a3412; }
.cat-action-btn.danger { color: #b91c1c; }
.cat-action-btn.danger:hover { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
@media (max-width: 1100px) { .category-card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) { .category-card-grid { grid-template-columns: 1fr; } }
@media(max-width:760px){.workspace-shell{height:100dvh;flex-direction:column}.workspace-sidebar{width:100%;height:auto;flex:0 0 auto;border-right:0;border-bottom:1px solid #e8dfd6}.workspace-brand{height:52px;padding:0 14px}.workspace-sidebar nav{padding:0 10px 10px;display:flex;overflow-x:auto;gap:6px;scrollbar-width:none}.workspace-sidebar nav::-webkit-scrollbar{display:none}.workspace-sidebar nav a{min-width:max-content;min-height:34px;height:34px;padding:0 11px;font-size:12px}.workspace-logout{display:none}.workspace-main{height:auto;flex:1 1 auto}.workspace-header{height:auto;min-height:54px;flex-basis:auto;padding:8px 14px;gap:8px;flex-wrap:wrap}.workspace-search{width:100%;height:38px;order:3}.workspace-role{display:none}.workspace-header-right{margin-left:auto;gap:8px}.workspace-user>span:nth-child(2){display:none}.workspace-content{padding:16px 14px 32px}.workspace-title{align-items:flex-start;flex-direction:column}.workspace-title h1{font-size:24px}.workspace-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace-kpis article{min-height:110px;padding:14px}.workspace-kpis strong{font-size:22px}.table-card-grid,.analytics-cards,.menu-grid{grid-template-columns:1fr}.filter-card,.backup-hero{align-items:stretch;flex-direction:column}.export-grid{grid-template-columns:1fr}.export-settings{align-items:stretch;flex-direction:column}.export-settings label{width:100%}.card-tools{flex-wrap:wrap}.settings-grid{grid-template-columns:1fr}.wide-field{grid-column:auto}.workspace-card{padding:15px}.workspace-modal{padding:18px}.order-details-drawer{padding:20px}.date-label{display:none}}
</style>

<style>
.workspace-kpis article { min-height: 128px; padding: 22px; }
.workspace-kpis small { font-size: 11px; }
.workspace-kpis strong { font-size: 27px; }
.workspace-kpis span { font-size: 12px; }
.workspace-shell .workspace-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.workspace-sidebar { width: 220px; flex-basis: 220px; }
.workspace-brand { height: 62px; padding-inline: 16px; }
.workspace-header { height: 62px; flex-basis: 62px; padding-inline: 26px; }
.workspace-content { padding: 26px 30px 40px; }
.workspace-kpis { gap: 16px; }
.workspace-kpis small { font-size: 10px; }
.menu-toolbar { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 22px; }
.menu-toolbar-copy { display: flex; align-items: center; gap: 14px; }
.menu-toolbar-copy h2 { margin: 0; color: #231915; font-size: 19px; }
.menu-toolbar-copy p { margin: 4px 0 0; color: #8792a1; }
.menu-toolbar-icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 13px; background: #fff3eb; color: #c2410c; font-size: 24px; }
.menu-toolbar-bottom { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 18px; padding-top: 18px; border-top: 1px solid #edf0f4; }
.menu-search { width: min(290px, 100%); height: 42px; padding: 0 12px; display: flex; align-items: center; gap: 8px; border: 1px solid #dfe6ee; border-radius: 10px; color: #8491a1; font-size: 20px; }
.menu-search input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #231915; font: inherit; font-size: 13px; }
.menu-toolbar .tabs button { display: flex; align-items: center; gap: 8px; }
.menu-toolbar .tabs button span { min-width: 20px; padding: 1px 6px; border-radius: 99px; background: #fff; color: #65758a; font-size: 11px; }
.menu-toolbar .tabs button.selected span { color: #c2410c; }
.menu-results-heading { margin: 5px 0 16px; display: flex; align-items: center; justify-content: space-between; }
.menu-results-heading h2 { margin: 0; color: #231915; font-size: 19px; }
.menu-results-heading p { margin: 3px 0 0; color: #8792a1; font-size: 13px; }
.menu-live-label { display: flex; align-items: center; gap: 8px; color: #68778c; font-size: 12px; }
.menu-live-label i { width: 8px; height: 8px; border-radius: 50%; background: #20b879; box-shadow: 0 0 0 4px #20b87920; }
.menu-grid { align-items: start; }
.workspace-title h1 { font-weight: 600; }
.menu-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
@media (max-width: 1240px) { .menu-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) { .menu-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .menu-grid { grid-template-columns: 1fr; } }
.menu-item-card { transition: transform .18s ease, box-shadow .18s ease; }
.menu-item-card:hover { transform: translateY(-3px); box-shadow: 0 21px 42px -7px #0f172a45, 0 8px 18px -3px #0f172a2c; }
.menu-art { position: relative; width: 100%; height: clamp(220px, 25vw, 320px); overflow: hidden; background: radial-gradient(ellipse at 50% 110%, #eed8c2 0, #f6e9dc 42%, #fff8f1 100%); }
.menu-art > img { display: block; width: 100%; height: 100%; object-fit: contain !important; object-position: center; }
.menu-art > span:first-child { filter: drop-shadow(0 8px 7px #704d3224); transition: transform .2s ease; }
.menu-item-card:hover .menu-art > span:first-child { transform: scale(1.08) rotate(-3deg); }
.menu-availability { position: absolute; top: 13px; left: 13px; padding: 6px 10px; border-radius: 99px; background: #ffffffdf; font-size: 11px; font-weight: 700; }
.menu-availability.is-available { color: #168350; }
.menu-availability.is-unavailable { color: #788393; }
.menu-edit-icon { position: absolute; top: 11px; right: 11px; width: 34px; height: 34px; border: 1px solid #ffffffc7; border-radius: 10px; background: #ffffffdf; color: #47576c; font-size: 16px; cursor: pointer; }
.menu-item-body { padding: 17px 18px 14px; }
.menu-category-label { color: #567398; font-weight: 700; }
.menu-item-body h3 { min-height: 0; margin: 11px 0 6px; color: #231915; font-size: 17px; letter-spacing: -.02em; }
.menu-description { min-height: 40px; margin: 0; color: #8290a1; font-size: 12px; line-height: 1.6; }
.menu-tags { min-height: 29px; margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px; }
.menu-tags span { padding: 4px 8px; border-radius: 99px; background: #f1f5f9; color: #64758a; font-size: 10px; font-weight: 700; }
.menu-bottom { min-height: 43px; margin-top: 8px; padding-top: 10px; border-top: 1px solid #edf0f4; }
.menu-bottom strong { color: #1f3046; font-size: 20px; }
.menu-availability-toggle { padding: 6px 9px; display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 99px; font-size: 10px; font-weight: 700; cursor: pointer; }
.menu-availability-toggle i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.menu-availability-toggle.is-available { background: #e5f7ed; color: #168350; }
.menu-availability-toggle.is-unavailable { background: #edf0f4; color: #6f7b8b; }
.menu-actions { margin-top: 8px; padding-top: 9px; }
.menu-actions .text-action { margin-right: 0; }
.menu-empty { min-height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.menu-empty > span { width: 48px; height: 48px; display: grid; place-items: center; border-radius: 14px; background: #fff3eb; color: #c2410c; font-size: 28px; }
.menu-empty h2 { margin: 14px 0 4px; }
.menu-empty p { margin: 0 0 17px; color: #8792a1; }
.menu-item-modal textarea { width: 100%; min-height: 88px; padding: 11px 12px; resize: vertical; border: 1px solid #d9e2ec; border-radius: 10px; color: #344155; font: inherit; }
.menu-item-modal textarea:focus, .menu-item-modal input:focus, .menu-item-modal select:focus { outline: 3px solid #c2410c20; border-color: #c2410c; }
.menu-image-field { margin: 0 0 17px; display: grid; grid-template-columns: 76px 1fr; align-items: center; gap: 4px 13px; }
.menu-image-preview { width: 76px; height: 68px; grid-row: span 2; display: grid; place-items: center; overflow: hidden; border: 1px dashed #ccd7e3; border-radius: 10px; background: #f5f8fb; color: #8ca0b4; font-size: 25px; }
.menu-image-preview img { width: 100%; height: 100%; object-fit: contain; }
.menu-image-picker { width: max-content; padding: 8px 11px; border: 1px solid #dbe3ed; border-radius: 8px; background: #fff; color: #43536a; font-size: 12px; font-weight: 700; cursor: pointer; }
.menu-image-picker input { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
.menu-image-field > small { color: #8792a1; font-size: 10px; }
.orders-panel { padding: 0; overflow: hidden; }
.orders-panel-heading { padding: 22px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.orders-panel-heading > div { display: flex; align-items: center; gap: 13px; }
.orders-panel-heading h2 { margin: 0; color: #231915; font-size: 19px; }
.orders-panel-heading p { margin: 4px 0 0; color: #8792a1; }
.orders-heading-icon { width: 43px; height: 43px; display: grid; place-items: center; border-radius: 13px; background: #fff3eb; color: #c2410c; font-size: 23px; }
.export-orders-button { white-space: nowrap; }
.order-tabs-wrap { padding: 0 24px; overflow-x: auto; border-bottom: 1px solid #edf0f4; }
.order-tabs { min-width: max-content; gap: 5px; }
.order-tabs button { padding: 0 13px; display: inline-flex; align-items: center; gap: 8px; border-radius: 9px 9px 0 0; background: transparent; }
.order-tabs button.selected { border-color: transparent; border-bottom: 2px solid #c2410c; background: #fff7f2; box-shadow: none; color: #9a3412; }
.order-tabs button span { min-width: 20px; padding: 1px 6px; border-radius: 99px; background: #eef2f6; color: #6e7c8f; font-size: 11px; }
.order-tabs button.selected span { background: #fed7aa; color: #9a3412; }
.orders-table-heading { padding: 20px 24px 14px; display: flex; align-items: center; justify-content: space-between; gap: 15px; }
.orders-table-heading h3 { margin: 0; color: #29384d; font-size: 16px; }
.orders-table-heading p { margin: 4px 0 0; color: #8792a1; font-size: 12px; }
.orders-live { display: flex; align-items: center; gap: 8px; color: #748297; font-size: 12px; }
.orders-live i { width: 7px; height: 7px; border-radius: 50%; background: #20b879; }
.orders-table { white-space: nowrap; }
.orders-table th { padding-top: 12px; padding-bottom: 12px; background: #f8fafc; }
.orders-table td { padding: 14px; }
.orders-table td:first-child { padding-left: 24px; }
.orders-table th:first-child { padding-left: 24px; }
.orders-table td b { font-size: 13px; }
.orders-table td small { color: #8a96a6; }
.order-date-label { font-size: 11px; }
.order-item-count { color: #64758a; font-size: 12px; }
.order-status { min-width: 122px; font-weight: 700; }
.order-status.status-pending { background: #fff5df; color: #a86b08; }
.order-status.status-in-kitchen, .order-status.status-preparing { background: #fff3eb; color: #9a3412; }
.order-status.status-completed { background: #e4f7ec; color: #168350; }
.order-status.status-cancelled { background: #fff0f0; color: #bf4545; }
.order-open-button { width: 30px; height: 30px; border: 1px solid #e4eaf1; border-radius: 9px; background: #fff; color: #718197; font-size: 20px; cursor: pointer; }
.orders-empty { min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.orders-empty > span { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; background: #fff3eb; color: #c2410c; font-size: 26px; }
.orders-empty h3 { margin: 13px 0 3px; }
.orders-empty p { margin: 0 0 15px; color: #8792a1; }
.drawer-order-time { display: block; margin-top: 5px; color: #8792a1; font-size: 12px; }
.drawer-order-state { margin: 8px 0; padding: 14px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #e9edf2; border-radius: 12px; color: #758398; font-size: 12px; }
.drawer-order-state b { padding: 6px 10px; border-radius: 99px; background: #eef3f8; color: #5f7188; }
.drawer-order-state b.status-pending { background: #fff5df; color: #a86b08; }
.drawer-order-state b.status-in-kitchen, .drawer-order-state b.status-preparing { background: #fff3eb; color: #9a3412; }
.drawer-order-state b.status-completed { background: #e4f7ec; color: #168350; }
.drawer-order-state b.status-cancelled { background: #fff0f0; color: #bf4545; }
.drawer-guest { display: flex; align-items: center; gap: 11px; }
.drawer-guest-avatar { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; background: #ffedd5; color: #9a3412; font-size: 12px; font-weight: 700; }
.drawer-guest div { display: grid; gap: 3px; }
.drawer-guest small { color: #8792a1; }
.drawer-table-info { display: flex; justify-content: space-between; }
.drawer-table-info span { color: #8792a1; }
.drawer-section-heading { display: flex; justify-content: space-between; align-items: center; }
.drawer-section-heading span { color: #8792a1; font-size: 12px; }
.drawer-line-item { padding: 12px 0; display: grid; grid-template-columns: 36px 1fr auto; align-items: center; gap: 8px; border-bottom: 1px solid #f0f2f5; color: #56657a; }
.drawer-line-item:last-child { border-bottom: 0; }
.drawer-line-item b { color: #2b394e; }
.drawer-line-qty { width: 30px; padding: 5px 0; border-radius: 7px; background: #f0f5fa; color: #63758c; text-align: center; font-size: 12px; font-weight: 700; }
.drawer-status-label { margin-top: 5px; display: grid; gap: 8px; color: #45566d; font-size: 13px; font-weight: 700; }
.drawer-status-label select { height: 44px; padding: 0 11px; border: 1px solid #d9e1eb; border-radius: 9px; background: white; color: #344155; font: inherit; }
@media (max-width: 1100px) { .workspace-shell .workspace-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } .workspace-kpis article { padding: 17px; } }
@media (max-width: 1100px) { .workspace-content { padding: 25px 22px 40px; } }
@media (max-width: 760px) { .workspace-kpis { gap: 10px; } .workspace-kpis article { min-height: 112px; padding: 14px; } .workspace-kpis strong { font-size: 22px; } }
@media (max-width: 760px) { .workspace-sidebar { width: 100%; flex-basis: auto; } .workspace-brand { height: 52px; padding-inline: 14px; } .workspace-header { height: auto; min-height: 54px; flex-basis: auto; padding: 8px 14px; } .workspace-content { padding: 16px 14px 32px; } .workspace-title h1 { font-size: 26px; } }
.users-panel { padding: 0; overflow: hidden; }
.users-panel-heading { padding: 22px 24px; display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.users-title-group, .users-actions { display: flex; align-items: center; gap: 13px; }
.users-title-group h2 { margin: 0; color: #231915; font-size: 19px; }
.users-title-group p { margin: 4px 0 0; color: #8792a1; }
.users-heading-icon { width: 43px; height: 43px; display: grid; place-items: center; border-radius: 13px; background: #fff3eb; color: #c2410c; font-size: 23px; }
.users-actions .secondary-button { min-height: 43px; }
.user-filter-row { min-height: 55px; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; gap: 15px; border-top: 1px solid #edf0f4; border-bottom: 1px solid #edf0f4; }
.user-role-tabs { height: 55px; flex-wrap: nowrap; gap: 4px; overflow-x: auto; }
.user-role-tabs button { min-height: 55px; padding: 0 12px; display: inline-flex; flex: 0 0 auto; align-items: center; gap: 7px; border: 0; border-radius: 0; background: transparent; }
.user-role-tabs button.selected { border-bottom: 2px solid #c2410c; background: #fff7f2; box-shadow: none; color: #9a3412; }
.user-role-tabs button span { min-width: 19px; padding: 1px 5px; border-radius: 99px; background: #eef2f6; color: #6e7c8f; font-size: 10px; }
.user-role-tabs button.selected span { background: #fed7aa; color: #9a3412; }
.staff-count { color: #8090a2; font-size: 12px; white-space: nowrap; }
.users-table th { background: #f8fafc; }
.users-table td { height: 76px; }
.team-member-cell { display: flex; align-items: center; gap: 11px; }
.team-member-cell > span:last-child { display: grid; gap: 3px; }
.team-member-cell small { font-size: 12px; }
.team-avatar { width: 39px; height: 39px; display: grid; flex: 0 0 39px; place-items: center; border-radius: 12px; background: #ffedd5; color: #9a3412; font-size: 11px; font-weight: 800; }
.team-avatar.avatar-manager { background: #f1eaff; color: #7852b5; }
.team-avatar.avatar-cashier { background: #fff2dc; color: #a56a08; }
.team-avatar.avatar-waiter { background: #e6f5ef; color: #258362; }
.team-avatar.avatar-chef { background: #ffede8; color: #bd634d; }
.user-role-badge { padding: 6px 10px; border-radius: 99px; background: #fff3eb; color: #9a3412; font-size: 11px; font-weight: 700; }
.user-role-badge.role-manager { background: #f2ebff; color: #7852b5; }
.user-role-badge.role-cashier { background: #fff4df; color: #a56a08; }
.user-role-badge.role-waiter { background: #e7f6ef; color: #258362; }
.user-role-badge.role-chef { background: #fff0eb; color: #bd634d; }
.shift-label { color: #596a80; font-size: 12px; }
.shift-label i { margin-right: 7px; color: #92a1b2; font-style: normal; }
.account-state { padding: 6px 9px; display: inline-flex; align-items: center; gap: 7px; border: 0; border-radius: 99px; font-size: 11px; font-weight: 700; cursor: pointer; }
.account-state i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.account-active { background: #e5f7ed; color: #168350; }
.account-inactive { background: #edf0f4; color: #6f7b8b; }
.user-row-actions { display: flex; align-items: center; gap: 8px; }
.user-edit-button { padding: 7px 10px; border: 1px solid #e0e7ef; border-radius: 8px; background: #fff; color: #43607d; font: inherit;font-size:11px;font-weight:600; cursor: pointer; }
.user-edit-button:hover { border-color: #9dcfff; color: #9a3412; }
.user-delete-button { width: 31px; height: 31px; border: 1px solid #e0e7ef; border-radius: 8px; background: #fff; color: #7c8998; font-size: 18px; cursor: pointer; }
.users-panel-footer { padding: 13px 24px; display: flex; justify-content: space-between; gap: 12px; border-top: 1px solid #edf0f4; color: #8792a1; font-size: 11px; }
.users-panel-footer b { color: #4b5c72; }
.users-empty { min-height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.users-empty > span { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; background: #fff3eb; color: #c2410c; font-size: 24px; }
.users-empty h3 { margin: 12px 0 3px; }
.users-empty p { margin: 0 0 15px; color: #8792a1; }
.contacts-kpis article { min-height: 128px; }
.contacts-kpis article strong { font-size: 27px; }
.contact-inbox { padding: 0; overflow: hidden; }
.contact-inbox-header { min-height: 77px; padding: 17px 22px; display: flex; align-items: center; justify-content: space-between; gap: 15px; }
.contact-inbox-header > div { display: flex; align-items: center; gap: 12px; }
.contact-inbox-icon { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 13px; background: #fff3eb; color: #c2410c; font-size: 20px; }
.contact-inbox-header h2 { margin: 0; color: #231915; font-size: 18px; }
.contact-inbox-header small { display: block; margin-top: 4px; color: #8792a1; }
.inbox-live { display: flex; align-items: center; gap: 8px; color: #718096; font-size: 11px; white-space: nowrap; }
.inbox-live i { width: 7px; height: 7px; border-radius: 50%; background: #20b879; }
.contact-filter-bar { padding: 0 20px; border-top: 1px solid #edf0f4; border-bottom: 1px solid #edf0f4; }
.contact-filter-bar .tabs button { display: inline-flex; align-items: center; gap: 7px; }
.contact-filter-bar .tabs button span { padding: 1px 6px; border-radius: 99px; background: #eef2f6; color: #6e7c8f; font-size: 10px; }
.contact-filter-bar .tabs button.selected span { background: #fff; color: #9a3412; }
.contact-inbox-body { min-height: 490px; display: grid; grid-template-columns: minmax(280px, .9fr) 1.1fr; }
.contact-list { max-height: 590px; overflow: auto; border-right: 1px solid #edf0f4; }
.contact-list-item { width: 100%; padding: 16px; display: flex; align-items: flex-start; gap: 11px; border: 0; border-bottom: 1px solid #edf0f4; background: #fff; color: inherit; text-align: left; cursor: pointer; }
.contact-list-item:hover { background: #f8fbff; }
.contact-list-item.selected { background: #f1f7ff; box-shadow: inset 3px 0 #c2410c; }
.contact-list-item.unread .contact-preview-top b,.contact-list-item.unread .contact-preview > strong { color: #24364c; font-weight: 800; }
.contact-avatar { width: 39px; height: 39px; display: grid; flex: 0 0 39px; place-items: center; border-radius: 50%; background: #ffedd5; color: #9a3412; font-size: 11px; font-weight: 800; }
.contact-preview { min-width: 0; flex: 1; display: grid; gap: 5px; }
.contact-preview-top { display: flex; justify-content: space-between; gap: 8px; }
.contact-preview-top b { overflow: hidden; color: #4c5c71; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.contact-preview-top small { color: #97a2b0; font-size: 10px; white-space: nowrap; }
.contact-preview > strong { overflow: hidden; color: #56667a; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.contact-snippet { overflow: hidden; color: #8793a2; font-size: 11px; line-height: 1.5; text-overflow: ellipsis; white-space: nowrap; }
.contact-status { width: max-content; padding: 4px 7px; display: inline-flex; align-items: center; gap: 5px; border-radius: 99px; background: #eef2f6; color: #6f7c8e; font-size: 9px; font-weight: 700; }
.contact-status i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.contact-new { background: #fff5df; color: #a86b08; }
.contact-in-progress { background: #fff3eb; color: #9a3412; }
.contact-resolved { background: #e4f7ec; color: #168350; }
.contact-detail { min-width: 0; padding: 25px 28px; }
.contact-detail > header { display: flex; justify-content: space-between; gap: 15px; }
.contact-detail > header small { color: #8290a1; font-size: 10px; font-weight: 700; letter-spacing: .1em; }
.contact-detail > header h2 { margin: 6px 0; color: #231915; font-size: 21px; }
.contact-detail > header span { color: #8995a4; font-size: 11px; }
.contact-detail > header button { width: 34px; height: 34px; border: 1px solid #e0e6ee; border-radius: 9px; background: #fff; color: #66758a; font-size: 21px; cursor: pointer; }
.contact-sender { margin-top: 24px; padding: 15px 0; display: flex; align-items: center; gap: 11px; border-top: 1px solid #edf0f4; border-bottom: 1px solid #edf0f4; }
.contact-sender > span:last-child { display: grid; gap: 3px; }
.contact-sender b { color: #34445a; font-size: 12px; }
.contact-sender a { color: #c2410c; font-size: 11px; text-decoration: none; }
.contact-message-body { min-height: 145px; margin: 22px 0; color: #526278; font-size: 13px; line-height: 1.8; white-space: pre-wrap; }
.contact-detail-footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding-top: 17px; border-top: 1px solid #edf0f4; }
.contact-detail-footer label { display: grid; gap: 6px; color: #718096; font-size: 10px; font-weight: 700; }
.contact-detail-footer select { height: 40px; padding: 0 10px; border: 1px solid #d9e1eb; border-radius: 9px; background: white; color: #344155; font: inherit; }
.contact-reply-button { display: inline-flex; align-items: center; gap: 9px; text-decoration: none; }
.contact-detail-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.contact-detail-empty > span { width: 48px; height: 48px; display: grid; place-items: center; border-radius: 14px; background: #fff3eb; color: #c2410c; font-size: 22px; }
.contact-detail-empty h3 { margin: 13px 0 3px; color: #34445a; }
.contact-detail-empty p { max-width: 260px; margin: 0; color: #8792a1; font-size: 12px; line-height: 1.6; }
.contact-list-empty { padding: 25px 15px; color: #8792a1; font-size: 12px; text-align: center; }
.workspace-kpis.row { display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-inline: 0; }
.workspace-kpis.row > * { width: auto; max-width: none; padding-inline: 0; }
.tables-filter-card { min-width: 0; max-width: 100%; flex-wrap: wrap; gap: 12px; }
.tables-filter-card > .tabs { min-width: 0; flex: 1 1 320px; flex-wrap: wrap; }
.tables-filter-actions { display: flex; flex: 0 1 auto; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 10px; }
.tables-filter-actions > * { flex: 0 0 auto; }
.admin-open-session { width: 100%; margin-top: 4px; }
@media (max-width: 1100px) { .workspace-kpis.row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.menu-grid.row { display: flex; flex-wrap: wrap; gap: 0; }
.workspace-shell .btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; }
.workspace-shell .btn-primary { --bs-btn-bg: #c2410c; --bs-btn-border-color: #c2410c; --bs-btn-hover-bg: #9a3412; --bs-btn-hover-border-color: #9a3412; }
.workspace-shell .btn-outline-secondary { --bs-btn-color: #43536a; --bs-btn-border-color: #dbe3ed; --bs-btn-hover-bg: #f1f5f9; --bs-btn-hover-color: #344155; --bs-btn-hover-border-color: #cbd5e1; }
@media(max-width:760px) {
  .menu-toolbar { grid-template-columns: 1fr; }
  .menu-toolbar > .primary-button { width: 100%; }
  .menu-toolbar-bottom { grid-column: auto; align-items: stretch; flex-direction: column; }
  .menu-search { width: 100%; }
  .menu-toolbar .tabs { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 3px; }
  .menu-toolbar .tabs button { flex: 0 0 auto; }
  .menu-results-heading { align-items: flex-start; gap: 12px; }
  .menu-live-label { white-space: nowrap; }
  .orders-panel-heading { align-items: flex-start; flex-direction: column; padding: 18px; }
  .orders-panel-heading > .secondary-button { width: 100%; }
  .order-tabs-wrap { padding: 0 14px; }
  .orders-table-heading { padding: 17px 18px 12px; }
  .orders-live { display: none; }
  .drawer-actions { grid-template-columns: 1fr; }
  .users-panel-heading { align-items: stretch; flex-direction: column; padding: 18px; }
  .users-actions > button { flex: 1; }
  .user-filter-row { align-items: flex-start; flex-direction: column; padding: 0 14px 9px; }
  .user-role-tabs { width: 100%; }
  .users-panel-footer { padding: 12px 17px; flex-direction: column; }
  .contact-inbox-body { grid-template-columns: 1fr; }
  .contact-list { max-height: 350px; border-right: 0; border-bottom: 1px solid #edf0f4; }
  .contact-detail { min-height: 320px; padding: 21px 18px; }
  .contact-inbox-header { align-items: flex-start; }
  .inbox-live { display: none; }
}
</style>
