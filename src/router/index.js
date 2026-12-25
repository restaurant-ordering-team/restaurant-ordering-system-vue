import { createRouter, createWebHistory } from "vue-router";
import { getAuthToken } from '../api/tokenStorage'
import LoginView from "../views/auth/LoginView.vue";
import RegisterView from "../views/auth/RegisterView.vue";
import ForgotPasswordView from "../views/auth/forgotpassword.vue";
import CustomerLayout from "../layouts/CustomerLayout.vue";
import HomeView from "../views/customer/HomeView.vue";
import MenuView from "../views/customer/MenuView.vue";
import MenuDetailView from "../views/customer/MenuDetailView.vue";
import CartView from "../views/customer/CartView.vue";
import CheckoutView from "../views/customer/CheckoutView.vue";
import MyOrdersView from "../views/customer/MyOrdersView.vue";
import ContactView from "../views/customer/ContactView.vue";
import KitchenLayout from "../layouts/KitchenLayout.vue";
import KitchenDashboard from "../views/kitchen/KitchenDashboard.vue";
import KitchenOrders from "../views/kitchen/KitchenOrders.vue";
import KitchenPending from "../views/kitchen/KitchenPending.vue";
import KitchenPreparing from "../views/kitchen/KitchenPreparing.vue";
import KitchenReady from "../views/kitchen/KitchenReady.vue";
import KitchenHistory from "../views/kitchen/KitchenHistory.vue";
import KitchenSettings from "../views/kitchen/KitchenSettings.vue";

import WaiterLayout from "../layouts/WaiterLayout.vue";
import WaiterDashboard from "../views/waiter/WaiterDashboard.vue";
import WaiterTables from "../views/waiter/WaiterTables.vue";
import WaiterMenu from "../views/waiter/WaiterMenu.vue";
import WaiterCreateOrder from "../views/waiter/WaiterCreateOrder.vue";
import WaiterOrders from "../views/waiter/WaiterOrders.vue";
import WaiterOrderDetail from "../views/waiter/WaiterOrderDetail.vue";
import WaiterBilling from "../views/waiter/WaiterBilling.vue";
import CashierView from "../views/cashier/CashierView.vue";

import AdminDashboardView from "../views/admin/DashboardView.vue";
import AddressManageView from "../views/admin/AddressManageView.vue";
import AuditLogsView from "../views/admin/AuditLogsView.vue";
import CategoryManageView from "../views/admin/CategoryManageView.vue";
import ManageMenuView from "../views/admin/ManageMenuView.vue";
import ManageUsersView from "../views/admin/ManageUsersView.vue";
import ManageTablesView from "../views/admin/ManageTablesView.vue";
import ManageOrdersView from "../views/admin/ManageOrdersView.vue";
import ViewReportsView from "../views/admin/ViewReportsView.vue";
import AnalyticsView from "../views/admin/AnalyticsView.vue";
import ExportDataView from "../views/admin/ExportDataView.vue";
import SystemSettingsView from "../views/admin/SystemSettingsView.vue";
import BackupDataView from "../views/admin/BackupDataView.vue";
import ViewContactsView from "../views/admin/ViewContactsView.vue";


const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0, left: 0 }
  },

  routes: [
    {
      path: "/",
      component: CustomerLayout,
      children: [
        {
          path: "",
          name: "home",
          component: HomeView,
        },
        {
          path: "menu",
          name: "menu",
          component: MenuView,
        },
        {
          path: "menu/:id",
          name: "menu-detail",
          component: MenuDetailView,
        },
        {
          path: "cart",
          name: "cart",
          component: CartView,
        },
        {
          path: "checkout",
          name: "checkout",
          component: CheckoutView,
        },
        {
          path: "orders",
          name: "orders",
          component: MyOrdersView,
        },
        {
          path: "contact",
          name: "contact",
          component: ContactView,
        },
      ],
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/register",
      name: "register",
      component: RegisterView,
    },
    {
      path: "/forgot-password",
      name: "forgot-password",
      component: ForgotPasswordView,
    },
    {
      path: "/admin",
      redirect: "/admin/dashboard",
    },
    {
      path: "/admin/dashboard",
      name: "admin-dashboard",
      component: AdminDashboardView,
    },
    {
      path: "/admin/categories",
      name: "admin-categories",
      component: CategoryManageView,
    },
    {
      path: "/admin/menu",
      name: "admin-menu",
      component: ManageMenuView,
    },
    { path: "/admin/users", name: "admin-users", component: ManageUsersView },
    { path: "/admin/addresses", name: "admin-addresses", component: AddressManageView },
    { path: "/admin/audit-logs", name: "admin-audit-logs", component: AuditLogsView },
    { path: "/admin/tables", name: "admin-tables", component: ManageTablesView },
    { path: "/admin/orders", name: "admin-orders", component: ManageOrdersView },
    { path: "/admin/reports", name: "admin-reports", component: ViewReportsView },
    { path: "/admin/analytics", name: "admin-analytics", component: AnalyticsView },
    { path: "/admin/export", name: "admin-export", component: ExportDataView },
    { path: "/admin/settings", name: "admin-settings", component: SystemSettingsView },
    { path: "/admin/backup", name: "admin-backup", component: BackupDataView },
    { path: "/admin/contacts", name: "admin-contacts", component: ViewContactsView },
    {
      path: "/kitchen",
      component: KitchenLayout,
      children: [
        {
          path: "",
          name: "kitchen-dashboard",
          component: KitchenDashboard,
        },
        {
          path: "orders",
          name: "kitchen-orders",
          component: KitchenOrders,
        },
        {
          path: "pending",
          name: "kitchen-pending",
          component: KitchenPending,
        },
        {
          path: "preparing",
          name: "kitchen-preparing",
          component: KitchenPreparing,
        },
        {
          path: "ready",
          name: "kitchen-ready",
          component: KitchenReady,
        },
        {
          path: "history",
          name: "kitchen-history",
          component: KitchenHistory,
        },
        {
          path: "settings",
          name: "kitchen-settings",
          component: KitchenSettings,
        },
      ],
    },
    {
      path: "/cashier",
      component: CashierView,
      children: [],
    },
    {
      path: "/waiter",
      component: WaiterLayout,
      children: [
        {
          path: "",
          redirect: "/waiter/dashboard",
        },
        {
          path: "dashboard",
          name: "waiter-dashboard",
          component: WaiterDashboard,
          meta: { title: "Dashboard" },
        },
        {
          path: "tables",
          name: "waiter-tables",
          component: WaiterTables,
          meta: { title: "Tables" },
        },
        {
          path: "menu",
          name: "waiter-menu",
          component: WaiterMenu,
          meta: { title: "Menu" },
        },
        {
          path: "create-order",
          name: "waiter-create-order",
          component: WaiterCreateOrder,
          meta: { title: "Create Order" },
        },
        {
          path: "orders",
          name: "waiter-orders",
          component: WaiterOrders,
          meta: { title: "Orders" },
        },
        {
          path: "orders/:id",
          name: "waiter-order-detail",
          component: WaiterOrderDetail,
          meta: { title: "Order Details" },
        },
        {
          path: "billing/:id",
          name: "waiter-billing",
          component: WaiterBilling,
          meta: { title: "Billing" },
        },
      ],
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/login",
    },
  ],
});

function storedRoles() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const values = user?.roles || user?.authorities || user?.role || []
    const roles = (Array.isArray(values) ? values : [values])
      .map(role => String(typeof role === 'object' ? role.name || role.authority || role.role : role).toUpperCase().replace(/^ROLE_/, '').trim())
      .filter(Boolean)
    if (roles.length) return roles
  } catch {
    // Try the signed token claims if cached profile data is missing or invalid.
  }
  try {
    const token = getAuthToken()
    const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    const values = claims.role || claims.roles || claims.authorities || []
    return (Array.isArray(values) ? values : [values])
      .map(role => String(typeof role === 'object' ? role.name || role.authority || role.role : role).toUpperCase().replace(/^ROLE_/, '').trim())
      .filter(Boolean)
  } catch {
    return []
  }
}

function roleHome(roles) {
  if (roles.includes('ADMIN')) return '/admin/dashboard'
  if (roles.includes('KITCHEN_STAFF')) return '/kitchen'
  if (roles.includes('CASHIER')) return '/cashier'
  if (roles.includes('WAITER')) return '/waiter/dashboard'
  return '/'
}

router.beforeEach((to) => {
  const token = getAuthToken()
  const roles = storedRoles()
  const isAdminRoute = to.path === '/admin' || to.path.startsWith('/admin/')
  const isKitchenRoute = to.path === '/kitchen' || to.path.startsWith('/kitchen/')
  const isCashierRoute = to.path === '/cashier' || to.path.startsWith('/cashier/')
  const isWaiterRoute = to.path === '/waiter' || to.path.startsWith('/waiter/')
  const requiresSignIn = to.name === 'checkout' || isAdminRoute || isKitchenRoute || isCashierRoute || isWaiterRoute

  if (requiresSignIn && !token) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (isAdminRoute && !roles.includes('ADMIN')) return roleHome(roles)
  if (isKitchenRoute && !roles.includes('KITCHEN_STAFF') && !roles.includes('ADMIN')) return roleHome(roles)
  if (isCashierRoute && !roles.includes('CASHIER') && !roles.includes('ADMIN')) return roleHome(roles)
  if (isWaiterRoute && !roles.includes('WAITER') && !roles.includes('ADMIN')) return roleHome(roles)
  if (to.name === 'register' && token) return roleHome(roles)
  if (to.name === 'login' && token) return roleHome(roles)
  return true
});

export default router;
