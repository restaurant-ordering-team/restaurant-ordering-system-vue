import axios from 'axios';
import { clearAuthToken, getAuthToken } from './tokenStorage'

const api = axios.create({
    // Use Vite's proxy in development so the browser and API share an origin.
    // Set VITE_API_BASE_URL when the frontend is deployed separately.
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
     timeout: 20000,
})
api.interceptors.request.use(
     (config) =>{
          const token = getAuthToken()
          if(token) config.headers.Authorization = `Bearer ${token}`

          return config
     },
     (error) =>Promise.reject(error))

api.interceptors.response.use(
     (response) => {
          const envelope = response.data
          // Preserve server messages for confirmation screens while exposing the payload directly.
          if (envelope && typeof envelope === 'object' && 'success' in envelope && 'data' in envelope) {
               response.apiMessage = envelope.message || ''
               response.apiSuccess = Boolean(envelope.success)
               if (!envelope.success) {
                    const error = new Error(envelope.message || 'The API request failed.')
                    error.response = response
                    return Promise.reject(error)
               }
               response.data = envelope.data
          }
          return response
     },
     (error) => {
          const requestUrl = String(error.config?.url || '').split('?')[0]
          const method = String(error.config?.method || '').toLowerCase()
          const isAuthRequest = requestUrl.startsWith('/auth/')
          const isPublicRequest = requestUrl === '/contact' || (requestUrl === '/orders' && method === 'post')
          const hadBearerToken = Boolean(error.config?.headers?.Authorization || error.config?.headers?.authorization)
          if (error.response?.status === 401 && hadBearerToken && !isAuthRequest && !isPublicRequest) {
               clearAuthToken()
               localStorage.removeItem('user')
               window.location.href = '/login'
          }
          return Promise.reject(error)
     }
)

export function unwrapApiCollection(value, keys = ['content', 'items', 'orders', 'results', 'data']) {
     let current = value
     for (let depth = 0; depth < 6; depth += 1) {
          if (Array.isArray(current)) return current
          if (!current || typeof current !== 'object') return []
          let next
          for (const key of keys) {
               if (Object.prototype.hasOwnProperty.call(current, key)) {
                    next = current[key]
                    break
               }
          }
          if (next === undefined || next === current) return []
          current = next
     }
     return Array.isArray(current) ? current : []
}

export default api
