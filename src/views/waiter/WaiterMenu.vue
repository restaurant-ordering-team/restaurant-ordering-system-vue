<script setup>
import { ref, computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { AlertCircle, RefreshCw, Search, Sparkles, X } from "lucide-vue-next";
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
      description: item.description || "",
      price: Number(item.price || 0),
      available: item.isAvailable !== false,
      preparationTime: item.preparationTime || item.prepTime || null,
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
const categoryCounts = computed(() => products.value.reduce((counts, product) => {
  counts.All = (counts.All || 0) + 1;
  counts[product.category] = (counts[product.category] || 0) + 1;
  return counts;
}, {}));

const filteredProducts = computed(() =>
  products.value.filter(
    (p) =>
      (category.value === "All" || p.category.toLowerCase() === category.value.toLowerCase()) &&
      `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
);

function clearFilters() {
  search.value = "";
  category.value = "All";
}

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
  <section class="w-full space-y-7">
    <p v-if="error" role="alert" class="flex items-center gap-2 rounded-2xl border border-[#ecd5ca] bg-[#fff5f0] px-4 py-3 text-sm text-[#8a452d]"><AlertCircle :size="16" />{{ error }}</p>
    <p v-if="notice" role="status" class="rounded-xl border border-[#cce6d5] bg-[#f0faf3] p-3 text-sm text-[#247a52]">{{ notice }}</p>
    <div class="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div class="max-w-2xl space-y-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]"><Sparkles :size="14" /> Waiter menu</span>
        <h1 class="text-3xl font-bold tracking-tight text-[#231915] sm:text-4xl">Food &amp; Drinks<span class="text-[#ea580c]">.</span></h1>
        <p class="text-sm leading-relaxed text-[#6b7266]">Browse the menu and add items directly to the current order.</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" :disabled="loading" @click="loadMenu" class="inline-flex items-center gap-2 rounded-xl border border-[#fed7aa] bg-[#fffcfa] px-4 py-2.5 text-xs font-semibold text-[#c2410c] transition hover:bg-[#fff5ee] disabled:opacity-60">
          <RefreshCw :size="14" :class="{ 'animate-spin': loading }" /> Refresh
        </button>
        <RouterLink to="/waiter/create-order" class="rounded-xl bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9a3412]">View order</RouterLink>
      </div>
    </div>

    <div class="flex flex-col gap-4 rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-3 shadow-xs sm:p-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex gap-2 overflow-x-auto pb-1 lg:pb-0" aria-label="Filter menu by category">
      <button
        v-for="item in categories"
        :key="item"
        @click="category = item"
        :class="[
          'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition',
          category === item
            ? 'border-[#c2410c] bg-[#c2410c] text-white shadow-sm'
            : 'border-[#dce1d5] bg-[#faf7f4] text-[#555e4f] hover:border-[#fb923c] hover:bg-[#eef2e9]',
        ]"
      >
        {{ item }}
        <span class="rounded-full px-1.5 py-0.5 text-[10px]" :class="category === item ? 'bg-white/20' : 'bg-[#e9eee3] text-[#c2410c]'">{{ categoryCounts[item] || 0 }}</span>
      </button>
      </div>
      <div class="relative w-full shrink-0 lg:w-72">
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858d7f]" />
        <input v-model="search" type="search" placeholder="Search dishes or categories…" aria-label="Search menu" class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] py-2.5 pl-10 pr-9 text-sm text-[#231915] placeholder:text-[#92988c] outline-none transition focus:border-[#c2410c] focus:bg-white focus:ring-4 focus:ring-[#c2410c]/15" />
        <button v-if="search" type="button" aria-label="Clear search" @click="search = ''" class="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-[#7c8376] hover:bg-[#edf1e8]"><X :size="14" /></button>
      </div>
    </div>

    <div v-if="loading && !products.length" role="status" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="n in 8" :key="n" class="animate-pulse overflow-hidden rounded-2xl border border-[#e7e8df] bg-[#fffcfa]"><div class="aspect-[4/3] bg-[#e9ece3]" /><div class="space-y-3 p-5"><div class="h-3 w-20 rounded bg-[#e9ece3]" /><div class="h-5 w-3/4 rounded bg-[#e8ddd2]" /><div class="h-3 w-full rounded bg-[#eff1eb]" /><div class="h-8 w-20 rounded-lg bg-[#e8ddd2]" /></div></div>
    </div>
    <template v-else-if="filteredProducts.length">
      <div class="flex items-center justify-between text-xs font-medium text-[#707869]"><span>Showing <strong class="text-[#231915]">{{ filteredProducts.length }}</strong> {{ filteredProducts.length === 1 ? 'dish' : 'dishes' }}<template v-if="category !== 'All'"> in <strong class="text-[#231915]">{{ category }}</strong></template></span><button v-if="search || category !== 'All'" type="button" class="inline-flex items-center gap-1 font-semibold text-[#c2410c] hover:underline" @click="clearFilters"><X :size="13" /> Reset filters</button></div>
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <WaiterMenuCard
        v-for="product in filteredProducts"
        :key="product.id"
        :product="product"
        @add="addToCart"
      />
    </div>
    </template>
    <div v-else class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-16 text-center"><div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]"><Search :size="24" /></div><h2 class="text-xl font-bold text-[#231915]">No dishes found</h2><p class="mt-2 text-sm text-[#6f756a]">Try another search or clear your filters.</p><button v-if="search || category !== 'All'" type="button" class="mt-5 rounded-xl border border-[#e2cfc0] bg-white px-5 py-2.5 text-sm font-semibold text-[#9a3412] hover:bg-[#fff5ee]" @click="clearFilters">Clear filters</button></div>
  </section>
</template>
