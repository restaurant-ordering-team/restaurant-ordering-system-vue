<script setup>
import { clearAuthToken } from '../../api/tokenStorage'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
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
  Plus,
  RefreshCw,
  ScrollText,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  UserCog,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-vue-next'
import AdminProfileModal from '../../components/admin/AdminProfileModal.vue'
import LanguageSwitcher from '../../components/common/LanguageSwitcher.vue'
import '../../styles/admin-shell.css'
import { addressApi } from '../../api/addressApi'
import { useCurrentUser } from '../../composables/useCurrentUser'
import { useI18n } from '../../stores/i18n'

const route = useRoute()
const { t, tr } = useI18n()
const { name: currentUserName, role: currentUserRole, initials: currentUserInitials, avatarUrl: currentUserAvatar, loadCurrentUser } = useCurrentUser()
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

const addresses = ref([])
const loading = ref(false)
const error = ref('')
const search = ref('')
const dialogOpen = ref(false)
const saving = ref(false)
const editingId = ref(null)
const form = ref({ name: '', description: '' })
const toast = ref('')

function notify(msg) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 2600)
}

async function loadAddresses() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await addressApi.getAll()
    addresses.value = Array.isArray(data) ? data : []
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load addresses.'
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return addresses.value
  return addresses.value.filter((a) => `${a.name || ''} ${a.description || ''}`.toLowerCase().includes(q))
})

const totalTables = computed(() => addresses.value.reduce((sum, a) => sum + (Number(a.totalTables) || 0), 0))

function openCreate() {
  editingId.value = null
  form.value = { name: '', description: '' }
  dialogOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.value = { name: item.name || '', description: item.description || '' }
  dialogOpen.value = true
}

async function saveAddress() {
  if (!form.value.name.trim()) return
  saving.value = true
  error.value = ''
  try {
    const payload = { name: form.value.name.trim(), description: form.value.description.trim() }
    if (editingId.value) {
      await addressApi.update(editingId.value, payload)
      notify('Address updated.')
    } else {
      await addressApi.create(payload)
      notify('Address created.')
    }
    dialogOpen.value = false
    await loadAddresses()
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not save address.'
  } finally {
    saving.value = false
  }
}

async function removeAddress(item) {
  if (!window.confirm(`Delete "${item.name}"?`)) return
  try {
    await addressApi.delete(item.id)
    notify('Address deleted.')
    await loadAddresses()
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not delete address.'
  }
}

function logout() {
  clearAuthToken()
  localStorage.removeItem('user')
  window.location.href = '/login'
}

onMounted(() => {
  loadCurrentUser()
  loadAddresses()
})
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
          <component :is="item[2]" :size="15" class="nav-icon" />
          <span>{{ t(item[0]) }}</span>
        </RouterLink>
      </nav>
      <button class="workspace-logout" type="button" @click="logout">
        <LogOut :size="15" />
        <span>{{ t('admin.logout') }}</span>
      </button>
    </aside>

    <section class="workspace-main d-flex flex-column flex-grow-1">
      <header class="workspace-header">
        <label class="workspace-search">
          <Search :size="15" class="search-icon" />
          <input v-model="search" :placeholder="t('admin.searchPlaceholder')" />
          <kbd>⌘K</kbd>
        </label>
        <span class="workspace-role">{{ currentUserRole }}</span>
        <div class="workspace-header-right">
          <LanguageSwitcher />
          <button type="button" class="workspace-user workspace-user-btn" @click="profileModalOpen = true">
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
        <p class="workspace-eyebrow"><i></i> {{ t('admin.liveOperations') }}</p>
        <div class="workspace-title">
          <div>
            <h1>{{ t('admin.nav.addresses') }}</h1>
            <p>{{ tr('Manage dining areas, floors, and restaurant zones (/api/address).') }}</p>
          </div>
          <button type="button" class="primary-button btn btn-primary" @click="openCreate">
            <Plus :size="16" /> {{ tr('Add Address') }}
          </button>
        </div>

        <section class="workspace-kpis">
          <article class="col"><small>{{ tr('TOTAL AREAS') }}</small><strong>{{ addresses.length }}</strong><span>{{ tr('Dining zones') }}</span></article>
          <article class="col"><small>{{ tr('TOTAL TABLES') }}</small><strong>{{ totalTables }}</strong><span>{{ tr('Assigned across areas') }}</span></article>
          <article class="col"><small>{{ tr('STATUS') }}</small><strong>{{ loading ? '…' : tr('Synced') }}</strong><span>/api/address</span></article>
        </section>

        <p v-if="error" class="error-box" role="alert">{{ tr(error) }} <button class="text-action" @click="loadAddresses">{{ tr('Retry') }}</button></p>

        <section class="workspace-card">
          <div class="card-heading">
            <div><h2>{{ tr('Dining Areas & Floors') }}</h2><p>{{ filtered.length }} {{ tr('result(s)') }}</p></div>
            <button type="button" class="secondary-button btn btn-outline-secondary" @click="loadAddresses">
              <RefreshCw :size="14" :class="{ 'animate-spin': loading }" /> {{ tr('Refresh') }}
            </button>
          </div>

          <div v-if="filtered.length" class="address-card-grid">
            <article v-for="item in filtered" :key="item.id" class="floor-table address-admin-card">
              <div class="floor-table-top">
                <b>{{ tr(item.name) }}</b>
                <span class="table-status available">{{ item.totalTables || 0 }} {{ tr('tables') }}</span>
              </div>
              <p>{{ item.description ? tr(item.description) : tr('No description provided.') }}</p>
              <div class="address-card-actions">
                <button type="button" class="address-card-action" @click="openEdit(item)"><Pencil :size="13" /> {{ tr('Edit') }}</button>
                <button type="button" class="address-card-action danger" @click="removeAddress(item)"><Trash2 :size="13" /> {{ tr('Delete') }}</button>
              </div>
            </article>
          </div>
          <div v-else class="menu-empty">
            <span><MapPin :size="22" /></span>
            <h2>{{ tr('No dining areas yet') }}</h2>
            <p>{{ tr('Create your first dining area or floor to organize tables.') }}</p>
            <button type="button" class="primary-button btn btn-primary" @click="openCreate"><Plus :size="15" /> {{ tr('Add Address') }}</button>
          </div>
        </section>
      </main>
    </section>

    <div v-if="dialogOpen" class="workspace-overlay" @click.self="dialogOpen = false">
      <form class="workspace-modal" @submit.prevent="saveAddress">
        <header>
          <div><small>/api/address</small><h2>{{ editingId ? tr('Edit Address') : tr('Add Address') }}</h2></div>
          <button type="button" @click="dialogOpen = false"><X :size="18" /></button>
        </header>
        <label>{{ tr('Area Name') }}<input class="form-control" v-model.trim="form.name" required maxlength="100" placeholder="e.g. Main Floor" /></label>
        <label>{{ tr('Description') }}<input class="form-control" v-model.trim="form.description" maxlength="255" placeholder="e.g. Indoor seating area" /></label>
        <footer>
          <button type="button" class="secondary-button btn btn-outline-secondary" @click="dialogOpen = false">{{ tr('Cancel') }}</button>
          <button type="submit" class="primary-button btn btn-primary" :disabled="saving">{{ saving ? tr('Saving…') : tr('Save') }}</button>
        </footer>
      </form>
    </div>

    <div v-if="toast" class="workspace-toast" role="status">✓ {{ tr(toast) }}</div>
    <AdminProfileModal :open="profileModalOpen" @close="profileModalOpen = false" />
  </div>
</template>

<style scoped>
.workspace-kpis > article.col { padding: 20px; }

.address-card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.address-admin-card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}

.address-card-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 11px;
  border-top: 1px solid #efe7de;
}

.address-card-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  padding: 4px 6px;
  border: 0;
  background: transparent;
  color: #9a3412;
  font: inherit;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
}

.address-card-action.danger { color: #b42318; }

@media (max-width: 1100px) {
  .address-card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 760px) {
  .workspace-kpis > article.col { padding: 14px; }
  .address-card-grid { grid-template-columns: 1fr; }
}
</style>
