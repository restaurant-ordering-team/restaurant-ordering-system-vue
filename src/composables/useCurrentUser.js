import { computed, ref } from 'vue'
import { authApi } from '../api/authApi'

const savedUser = (() => {
  try { return JSON.parse(localStorage.getItem('user') || 'null') } catch { return null }
})()
const user = ref(savedUser)
const roleNames = { ADMIN: 'Administrator', WAITER: 'Waiter', KITCHEN_STAFF: 'Kitchen staff', CASHIER: 'Cashier', PUBLIC_USER: 'Customer' }
const name = computed(() => user.value?.displayName || user.value?.name || user.value?.username || 'Signed-in user')
const role = computed(() => {
  const value = user.value?.role || user.value?.roles?.[0] || ''
  const normalized = String(value).toUpperCase().replace(/^ROLE_/, '')
  return roleNames[normalized] || (normalized ? normalized.replaceAll('_', ' ') : 'User')
})
const initials = computed(() => name.value.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U')

async function loadCurrentUser() {
  if (!localStorage.getItem('token')) return
  try {
    const { data } = await authApi.getProfile()
    user.value = data?.user || data || user.value
    localStorage.setItem('user', JSON.stringify(user.value))
  } catch {
    // Keep the identity saved at sign-in if the profile endpoint is unavailable.
  }
}

export function useCurrentUser() {
  return { user, name, role, initials, loadCurrentUser }
}
