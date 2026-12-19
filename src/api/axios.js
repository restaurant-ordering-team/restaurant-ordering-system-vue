import axios from 'axios';


const api = axios.create({
    // Use Vite's proxy in development so the browser and API share an origin.
    // Set VITE_API_BASE_URL when the frontend is deployed separately.
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
     timeout: 10000,
     headers:{
          "Content-Type": "application/json",
     }
})
api.interceptors.request.use(
     (config) =>{
          const token = localStorage.getItem('token')
          if(token) config.headers.Authorization = `Bearer ${token}`

          return config
     },
     (error) =>Promise.reject(error))

api.interceptors.response.use(
     (response) => {
          // Spring controllers wrap successful results as { success, message, data }.
          if (response.data && typeof response.data === 'object' && 'data' in response.data && 'success' in response.data) {
               response.data = response.data.data
          }
          return response
     },
     (error) => {
          const isAuthRequest = error.config?.url?.startsWith('/auth/')
          const isOrderRequest = error.config?.url?.startsWith('/orders')
          if(error.response?.status === 401 && !isAuthRequest && !isOrderRequest){
               localStorage.removeItem('token')
               window.location.href = '/login'
          }
          return Promise.reject(error)
     }
)

export default api
