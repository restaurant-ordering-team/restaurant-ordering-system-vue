<script setup>
import { ref, computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import WaiterMenuCard from "../../components/waiter/WaiterMenuCard.vue";
import { menuItemApi } from "../../api/menuItemApi";
import { menuItemImage } from "../../utils/menuItemImage";

const search = ref("");
const category = ref("All");

const products = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");

function unwrapList(value) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    current = current.content ?? current.menuItems ?? current.items ?? current.data ?? current.results;
  }
  return Array.isArray(current) ? current : [];
}

async function loadMenu() {
  loading.value = true;
  error.value = "";
  try {
    const { data } = await menuItemApi.getAll();
    products.value = unwrapList(data).filter((item) => item.isAvailable !== false).map((item) => ({
      id: item.id ?? item._id,
      name: item.name || "Menu item",
      category: item.categoryName || item.category?.name || "Menu",
      price: Number(item.price || 0),
      available: item.isAvailable !== false,
      image: menuItemImage(item),
    }));
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not load the live menu.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadMenu);
const categories = computed(() => ["All", ...new Set(products.value.map((product) => product.category).filter(Boolean))]);

const filteredProducts = computed(() =>
  products.value.filter(
    (p) =>
      (category.value === "All" || p.category === category.value) &&
      p.name.toLowerCase().includes(search.value.toLowerCase()),
  ),
);

function addToCart(product) {
  let cart = [];
  try { const saved = JSON.parse(localStorage.getItem("waiter_cart") || "[]"); cart = Array.isArray(saved) ? saved : []; } catch { cart = []; }
  const existing = cart.find((item) => String(item.id) === String(product.id));

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem("waiter_cart", JSON.stringify(cart));
  notice.value = `${product.name} added to the order.`;
  error.value = "";
}
</script>

<template>
  <div>
    <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="notice" role="status" class="mb-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">{{ notice }}</p>
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Food & Drinks</h1>
        <p class="text-sm text-gray-500">Browse restaurant menu.</p>
      </div>

      <RouterLink
        to="/waiter/create-order"
        class="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
      >
        View Cart
      </RouterLink>
    </div>

    <input
      v-model="search"
      placeholder="Search food and drinks..."
      class="mb-5 w-full rounded-xl border bg-white px-4 py-3"
    />

    <div class="mb-6 flex flex-wrap gap-2">
      <button
        v-for="item in categories"
        :key="item"
        @click="category = item"
        :class="[
          'rounded-xl px-5 py-2 text-sm font-semibold',
          category === item
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-600',
        ]"
      >
        {{ item }}
      </button>
    </div>

    <p v-if="loading" role="status" class="py-10 text-center text-gray-500">Loading menu…</p>
    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <WaiterMenuCard
        v-for="product in filteredProducts"
        :key="product.id"
        :product="product"
        @add="addToCart"
      />
    </div>

    <p v-if="!filteredProducts.length" class="py-10 text-center text-gray-400">
      No products found.
    </p>
  </div>
</template>
