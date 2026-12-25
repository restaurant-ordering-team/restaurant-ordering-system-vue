export function getAuthToken() {
  return localStorage.getItem('token') || sessionStorage.getItem('token')
}

export function setAuthToken(token, rememberMe = true) {
  localStorage.removeItem('token')
  sessionStorage.removeItem('token')
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem('token', token)
}

export function clearAuthToken() {
  localStorage.removeItem('token')
  sessionStorage.removeItem('token')
}
