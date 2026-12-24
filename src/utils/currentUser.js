export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    return {}
  }
}

export function getUserName(user) {
  return user?.name || user?.username || user?.email || 'Administrator'
}

export function getUserInitials(user) {
  return getUserName(user).split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()
}

export function getUserRoleLabel(user) {
  const role = String(user?.role || 'Administrator').replaceAll('_', ' ')
  return role.replace(/\b\w/g, letter => letter.toUpperCase())
}
