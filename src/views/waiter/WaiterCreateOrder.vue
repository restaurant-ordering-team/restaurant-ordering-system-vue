<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import WaiterMenuCard from "../../components/waiter/WaiterMenuCard.vue";
import WaiterCart from "../../components/waiter/WaiterCart.vue";
import { menuItemApi } from "../../api/menuItemApi";
import { orderApi } from "../../api/orderApi";
import { tableApi } from "../../api/tableApi";
import { useCurrentUser } from "../../composables/useCurrentUser";

const router = useRouter();
const route = useRoute();
const { user, loadCurrentUser } = useCurrentUser();
const selectedTable = ref(null);
const activeSessionId = ref(String(route.query.sessionId || localStorage.getItem("waiter_selected_session") || ""));
const cart = ref([]);
const search = ref("");
const category = ref("All");
const customer = ref("Walk-in Customer");
const notes = ref("");
const tables = ref([]);
const products = ref([]);
const loading = ref(false);
const submitting = ref(false);
const error = ref("");

function unwrapList(value, keys = ["content", "items", "data", "results"]) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    const key = keys.find((candidate) => Object.hasOwn(current, candidate));
    if (!key) return [];
    current = current[key];
  }
  return Array.isArray(current) ? current : [];
}

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem("waiter_cart") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

async function loadWorkspace() {
  loading.value = true;
  error.value = "";
  try {
    await loadCurrentUser();
    const [tableResponse, menuResponse] = await Promise.all([tableApi.getAll(), menuItemApi.getAll()]);
    tables.value = unwrapList(tableResponse.data, ["content", "tables", "items", "data", "results"]).map((table) => ({
      id: table.id ?? table._id,
      tableNumber: Number(table.tableNumber ?? table.id),
      name: `Table ${String(table.tableNumber ?? table.id).padStart(2, "0")}`,
      capacity: Number(table.seats ?? table.capacity ?? 0),
      status: String(table.status || "AVAILABLE").toUpperCase() === "OCCUPIED" ? "Occupied" : "Available",
    }));
    products.value = unwrapList(menuResponse.data, ["content", "menuItems", "items", "data", "results"])
      .filter((item) => item.isAvailable !== false)
      .map((item) => ({
        id: item.id ?? item._id,
        name: item.name || "Menu item",
        category: item.categoryName || item.category?.name || "Menu",
        price: Number(item.price || 0),
        available: item.isAvailable !== false,
        image: item.imageUrl || item.images?.find((image) => image.primary)?.url || "",
      }));
    const selectedId = localStorage.getItem("waiter_selected_table");
    selectedTable.value = tables.value.find((table) => String(table.id) === String(selectedId)) || null;
    if (selectedTable.value) {
      try {
        const { data } = await tableApi.getSessions({ tableId: Number(selectedTable.value.id) });
        const sessions = unwrapList(data, ["content", "sessions", "items", "data", "results"]);
        const activeSession = sessions.find((session) => String(session.status).toUpperCase() === "OPEN");
        if (activeSession?.id != null) activeSessionId.value = String(activeSession.id);
      } catch {
        // Keep the session ID passed from the table screen when refresh is unavailable.
      }
    }
    cart.value = readCart();
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not load the live menu and tables. Please retry.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadWorkspace);

const categories = computed(() => ["All", ...new Set(products.value.map((product) => product.category).filter(Boolean))]);
const filteredProducts = computed(() => products.value.filter((product) =>
  (category.value === "All" || product.category === category.value) &&
  product.name.toLowerCase().includes(search.value.toLowerCase())
));
const subtotal = computed(() => cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0));
const tax = computed(() => 0);
const total = computed(() => subtotal.value);

function saveCart() {
  localStorage.setItem("waiter_cart", JSON.stringify(cart.value));
}

function addToCart(product) {
  error.value = "";
  if (!selectedTable.value) {
    error.value = "Select an available table before adding items.";
    return;
  }
  const existing = cart.value.find((item) => String(item.id) === String(product.id));
  if (existing) existing.quantity += 1;
  else cart.value.push({ ...product, quantity: 1 });
  saveCart();
}

function increaseQuantity(id) {
  const item = cart.value.find((entry) => String(entry.id) === String(id));
  if (item) item.quantity += 1;
  saveCart();
}

function decreaseQuantity(id) {
  const item = cart.value.find((entry) => String(entry.id) === String(id));
  if (!item) return;
  if (item.quantity > 1) item.quantity -= 1;
  else cart.value = cart.value.filter((entry) => String(entry.id) !== String(id));
  saveCart();
}

function removeFromCart(id) {
  cart.value = cart.value.filter((entry) => String(entry.id) !== String(id));
  saveCart();
}

async function placeOrder() {
  error.value = "";
  if (!selectedTable.value || !cart.value.length) {
    error.value = !selectedTable.value ? "Select an available table first." : "Add at least one item to this order.";
    return;
  }
  if (!user.value?.id) {
    error.value = "Your staff profile could not be loaded. Sign out and sign in again.";
    return;
  }
  submitting.value = true;
  try {
    const { data: sessionsData } = await tableApi.getSessions({ tableId: Number(selectedTable.value.id) });
    const sessions = unwrapList(sessionsData, ["content", "sessions", "items", "data", "results"]);
    let session = sessions.find((entry) => String(entry.status).toUpperCase() === "OPEN");
    if (!session) {
      const { data } = await tableApi.openSession({
        tableId: Number(selectedTable.value.id),
        openedBy: Number(user.value.id),
        guestCount: 1,
      });
      session = data?.session || data;
    }
    const sessionId = session.id ?? session.sessionId;
    if (sessionId == null) throw new Error("The active session ID was missing. Refresh the table and try again.");
    activeSessionId.value = String(sessionId);
    localStorage.setItem("waiter_selected_session", String(sessionId));
    const remarks = [`Customer: ${customer.value.trim() || "Walk-in Customer"}`, notes.value.trim()].filter(Boolean).join(" · ").slice(0, 255);
    const { data } = await orderApi.create({
      sessionId: Number(sessionId),
      remarks,
      items: cart.value.map((item) => ({ menuItemId: Number(item.id), quantity: Number(item.quantity) })),
    });
    const order = data?.order || data;
    const id = order?.id ?? order?._id;
    if (id == null) throw new Error("The API created an order but did not return its ID.");
    localStorage.removeItem("waiter_cart");
    localStorage.removeItem("waiter_selected_table");
    localStorage.removeItem("waiter_selected_session");
    router.push(`/waiter/orders/${id}`);
  } catch (requestError) {
    error.value = requestError.response?.data?.message || requestError.message || "Could not place this order. Please retry.";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Create Order</h1>
      <p class="text-sm text-gray-500">
        Select food and create a customer order.
      </p>
      <p v-if="activeSessionId && selectedTable" class="mt-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        Session <strong>#{{ activeSessionId }}</strong> is open for Table <strong>#{{ selectedTable.tableNumber }}</strong>. Guests can order from their phone using the table number.
      </p>
    </div>

    <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="loading" role="status" class="mb-5 text-sm text-gray-500">Loading live menu and tables…</p>

    <div class="mb-6 rounded-2xl bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-bold">Select Table</h2>

      <select
        :value="selectedTable?.id || ''"
        @change="
          selectedTable =
            tables.find((t) => t.id === Number($event.target.value)) || null
        "
        class="w-full rounded-xl border px-4 py-3"
      >
        <option value="">Choose available table</option>

        <option
          v-for="table in tables.filter(
            (t) => t.status === 'Available' || t.id === selectedTable?.id,
          )"
          :key="table.id"
          :value="table.id"
        >
          {{ table.name }} - {{ table.capacity }} Seats
        </option>
      </select>
    </div>

    <div class="grid items-start gap-6 xl:grid-cols-3">
      <div class="xl:col-span-2">
        <div class="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            v-model="search"
            placeholder="Search food..."
            class="flex-1 rounded-xl border bg-white px-4 py-3"
          />

          <select
            v-model="category"
            class="rounded-xl border bg-white px-4 py-3"
          >
            <option v-for="item in categories" :key="item">
              {{ item }}
            </option>
          </select>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <WaiterMenuCard
            v-for="product in filteredProducts"
            :key="product.id"
            :product="product"
            @add="addToCart"
          />
        </div>
      </div>

      <div class="space-y-4">
        <div class="rounded-2xl bg-white p-5 shadow-sm">
          <h2 class="mb-3 font-bold">Customer Information</h2>

          <input
            v-model="customer"
            placeholder="Customer name"
            class="w-full rounded-xl border px-3 py-3"
          />

          <textarea
            v-model="notes"
            placeholder="Order notes..."
            rows="3"
            class="mt-3 w-full rounded-xl border px-3 py-3"
          ></textarea>
        </div>

        <WaiterCart
          :items="cart"
          :subtotal="subtotal"
          :tax="tax"
          :total="total"
          @increase="increaseQuantity"
          @decrease="decreaseQuantity"
          @remove="removeFromCart"
          @checkout="placeOrder"
        />
      </div>
    </div>
  </div>
</template>
