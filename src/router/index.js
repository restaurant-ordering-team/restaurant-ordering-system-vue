import { createRouter, createWebHistory } from "vue-router";
import { getAuthToken } from '../api/tokenStorage'
// Load each workspace only when a guest or staff member visits it. This keeps
// the public menu quick to open without downloading every admin screen first.
const LoginView = () => import("../views/auth/LoginView.vue");
const RegisterView = () => import("../views/auth/RegisterView.vue");
const ForgotPasswordView = () => import("../views/auth/forgotpassword.vue");
const CustomerLayout = () => import("../layouts/CustomerLayout.vue");
const HomeView = () => import("../views/customer/HomeView.vue");
const MenuView = () => import("../views/customer/MenuView.vue");
const MenuDetailView = () => import("../views/customer/MenuDetailView.vue");
const CartView = () => import("../views/customer/CartView.vue");
const CheckoutView = () => import("../views/customer/CheckoutView.vue");
const MyOrdersView = () => import("../views/customer/MyOrdersView.vue");
const ContactView = () => import("../views/customer/ContactView.vue");
const KitchenLayout = () => import("../layouts/KitchenLayout.vue");
const KitchenDashboard = () => import("../views/kitchen/KitchenDashboard.vue");
const KitchenOrders = () => import("../views/kitchen/KitchenOrders.vue");
const KitchenPending = () => import("../views/kitchen/KitchenPending.vue");
const KitchenPreparing = () => import("../views/kitchen/KitchenPreparing.vue");
const KitchenReady = () => import("../views/kitchen/KitchenReady.vue");
const KitchenHistory = () => import("../views/kitchen/KitchenHistory.vue");
const KitchenSettings = () => import("../views/kitchen/KitchenSettings.vue");

const WaiterLayout = () => import("../layouts/WaiterLayout.vue");
const WaiterDashboard = () => import("../views/waiter/WaiterDashboard.vue");
const WaiterTables = () => import("../views/waiter/WaiterTables.vue");
const WaiterMenu = () => import("../views/waiter/WaiterMenu.vue");
const WaiterCreateOrder = () => import("../views/waiter/WaiterCreateOrder.vue");
const WaiterOrders = () => import("../views/waiter/WaiterOrders.vue");
const WaiterOrderDetail = () => import("../views/waiter/WaiterOrderDetail.vue");
const WaiterBilling = () => import("../views/waiter/WaiterBilling.vue");
const CashierView = () => import("../views/cashier/CashierView.vue");

const AdminDashboardView = () => import("../views/admin/DashboardView.vue");
const AddressManageView = () => import("../views/admin/AddressManageView.vue");
const AuditLogsView = () => import("../views/admin/AuditLogsView.vue");
const CategoryManageView = () => import("../views/admin/CategoryManageView.vue");
const ManageMenuView = () => import("../views/admin/ManageMenuView.vue");
const ManageUsersView = () => import("../views/admin/ManageUsersView.vue");
const ManageTablesView = () => import("../views/admin/ManageTablesView.vue");
const ManageOrdersView = () => import("../views/admin/ManageOrdersView.vue");
const ViewReportsView = () => import("../views/admin/ViewReportsView.vue");
const AnalyticsView = () => import("../views/admin/AnalyticsView.vue");
const ExportDataView = () => import("../views/admin/ExportDataView.vue");
const SystemSettingsView = () => import("../views/admin/SystemSettingsView.vue");
const BackupDataView = () => import("../views/admin/BackupDataView.vue");
const ViewContactsView = () => import("../views/admin/ViewContactsView.vue");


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
  const isStaff = roles.some(role => ['ADMIN', 'WAITER', 'KITCHEN_STAFF', 'CASHIER'].includes(role))
  if (to.name === 'login' && token && isStaff) return roleHome(roles)
  return true
});

export default router;
