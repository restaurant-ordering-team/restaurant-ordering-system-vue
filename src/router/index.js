import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'
import CustomerLayout from '../layouts/CustomerLayout.vue'
import HomeView from '../views/customer/HomeView.vue'
import MenuView from '../views/customer/MenuView.vue'
import MenuDetailView from '../views/customer/MenuDetailView.vue'
import CartView from '../views/customer/CartView.vue'
import CheckoutView from '../views/customer/CheckoutView.vue'
import MyOrdersView from '../views/customer/MyOrdersView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: CustomerLayout, children: [
      { path: '', name: 'home', component: HomeView },
      { path: 'menu', name: 'menu', component: MenuView },
      { path: 'menu/:id', name: 'menu-detail', component: MenuDetailView },
      { path: 'cart', name: 'cart', component: CartView },
      { path: 'checkout', name: 'checkout', component: CheckoutView },
      { path: 'orders', name: 'orders', component: MyOrdersView },
    ] },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },
    { path: '/:pathMatch(.*)*', redirect: '/login' },
  ],
})

export default router
