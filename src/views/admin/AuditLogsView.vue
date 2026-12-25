<script setup>
import { clearAuthToken } from '../../api/tokenStorage'
import { onMounted, ref } from 'vue'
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
  RefreshCw,
  ScrollText,
  Search,
  Settings,
  TrendingUp,
  UserCog,
  Users,
  UtensilsCrossed,
} from 'lucide-vue-next'
import AdminProfileModal from '../../components/admin/AdminProfileModal.vue'
import LanguageSwitcher from '../../components/common/LanguageSwitcher.vue'
import { auditLogApi } from '../../api/auditLogApi'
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

const logs = ref([])
const loading = ref(false)
const error = ref('')
const actor = ref('')
const action = ref('')
const entityType = ref('')
const page = ref(0)
const totalPages = ref(1)
const totalElements = ref(0)

async function loadLogs(targetPage = 0) {
  loading.value = true
  error.value = ''
  page.value = targetPage
  try {
    const params = { page: targetPage, size: 20 }
    if (actor.value.trim()) params.actor = actor.value.trim()
    if (action.value.trim()) params.action = action.value.trim()
    if (entityType.value.trim()) params.entityType = entityType.value.trim()
    const { data } = await auditLogApi.search(params)
    logs.value = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : []
    totalPages.value = Math.max(1, Number(data?.totalPages) || 1)
    totalElements.value = Number(data?.totalElements) || logs.value.length
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load audit logs.'
    logs.value = []
  } finally {
    loading.value = false
  }
}

function formatDate(val) {
  if (!val) return '—'
  const d = new Date(val)
  return Number.isNaN(d.valueOf()) ? String(val) : d.toLocaleString()
}

function logout() {
  clearAuthToken()
  localStorage.removeItem('user')
  window.location.href = '/login'
}

onMounted(() => {
  loadCurrentUser()
  loadLogs(0)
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
          <input v-model="actor" :placeholder="tr('Filter by actor…')" @keyup.enter="loadLogs(0)" />
          <kbd>↵</kbd>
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
            <h1>{{ t('admin.nav.auditLogs') }}</h1>
            <p>{{ tr('System activity and security audit trail (/api/audit-logs).') }}</p>
          </div>
          <button type="button" class="secondary-button btn btn-outline-secondary" @click="loadLogs(page)">
            <RefreshCw :size="14" :class="{ 'animate-spin': loading }" /> {{ tr('Refresh') }}
          </button>
        </div>

        <section class="workspace-card">
          <div class="settings-grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
            <label>{{ tr('Actor') }}<input class="form-control" v-model="actor" placeholder="e.g. admin" /></label>
            <label>{{ tr('Action') }}<input class="form-control" v-model="action" placeholder="e.g. CREATE" /></label>
            <label>{{ tr('Entity Type') }}<input class="form-control" v-model="entityType" placeholder="e.g. CATEGORY" /></label>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="primary-button btn btn-primary" style="width:100%;" @click="loadLogs(0)">{{ tr('Apply Filters') }}</button>
            </div>
          </div>
        </section>

        <p v-if="error" class="error-box" role="alert">{{ tr(error) }}</p>

        <section class="workspace-card">
          <div class="card-heading">
            <div><h2>{{ tr('Activity Records') }}</h2><p>{{ totalElements }} {{ tr('total event(s)') }}</p></div>
          </div>
          <div v-if="logs.length" class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{{ tr('TIME') }}</th>
                  <th>{{ tr('ACTOR') }}</th>
                  <th>{{ tr('ACTION') }}</th>
                  <th>{{ tr('ENTITY') }}</th>
                  <th>{{ tr('DETAILS') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="log in logs" :key="log.id">
                  <td>{{ formatDate(log.createdAt) }}</td>
                  <td><b>{{ log.actor || '—' }}</b></td>
                  <td><span class="table-status available">{{ log.action || '—' }}</span></td>
                  <td>{{ log.entityType || '—' }} <small v-if="log.entityId">#{{ log.entityId }}</small></td>
                  <td style="max-width:340px;overflow:hidden;text-overflow:ellipsis;">{{ log.details || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="menu-empty">
            <span><ScrollText :size="22" /></span>
            <h2>{{ loading ? tr('Loading audit logs…') : tr('No audit logs found') }}</h2>
            <p>{{ tr('Adjust your filters or perform an action to generate logs.') }}</p>
          </div>
          <div v-if="totalPages > 1" class="table-footer">
            <span>{{ tr('Page') }} {{ page + 1 }} / {{ totalPages }}</span>
            <div>
              <button type="button" :disabled="page <= 0" @click="loadLogs(page - 1)">{{ tr('Prev') }}</button>
              <button type="button" :disabled="page + 1 >= totalPages" @click="loadLogs(page + 1)">{{ tr('Next') }}</button>
            </div>
          </div>
        </section>
      </main>
    </section>

    <AdminProfileModal :open="profileModalOpen" @close="profileModalOpen = false" />
  </div>
</template>
