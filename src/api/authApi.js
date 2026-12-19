import api from "./axios";

export const authApi = {
     login(credantails){
          return api.post('/auth/login', credantails)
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
          const request = localStorage.getItem('token') ? api.post('/auth/logout') : Promise.resolve()
          return request.finally(() => {
               localStorage.removeItem('token')
               localStorage.removeItem('user')
          })
     },
}
