import api from "./axios";

export const authApi = {
     login(credantails){
          return api.post('/auth/login', credantails)
     },
     getProfile(){
          return api.get('/auth/profile')

     },
     getRegister(data){
          return api.post('/auth/register', data)
     },
     logout() {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
     },
}