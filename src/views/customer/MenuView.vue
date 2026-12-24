<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  AlertCircle,
  CakeSlice,
  Coffee,
  CupSoda,
  Flame,
  Pizza,
  RefreshCw,
  Salad,
  Search,
  Soup,
  Sparkles,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-vue-next'
import MenuCard from '../../components/menu/MenuCard.vue'
import { menuItems, categories, menuLoading, menuError, loadMenu } from '../../stores/menu'
import { useI18n } from '../../stores/i18n'

const { t, tr } = useI18n()
const selected = ref('All')
const search = ref('')

const categoryName = (category) => {
  if (typeof category === 'string') return category.trim()
  return String(category?.name || '').trim()
}

const getCategoryIcon = (name = '') => {
  const n = name.toLowerCase()
  if (n === 'all') return UtensilsCrossed
  if (n.includes('appet') || n.includes('start') || n.includes('salad')) return Salad
  if (n.includes('soup') || n.includes('ramen') || n.includes('bowl')) return Soup
  if (n.includes('drink') || n.includes('bever') || n.includes('juice') || n.includes('bar')) return CupSoda
  if (n.includes('coffee') || n.includes('tea') || n.includes('cafe')) return Coffee
  if (n.includes('dessert') || n.includes('sweet') || n.includes('cake') || n.includes('pastry')) return CakeSlice
  if (n.includes('pizza') || n.includes('pasta') || n.includes('italian')) return Pizza
  if (n.includes('grill') || n.includes('steak') || n.includes('main') || n.includes('entree') || n.includes('bbq')) return Flame
  return Utensils
}

const availableItems = computed(() =>
  menuItems.value.filter((item) => item.available !== false && item.isAvailable !== false)
)

const categoryTabs = computed(() => {
  const seen = new Set()
  const list = []
  categories.value.forEach((cat) => {
    const name = categoryName(cat)
    if (name && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase())
      list.push(name)
    }
  })
  availableItems.value.forEach((item) => {
    const name = categoryName(item.category || item.categoryName)
    if (name && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase())
      list.push(name)
    }
  })
  return ['All', ...list]
})

const categoryCounts = computed(() => {
  const counts = { All: availableItems.value.length }
  availableItems.value.forEach((item) => {
    const name = categoryName(item.category || item.categoryName)
    if (name) counts[name] = (counts[name] || 0) + 1
  })
  return counts
})

const visibleItems = computed(() =>
  availableItems.value.filter((item) => {
    const category = categoryName(item.category || item.categoryName)
    const matchesCategory =
      selected.value === 'All' || category.toLowerCase() === selected.value.toLowerCase()
    const query = search.value.trim().toLowerCase()
    const matchesSearch =
      !query || `${item.name || ''} ${item.description || ''} ${category}`.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })
)

function clearFilters() {
  search.value = ''
  selected.value = 'All'
}

onMounted(loadMenu)
</script>

<template>
  <section class="w-full space-y-8">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div class="max-w-2xl space-y-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
          <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
          {{ t('menu.eyebrow') }}
        </span>
        <h1 class="font-display text-4xl sm:text-5xl font-bold text-[#1f1612]">
          {{ t('menu.title') }}<span class="text-[#ea580c]">.</span>
        </h1>
        <p class="text-sm sm:text-base leading-relaxed text-[#6b7266]">
          {{ t('menu.desc') }}
        </p>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 self-start md:self-auto rounded-xl border border-[#fed7aa] bg-[#fffcfa] px-4 py-2.5 text-xs font-semibold text-[#c2410c] transition-colors hover:border-[#fb923c] hover:bg-[#fff5ee] disabled:opacity-60 cursor-pointer"
        :disabled="menuLoading"
        @click="loadMenu"
      >
        <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': menuLoading }" />
        {{ menuLoading ? t('home.syncing') : t('menu.refreshMenu') }}
      </button>
    </div>

    <div
      v-if="menuError"
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#ecd5ca] bg-[#fff5f0] px-4 py-3 text-sm text-[#8a452d]"
      role="alert"
    >
      <div class="flex items-center gap-2.5">
        <AlertCircle class="h-4 w-4 shrink-0 text-[#b45a3c]" />
        <span>{{ tr(menuError) }}</span>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#e3c2b4] bg-white px-3 py-1.5 text-xs font-semibold text-[#8a452d] hover:bg-[#fdf1eb] cursor-pointer"
        @click="loadMenu"
      >
        <RefreshCw class="h-3 w-3" />
        {{ t('menu.tryAgain') }}
      </button>
    </div>

    <div
      class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-3 sm:p-4 shadow-xs"
      aria-label="Filter menu"
    >
      <div class="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
        <button
          v-for="name in categoryTabs"
          :key="name"
          type="button"
          class="inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
          :class="
            selected === name
              ? 'border-[#c2410c] bg-[#c2410c] text-white shadow-xs'
              : 'border-[#dce1d5] bg-[#faf7f4] text-[#555e4f] hover:border-[#fb923c] hover:bg-[#eef2e9]'
          "
          @click="selected = name"
        >
          <component :is="getCategoryIcon(name)" class="h-3.5 w-3.5" />
          <span>{{ name === 'All' ? t('home.all') : tr(name) }}</span>
          <span
            class="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
            :class="selected === name ? 'bg-white/20 text-white' : 'bg-[#e9eee3] text-[#c2410c]'"
          >
            {{ categoryCounts[name] || 0 }}
          </span>
        </button>
      </div>

      <div class="relative w-full lg:w-72 shrink-0">
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858d7f]" />
        <input
          v-model="search"
          type="search"
          :placeholder="t('menu.searchPlaceholder')"
          :aria-label="t('menu.searchPlaceholder')"
          class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] py-2.5 pl-10 pr-9 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
        />
        <button
          v-if="search"
          type="button"
          class="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-[#7c8376] hover:bg-[#edf1e8] hover:text-[#231915] cursor-pointer"
          @click="search = ''"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <div
      v-if="menuLoading && !menuItems.length"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      <div
        v-for="n in 8"
        :key="n"
        class="overflow-hidden rounded-2xl border border-[#e7e8df] bg-[#fffcfa] animate-pulse"
      >
        <div class="aspect-4/3 bg-[#e9ece3]" />
        <div class="space-y-3 p-5">
          <div class="h-3 w-20 rounded bg-[#e9ece3]" />
          <div class="h-5 w-3/4 rounded bg-[#e8ddd2]" />
          <div class="h-3 w-full rounded bg-[#eff1eb]" />
          <div class="flex items-center justify-between border-t border-[#f0f1ea] pt-3">
            <div class="h-5 w-16 rounded bg-[#e8ddd2]" />
            <div class="h-8 w-20 rounded-lg bg-[#e8ddd2]" />
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="visibleItems.length">
      <div class="flex items-center justify-between text-xs font-medium text-[#707869]">
        <span>
          {{ t('menu.showing') }} <strong class="text-[#231915]">{{ visibleItems.length }}</strong>
          {{ visibleItems.length === 1 ? t('menu.dish') : t('menu.dishes') }}
          <template v-if="selected !== 'All'"> {{ t('menu.in') }} <strong class="text-[#231915]">{{ tr(selected) }}</strong></template>
        </span>
        <button
          v-if="search || selected !== 'All'"
          type="button"
          class="inline-flex items-center gap-1 font-semibold text-[#c2410c] hover:underline cursor-pointer"
          @click="clearFilters"
        >
          <X class="h-3 w-3" />
          {{ t('menu.resetFilters') }}
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <MenuCard v-for="item in visibleItems" :key="item.id ?? item._id" :item="item" />
      </div>
    </template>

    <div
      v-else
      class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-16 text-center"
    >
      <div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]">
        <Search class="h-6 w-6" />
      </div>
      <h2 class="font-display text-2xl font-bold text-[#231915]">
        {{ search ? t('menu.emptySearchTitle') : t('menu.emptyTitle') }}
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-[#6f756a]">
        {{ search ? t('menu.emptySearchDesc') : t('menu.emptyDesc') }}
      </p>
      <button
        v-if="search || selected !== 'All'"
        type="button"
        class="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#e2cfc0] bg-white px-5 py-2.5 text-sm font-semibold text-[#9a3412] hover:bg-[#fff5ee] cursor-pointer"
        @click="clearFilters"
      >
        <X class="h-4 w-4" />
        {{ t('menu.clearFilters') }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
