<script setup>
import { ref, computed } from "vue";
import { RouterLink } from "vue-router";
import WaiterMenuCard from "../../components/waiter/WaiterMenuCard.vue";

const search = ref("");
const category = ref("All");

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

const filteredProducts = computed(() =>
  products.value.filter(
    (p) =>
      (category.value === "All" || p.category === category.value) &&
      p.name.toLowerCase().includes(search.value.toLowerCase()),
  ),
);

function addToCart(product) {
  const cart = JSON.parse(localStorage.getItem("waiter_cart") || "[]");
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem("waiter_cart", JSON.stringify(cart));
  alert(`${product.name} added to cart`);
}
</script>

<template>
  <div>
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

    <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
