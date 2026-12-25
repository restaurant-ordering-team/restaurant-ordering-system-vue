import api from "./axios";
import { clearAuthToken, getAuthToken } from './tokenStorage'

export const authApi = {
     login(credentials){
          return api.post('/auth/login', credentials)
     },
     googleLogin(idToken) {
          return api.post('/auth/google/login', { idToken })
     },
     getProfile(){
          return api.get('/users/me')

     },
     getRegister(data){
          return api.post('/auth/register', data)
     },
     forgotPassword(data) {
          return api.post('/auth/forgot-password', data)
     },
     resetPassword(data) {
          return api.post('/auth/reset-password', data)
     },
     sendContactMessage(data) {
          return api.post('/contact', data)
     },
     logout() {
          const request = getAuthToken() ? api.post('/auth/logout') : Promise.resolve()
          return request.finally(() => {
               clearAuthToken()
               localStorage.removeItem('user')
          })
     },
}
