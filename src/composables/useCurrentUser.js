import { computed, ref } from 'vue'
import { getAuthToken } from '../api/tokenStorage'
import { authApi } from '../api/authApi'
import { userApi } from '../api/userApi'

const savedUser = (() => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
})()
const user = ref(savedUser)
const roleNames = {
  ADMIN: 'Administrator',
  WAITER: 'Waiter',
  KITCHEN_STAFF: 'Kitchen staff',
  CASHIER: 'Cashier',
  PUBLIC_USER: 'Customer',
}
const name = computed(
  () => user.value?.displayName || user.value?.name || user.value?.username || 'Signed-in user'
)
const role = computed(() => {
  const value = user.value?.role || user.value?.roles?.[0] || ''
  const normalized = String(value).toUpperCase().replace(/^ROLE_/, '')
  return roleNames[normalized] || (normalized ? normalized.replaceAll('_', ' ') : 'User')
})
const initials = computed(
  () =>
    name.value
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'
)
const avatarUrl = computed(() => user.value?.profilePictureUrl || user.value?.avatarUrl || user.value?.avatar || '')

async function loadCurrentUser() {
  if (!getAuthToken()) return
  try {
    const { data } = await authApi.getProfile()
    const profile = data?.user || data
    if (profile) {
      user.value = {
        ...profile,
        displayName: profile.displayName || user.value?.displayName,
        profilePictureUrl: profile.profilePictureUrl || user.value?.profilePictureUrl,
        avatarUrl: profile.profilePictureUrl || profile.avatarUrl || user.value?.avatarUrl,
      }
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  } catch {
    // Keep the identity saved at sign-in if the profile endpoint is unavailable.
  }
}

async function updateProfile(updates) {
  const current = user.value || {}
  const userId = current.id ?? current._id
  const nextUser = {
    ...current,
    displayName: updates.displayName?.trim() || current.displayName || current.name || current.username,
    name: updates.displayName?.trim() || current.name,
    username: updates.username?.trim() || current.username,
    email: updates.email?.trim() || current.email,
    avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : current.avatarUrl,
  }

  if (userId && getAuthToken()) {
    try {
      const { data: updatedProfile } = await userApi.updateProfile(userId, {
        username: nextUser.username,
        email: nextUser.email,
        displayName: nextUser.displayName,
      })
      if (updatedProfile && typeof updatedProfile === 'object') {
        Object.assign(nextUser, updatedProfile)
      }
    } catch {
      // Keep local update if backend rejects partial fields.
    }

    if (updates.avatarFile instanceof File || updates.avatarFile instanceof Blob) {
      try {
        const { data: picUser } = await userApi.updateProfilePicture(userId, updates.avatarFile)
        if (picUser?.profilePictureUrl) {
          nextUser.profilePictureUrl = picUser.profilePictureUrl
          nextUser.avatarUrl = picUser.profilePictureUrl
        }
      } catch {
        // Keep data URL preview locally if upload fails.
      }
    }
  }

  user.value = nextUser
  try {
    localStorage.setItem('user', JSON.stringify(nextUser))
  } catch {
    // Ignore storage quota errors
  }
  return nextUser
}

export function useCurrentUser() {
  return { user, name, role, initials, avatarUrl, loadCurrentUser, updateProfile }
}
