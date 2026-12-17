<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, RouterLink } from "vue-router";
import WaiterMenuCard from "../../components/waiter/WaiterMenuCard.vue";
import WaiterCart from "../../components/waiter/WaiterCart.vue";

const router = useRouter();

const selectedTable = ref(null);
const cart = ref([]);
const search = ref("");
const category = ref("All");
const customer = ref("Walk-in Customer");
const notes = ref("");

const tables = ref([]);
const products = ref([
  {
    id: 1,
    name: "Cheese Burger",
    category: "Food",
    price: 8.5,
    available: true,
    image: "https://i.pinimg.com/736x/12/19/2b/12192b9312b0e6f39b3c038638dff455.jpg",
  },
  {
    id: 2,
    name: "Margherita Pizza",
    category: "Food",
    price: 12,
    available: true,
    image: "https://i.pinimg.com/736x/cf/63/7d/cf637da6ea699845769cc6c26ac8935b.jpg",
  },
  {
    id: 3,
    name: "Fried Chicken",
    category: "Food",
    price: 9,
    available: true,
    image: "https://i.pinimg.com/1200x/77/a5/9f/77a59fbdefff59e775c80a5d961cc2e3.jpg",
  },
  {
    id: 4,
    name: "Orange Juice",
    category: "Drinks",
    price: 3.5,
    available: true,
    image: "https://i.pinimg.com/1200x/74/f3/26/74f3264af9804ca20f427d95b7e74305.jpg",
  },
  {
    id: 5,
    name: "Iced Coffee",
    category: "Drinks",
    price: 4,
    available: true,
    image: "https://i.pinimg.com/736x/9e/b4/26/9eb4266ffbf1a31e65852fc0d5408814.jpg",
  },
  {
    id: 6,
    name: "Chocolate Cake",
    category: "Desserts",
    price: 5,
    available: true,
    image: "https://i.pinimg.com/736x/69/eb/4b/69eb4b5e2526e27fb6ae7e84147de0b1.jpg",
  },
]);

const categories = ["All", "Food", "Drinks", "Desserts"];

onMounted(() => {
  tables.value = JSON.parse(
    localStorage.getItem("waiter_tables") || "null",
  ) || [
    { id: 1, name: "Table 01", capacity: 4, status: "Available" },
    { id: 2, name: "Table 02", capacity: 2, status: "Available" },
    { id: 3, name: "Table 03", capacity: 6, status: "Available" },
    { id: 4, name: "Table 04", capacity: 4, status: "Available" },
    { id: 5, name: "Table 05", capacity: 4, status: "Available" },
    { id: 6, name: "Table 06", capacity: 8, status: "Available" },
  ];

  localStorage.setItem("waiter_tables", JSON.stringify(tables.value));

  const tableId = JSON.parse(
    localStorage.getItem("waiter_selected_table") || "null",
  );

  selectedTable.value = tables.value.find((t) => t.id === tableId) || null;

  cart.value = JSON.parse(localStorage.getItem("waiter_cart") || "[]");
});

const filteredProducts = computed(() =>
  products.value.filter(
    (p) =>
      (category.value === "All" || p.category === category.value) &&
      p.name.toLowerCase().includes(search.value.toLowerCase()),
  ),
);

const subtotal = computed(() =>
  cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0),
);

const tax = computed(() => subtotal.value * 0.1);
const total = computed(() => subtotal.value + tax.value);

function saveCart() {
  localStorage.setItem("waiter_cart", JSON.stringify(cart.value));
}

function addToCart(product) {
  if (!selectedTable.value) {
    alert("Please select a table first.");
    return;
  }

  const existing = cart.value.find((i) => i.id === product.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.value.push({ ...product, quantity: 1 });
  }

  saveCart();
}

function increaseQuantity(id) {
  const item = cart.value.find((i) => i.id === id);
  if (item) item.quantity++;
  saveCart();
}

function decreaseQuantity(id) {
  const item = cart.value.find((i) => i.id === id);
  if (!item) return;

  if (item.quantity > 1) {
    item.quantity--;
  } else {
    cart.value = cart.value.filter((i) => i.id !== id);
  }

  saveCart();
}

function removeFromCart(id) {
  cart.value = cart.value.filter((i) => i.id !== id);
  saveCart();
}

function placeOrder() {
  if (!selectedTable.value) {
    alert("Please select a table.");
    return;
  }

  if (!cart.value.length) {
    alert("Please add products to your cart.");
    return;
  }
  const currentTables = JSON.parse(
    localStorage.getItem("waiter_tables") || "[]",
  );

  const table = currentTables.find((t) => t.id === selectedTable.value.id);

  if (!table || table.status !== "Available") {
    alert("This table is no longer available.");
    return;
  }

  const orders = JSON.parse(localStorage.getItem("waiter_orders") || "[]");

  const order = {
    id: "ORD" + Date.now(),
    tableId: table.id,
    table: table.name,
    customer: customer.value.trim() || "Walk-in Customer",
    items: cart.value.map((item) => ({ ...item })),
    itemCount: cart.value.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: subtotal.value,
    tax: tax.value,
    total: total.value,
    notes: notes.value,
    status: "Pending",
    paymentStatus: "Unpaid",
    paymentMethod: null,
    createdAt: new Date().toISOString(),
  };

  orders.unshift(order);
  table.status = "Occupied";

  localStorage.setItem("waiter_orders", JSON.stringify(orders));
  localStorage.setItem("waiter_tables", JSON.stringify(currentTables));
  localStorage.removeItem("waiter_cart");
  localStorage.removeItem("waiter_selected_table");

  router.push(`/waiter/orders/${order.id}`);
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Create Order</h1>
      <p class="text-sm text-gray-500">
        Select food and create a customer order.
      </p>
    </div>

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
