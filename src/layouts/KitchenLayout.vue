<script setup>
import { ref, provide, computed, onMounted, onUnmounted, watch } from "vue";
import KitchenSidebar from "../components/kitchen/KitchenSidebar.vue";
import KitchenHeader from "../components/kitchen/KitchenHeader.vue";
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

onUnmounted(() => observer?.disconnect());

const orders = ref([
  {
    id: "ORD-001",
    table: "T01",
    customer: "Customer 01",
    items: [
      { name: "Pizza", quantity: 2, note: "No onions" },
      { name: "Coca-Cola", quantity: 2, note: "" },
    ],
    status: "Pending",
    time: "10:30 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-002",
    table: "T02",
    customer: "Customer 02",
    items: [{ name: "Burger", quantity: 1, note: "Extra cheese" }],
    status: "Preparing",
    time: "10:35 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-003",
    table: "T03",
    customer: "Customer 03",
    items: [
      { name: "Pasta", quantity: 2, note: "" },
      { name: "Orange Juice", quantity: 1, note: "" },
    ],
    status: "Ready",
    time: "10:40 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-004",
    table: "T04",
    customer: "Customer 04",
    items: [{ name: "Grilled Meat", quantity: 2, note: "Less spicy" }],
    status: "Pending",
    time: "10:45 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-005",
    table: "T05",
    customer: "Customer 05",
    items: [{ name: "Salad", quantity: 1, note: "" }],
    status: "Preparing",
    time: "10:50 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-006",
    table: "T06",
    customer: "Customer 06",
    items: [{ name: "Fried Chicken", quantity: 3, note: "" }],
    status: "Pending",
    time: "10:55 AM",
    date: "2026-12-11",
  },
]);

const counts = computed(() => ({
  all: orders.value.length,
  pending: orders.value.filter((o) => o.status === "Pending").length,
  preparing: orders.value.filter((o) => o.status === "Preparing").length,
  ready: orders.value.filter((o) => o.status === "Ready").length,
  history: orders.value.filter((o) => o.status === "Completed").length,
}));

function updateOrderStatus(id, status) {
  const order = orders.value.find((item) => item.id === id);

  if (order) {
    order.status = status;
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
</script>

<template>
  <div ref="kitchenRoot" class="kitchen-app min-h-screen bg-[#f7f4f1] text-[#231915]">
    <KitchenSidebar />

    <div class="kitchen-main min-h-screen">
      <KitchenHeader />

      <main class="kitchen-content px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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
.kitchen-app .bg-primary-subtle { background-color: #fff1e8 !important; }
.kitchen-app .card { border: 1px solid #e8dfd6 !important; border-radius: 1rem !important; box-shadow: 0 8px 30px rgba(35,25,21,.05) !important; }
.kitchen-app .form-control,
.kitchen-app .form-select { border-color: #ded5cc; border-radius: .75rem; }
.kitchen-app .form-control:focus,
.kitchen-app .form-select:focus { border-color: #c2410c; box-shadow: 0 0 0 .25rem rgba(194,65,12,.12); }
.kitchen-app .progress-bar { background-color: #c2410c !important; }
.kitchen-main { min-height: 100vh; }
.kitchen-content { max-width: 1680px; margin-inline: auto; }
@media (min-width: 768px) { .kitchen-main { margin-left: 15.5rem; } }
</style>
