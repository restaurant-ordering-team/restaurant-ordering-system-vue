import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/auth/LoginView.vue'
import AdminLoginView from '../views/auth/AdminLoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'
import CustomerLayout from '../layouts/CustomerLayout.vue'
import HomeView from '../views/customer/HomeView.vue'
import MenuView from '../views/customer/MenuView.vue'
import MenuDetailView from '../views/customer/MenuDetailView.vue'
import CartView from '../views/customer/CartView.vue'
import CheckoutView from '../views/customer/CheckoutView.vue'
import MyOrdersView from '../views/customer/MyOrdersView.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
import AdminDashboardView from '../views/admin/AdminDashboardView.vue'
import ManageUsersView from '../views/admin/ManageUsersView.vue'
import ManageMenuView from '../views/admin/ManageMenuView.vue'
import ManageTablesView from '../views/admin/ManageTablesView.vue'
import ManageOrdersView from '../views/admin/ManageOrdersView.vue'
import ViewReportsView from '../views/admin/ViewReportsView.vue'
import AnalyticsView from '../views/admin/AnalyticsView.vue'
import ExportDataView from '../views/admin/ExportDataView.vue'
import SystemSettingsView from '../views/admin/SystemSettingsView.vue'
import BackupDataView from '../views/admin/BackupDataView.vue'
import CashierLayout from '../layouts/CashierLayout.vue'
import CashierDashboardView from '../views/cashier/CashierDashboardView.vue'
import CashierSettingsView from '../views/cashier/CashierSettingsView.vue'
import CashierOrderHistoryView from '../views/cashier/CashierOrderHistoryView.vue'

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
    { path: '/admin/login', name: 'admin-login', component: AdminLoginView },
    { path: '/admin', component: AdminLayout, children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'admin-dashboard', component: AdminDashboardView },
      { path: 'users', name: 'admin-users', component: ManageUsersView },
      { path: 'menu', name: 'admin-menu', component: ManageMenuView },
      { path: 'tables', name: 'admin-tables', component: ManageTablesView },
      { path: 'orders', name: 'admin-orders', component: ManageOrdersView },
      { path: 'reports', name: 'admin-reports', component: ViewReportsView },
      { path: 'analytics', name: 'admin-analytics', component: AnalyticsView },
      { path: 'export', name: 'admin-export', component: ExportDataView },
      { path: 'settings', name: 'admin-settings', component: SystemSettingsView },
      { path: 'backup', name: 'admin-backup', component: BackupDataView },
    ] },
    { path: '/cashier', component: CashierLayout, children: [
      { path: '', redirect: '/cashier/dashboard' },
      { path: 'dashboard', name: 'cashier-dashboard', component: CashierDashboardView },
      { path: 'settings', name: 'cashier-settings', component: CashierSettingsView },
      { path: 'order-history', name: 'cashier-order-history', component: CashierOrderHistoryView },
    ] },
    { path: '/register', name: 'register', component: RegisterView },
    { path: '/:pathMatch(.*)*', redirect: '/login' },
  ],
})

export default router
