import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/auth/LoginView.vue";
import RegisterView from "../views/auth/RegisterView.vue";
import CustomerLayout from "../layouts/CustomerLayout.vue";
import HomeView from "../views/customer/HomeView.vue";
import MenuView from "../views/customer/MenuView.vue";
import MenuDetailView from "../views/customer/MenuDetailView.vue";
import CartView from "../views/customer/CartView.vue";
import CheckoutView from "../views/customer/CheckoutView.vue";
import MyOrdersView from "../views/customer/MyOrdersView.vue";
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

const router = createRouter({
  history: createWebHistory(),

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

export default router;
