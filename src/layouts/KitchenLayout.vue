<script setup>
import { ref, provide, computed, onMounted, onUnmounted, watch } from "vue";
import KitchenSidebar from "../components/kitchen/KitchenSidebar.vue";
import KitchenHeader from "../components/kitchen/KitchenHeader.vue";
import { orderApi } from "../api/orderApi";
import { tableApi } from "../api/tableApi";
import { useI18n } from "../stores/i18n";

const { locale, translateWithGoogle } = useI18n();
const kitchenRoot = ref(null);
const originalText = new WeakMap();
let observer;

function shouldTranslateNode(node) {
  const text = node.textContent?.trim();
  if (!text) return false;
  return !/^[\d\s%:.,/-]+$/.test(text);
}

function captureAndTranslate(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);

  nodes.forEach(async (textNode) => {
    if (!shouldTranslateNode(textNode)) return;
    if (!originalText.has(textNode)) originalText.set(textNode, textNode.textContent);
    const original = originalText.get(textNode);

    if (locale.value === 'en') {
      if (textNode.textContent !== original) textNode.textContent = original;
      return;
    }

    const translated = await translateWithGoogle(original, 'km');
    if (locale.value === 'km' && textNode.isConnected) textNode.textContent = translated;
  });
}

function restoreEnglish(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (originalText.has(node)) node.textContent = originalText.get(node);
  }
}

onMounted(() => {
  const root = kitchenRoot.value;
  if (!root) return;
  if (locale.value === 'km') captureAndTranslate(root);
  observer = new MutationObserver((mutations) => {
    if (locale.value !== 'km') return;
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((added) => {
        if (added.nodeType === Node.TEXT_NODE) {
          if (shouldTranslateNode(added)) {
            if (!originalText.has(added)) originalText.set(added, added.textContent);
            translateWithGoogle(originalText.get(added), 'km').then((translated) => {
              if (locale.value === 'km' && added.isConnected) added.textContent = translated;
            });
          }
        } else if (added.nodeType === Node.ELEMENT_NODE) captureAndTranslate(added);
      });
    });
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
});

watch(locale, (value) => {
  if (!kitchenRoot.value) return;
  if (value === 'km') captureAndTranslate(kitchenRoot.value);
  else restoreEnglish(kitchenRoot.value);
});

onUnmounted(() => {
  observer?.disconnect();
  clearInterval(refreshTimer);
});

const orders = ref([]);
const orderError = ref("");
const orderLoading = ref(true);
const updatingOrders = ref(new Set());
let refreshTimer;

function unwrapOrders(value) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    current = current.content ?? current.items ?? current.orders ?? current.results ?? current.data;
  }
  return Array.isArray(current) ? current : [];
}

function displayStatus(value) {
  const status = String(value || "Pending").toLowerCase().replaceAll("_", " ");
  if (status.includes("prepar")) return "Preparing";
  if (status.includes("ready")) return "Ready";
  if (status.includes("complete") || status.includes("served") || status.includes("paid")) return "Completed";
  if (status.includes("cancel")) return "Cancelled";
  return "Pending";
}

function normalizeOrder(order, tableById) {
  const lines = order.items ?? order.orderItems ?? order.lines ?? [];
  const tableId = order.session?.tableId ?? order.diningSession?.tableId;
  const tableValue = order.table?.name ?? order.table?.tableNumber ?? order.tableName ?? order.tableNumber ?? tableById.get(String(tableId))?.tableNumber;
  const createdAt = order.createdAt ?? order.orderDate ?? order.date ?? order.created_at;
  const timestamp = createdAt ? new Date(createdAt) : null;
  return {
    ...order,
    apiId: order.id ?? order._id ?? order.orderNumber,
    id: String(order.orderNumber ?? order.id ?? order._id ?? "—"),
    table: tableValue == null ? "—" : String(tableValue).startsWith("T") ? String(tableValue) : `T${String(tableValue).padStart(2, "0")}`,
    customer: order.customer?.name ?? order.customerName ?? order.guest?.name ?? order.user?.name ?? "Guest",
    items: (Array.isArray(lines) ? lines : []).map((line) => {
      const item = line.menuItem ?? line.item ?? line.product ?? line;
      return {
        name: item.name ?? item.title ?? line.menuItemName ?? line.name ?? "Menu item",
        quantity: Number(line.quantity ?? line.count ?? 1),
        note: line.note ?? line.remarks ?? line.specialInstructions ?? "",
      };
    }),
    status: displayStatus(order.status),
    time: timestamp && !Number.isNaN(timestamp.getTime())
      ? timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "—",
  };
}

async function loadOrders() {
  orderLoading.value = true;
  try {
    const [response, tablesResponse] = await Promise.all([orderApi.getAll(), tableApi.getAll()]);
    const tableList = unwrapOrders(tablesResponse?.data);
    const tableById = new Map(tableList.map(table => [String(table.id ?? table._id), table]));
    orders.value = unwrapOrders(response?.data).map(order => normalizeOrder(order, tableById));
    orderError.value = "";
  } catch (error) {
    orderError.value = error.response?.data?.message || "Orders could not be loaded. Check the API connection and retry.";
  } finally {
    orderLoading.value = false;
  }
}

const counts = computed(() => ({
  all: orders.value.length,
  pending: orders.value.filter((o) => o.status === "Pending").length,
  preparing: orders.value.filter((o) => o.status === "Preparing").length,
  ready: orders.value.filter((o) => o.status === "Ready").length,
  history: orders.value.filter((o) => o.status === "Completed").length,
}));

async function updateOrderStatus(id, status) {
  const order = orders.value.find((item) => item.id === id);
  if (!order || updatingOrders.value.has(id)) return;
  updatingOrders.value = new Set(updatingOrders.value).add(id);
  orderError.value = "";
  try {
    const apiStatus = status.toLowerCase().replaceAll(" ", "_");
    await orderApi.updateStatus(order.apiId, apiStatus);
    order.status = status;
  } catch (error) {
    orderError.value = error.response?.data?.message || "Order status could not be updated. Please retry.";
  } finally {
    const next = new Set(updatingOrders.value);
    next.delete(id);
    updatingOrders.value = next;
  }
}

function completeOrder(id) {
  updateOrderStatus(id, "Completed");
}

function getOrderById(id) {
  return orders.value.find((order) => order.id === id);
}

provide("kitchenOrders", orders);
provide("kitchenCounts", counts);
provide("updateOrderStatus", updateOrderStatus);
provide("completeOrder", completeOrder);
provide("getOrderById", getOrderById);
provide("kitchenOrderError", orderError);
provide("kitchenOrderLoading", orderLoading);
provide("reloadKitchenOrders", loadOrders);

onMounted(() => {
  loadOrders();
  refreshTimer = setInterval(loadOrders, 30000);
});
</script>

<template>
  <div ref="kitchenRoot" class="kitchen-app min-h-screen bg-[#faf8f5] text-[#231915]">
    <KitchenSidebar />

    <div class="kitchen-main min-h-screen">
      <KitchenHeader />

      <main class="kitchen-content px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div v-if="orderError" class="kitchen-feedback kitchen-feedback-error" role="alert">
          <span>{{ orderError }}</span>
          <button type="button" @click="loadOrders">Retry</button>
        </div>
        <div v-else-if="orderLoading && !orders.length" class="kitchen-feedback" role="status">Loading live orders…</div>
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
.kitchen-app { font-family: 'Inter', system-ui, sans-serif; }
.kitchen-app .btn-primary,
.kitchen-app .bg-primary { background-color: #c2410c !important; border-color: #c2410c !important; }
.kitchen-app .btn-outline-primary { color: #c2410c !important; border-color: #c2410c !important; }
.kitchen-app .text-primary,
.kitchen-app .text-primary-emphasis { color: #c2410c !important; }
.kitchen-app [class~="text-blue-600"],
.kitchen-app [class~="text-blue-700"] { color: #c2410c !important; }
.kitchen-app [class~="hover:bg-blue-50/40"]:hover { background-color: #fff8f2 !important; }
.kitchen-app .bg-primary-subtle { background-color: #fff1e8 !important; }
.kitchen-app .card { border: 1px solid #e8dfd6 !important; border-radius: 1rem !important; box-shadow: 0 8px 30px rgba(35,25,21,.05) !important; }
.kitchen-app [class~="bg-white"][class~="rounded-xl"] { border: 1px solid #e8dfd6; border-radius: 1rem !important; box-shadow: 0 3px 14px rgba(35,25,21,.045); }
.kitchen-app .form-control,
.kitchen-app .form-select { border-color: #ded5cc; border-radius: .75rem; }
.kitchen-app .form-control:focus,
.kitchen-app .form-select:focus { border-color: #c2410c; box-shadow: 0 0 0 .25rem rgba(194,65,12,.12); }
.kitchen-app .progress-bar { background-color: #c2410c !important; }
.kitchen-feedback { margin: 0 0 1rem; padding: .85rem 1rem; border: 1px solid #e8dfd6; border-radius: .9rem; background: #fff; color: #786a61; font-size: .875rem; }
.kitchen-feedback-error { display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-color: #f1c9bf; background: #fff5f0; color: #8a452d; }
.kitchen-feedback button { flex: none; padding: .4rem .7rem; border: 1px solid #e3c2b4; border-radius: .6rem; background: white; color: #8a452d; font-weight: 600; }
.kitchen-main { min-height: 100vh; }
.kitchen-content { max-width: 1680px; margin-inline: auto; }
@media (min-width: 768px) { .kitchen-main { margin-left: 13.75rem; } }
</style>
