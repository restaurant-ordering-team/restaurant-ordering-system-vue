<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CakeSlice,
  Check,
  ChefHat,
  Clock,
  Coffee,
  CupSoda,
  Flame,
  HeartHandshake,
  Leaf,
  MapPin,
  Pizza,
  Plus,
  RefreshCw,
  Salad,
  Search,
  ShoppingBag,
  Soup,
  Sparkles,
  Star,
  Timer,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-vue-next'
import heroDishImg from '../../assets/hero-dish.webp'
import heroRisottoImg from '../../assets/hero-risotto.webp'
import heroSteakImg from '../../assets/hero-steak.webp'
import {
  categories,
  loadMenu,
  menuError,
  menuItems,
  menuLoading,
  menuSource,
} from '../../stores/menu'
import { menuItemImage } from '../../utils/menuItemImage'
import { useCartStore } from '../../stores/cart'
import { useI18n } from '../../stores/i18n'

const cart = useCartStore()
const { t, tr } = useI18n()

const heroSlides = [
  { src: heroDishImg, labelKey: 'home.heroDishName' },
  { src: heroRisottoImg, labelKey: 'home.heroDishRisotto' },
  { src: heroSteakImg, labelKey: 'home.heroDishSteak' },
]
const activeSlide = ref(0)
let slideTimer = null

const selectedCategory = ref('All')
const searchQuery = ref('')
const addedMap = ref({})
const timers = new Map()

const getCategoryName = (category) => {
  if (!category) return 'Kitchen Special'
  if (typeof category === 'string') return category.trim() || 'Kitchen Special'
  return String(category.name || '').trim() || 'Kitchen Special'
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

const formatMoney = (value) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))

const isAvailable = (item) => item?.available !== false && item?.isAvailable !== false
const getItemId = (item) => item?.id ?? item?._id
const getItemImage = (item) => menuItemImage(item)

const categoryList = computed(() => {
  const names = new Set()
  const result = []

  categories.value.forEach((cat) => {
    const name = getCategoryName(cat)
    if (name && !names.has(name.toLowerCase())) {
      names.add(name.toLowerCase())
      result.push({
        id: cat?.id ?? cat?._id ?? name,
        name,
        icon: getCategoryIcon(name),
      })
    }
  })

  menuItems.value.forEach((item) => {
    const name = getCategoryName(item.category || item.categoryName)
    if (name && name !== 'Kitchen Special' && !names.has(name.toLowerCase())) {
      names.add(name.toLowerCase())
      result.push({
        id: name,
        name,
        icon: getCategoryIcon(name),
      })
    }
  })

  return result
})

const categoryCounts = computed(() => {
  const counts = { All: menuItems.value.filter(isAvailable).length }
  menuItems.value.forEach((item) => {
    if (!isAvailable(item)) return
    const name = getCategoryName(item.category || item.categoryName)
    counts[name] = (counts[name] || 0) + 1
  })
  return counts
})

const filteredDishes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return menuItems.value.filter((item) => {
    if (!isAvailable(item)) return false
    const catName = getCategoryName(item.category || item.categoryName)
    const matchCategory =
      selectedCategory.value === 'All' || catName.toLowerCase() === selectedCategory.value.toLowerCase()
    const matchSearch =
      !q || `${item.name || ''} ${item.description || ''} ${catName}`.toLowerCase().includes(q)
    return matchCategory && matchSearch
  })
})

const displayedDishes = computed(() => filteredDishes.value.slice(0, 8))
const availableCount = computed(() => menuItems.value.filter(isAvailable).length)

const avgPrepTime = computed(() => {
  const times = menuItems.value
    .map((item) => Number(item.preparationTime || item.prepTime || 0))
    .filter((time) => Number.isFinite(time) && time > 0)
  if (!times.length) return 15
  return Math.round(times.reduce((sum, time) => sum + time, 0) / times.length)
})

const heroHighlights = computed(() => [
  { icon: Leaf, title: t('highlight.1.title'), description: t('highlight.1.desc') },
  { icon: Timer, title: t('highlight.2.title'), description: t('highlight.2.desc') },
  { icon: HeartHandshake, title: t('highlight.3.title'), description: t('highlight.3.desc') },
])

function addToCart(item) {
  if (!cart.add(item)) return
  const key = String(getItemId(item))
  addedMap.value = { ...addedMap.value, [key]: true }
  if (timers.has(key)) clearTimeout(timers.get(key))
  const timer = setTimeout(() => {
    const next = { ...addedMap.value }
    delete next[key]
    addedMap.value = next
    timers.delete(key)
  }, 1500)
  timers.set(key, timer)
}

function selectCategory(name) {
  selectedCategory.value = name
}

function resetFilters() {
  selectedCategory.value = 'All'
  searchQuery.value = ''
}

function scrollToMenu() {
  const el = document.getElementById('featured-menu')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  loadMenu()
  slideTimer = setInterval(() => {
    activeSlide.value = (activeSlide.value + 1) % heroSlides.length
  }, 5000)
})

onUnmounted(() => {
  clearInterval(slideTimer)
  timers.forEach((timer) => clearTimeout(timer))
  timers.clear()
})
</script>

<template>
  <div class="home-page w-full bg-[#faf8f5] text-[#231915]">
    <!-- ==================== HERO SECTION ==================== -->
    <section class="relative overflow-hidden bg-[#faf8f5] border-b border-[#eadfd4]">
      <!-- Transparent Transitioning Food Backdrop -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          v-for="(slide, idx) in heroSlides"
          :key="slide.labelKey"
          class="absolute inset-0 transition-all duration-[1400ms] ease-out"
          :class="activeSlide === idx ? 'opacity-28 scale-105' : 'opacity-0 scale-100'"
        >
          <img
            :src="slide.src"
            alt=""
            class="h-full w-full object-cover object-center blur-[2px] saturate-110"
          />
        </div>
        <!-- Soft ivory & warm orange-tinted glass veil so text stays razor-sharp -->
        <div class="absolute inset-0 bg-gradient-to-r from-[#faf8f5]/95 via-[#faf8f5]/85 to-[#f5e6d8]/65" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#faf8f5] via-transparent to-[#faf8f5]/70" />
      </div>

      <div class="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <!-- Hero Copy -->
          <div class="lg:col-span-6 space-y-5 animate-rise">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="inline-flex items-center gap-1.5 rounded-full border border-[#fed7aa] bg-[#fffcfa]/90 backdrop-blur-sm px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#c2410c] shadow-xs"
              >
                <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
                {{ t('home.badge') }}
              </span>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border border-[#fed7aa] bg-[#fff3eb]/90 backdrop-blur-sm px-3 py-1 text-[10.5px] font-semibold text-[#9a3412]"
              >
                <span
                  class="h-1.5 w-1.5 rounded-full"
                  :class="menuSource === 'remote' ? 'bg-emerald-500 animate-pulse' : 'bg-[#b97954]'"
                />
                {{ menuSource === 'remote' ? t('home.liveApi') : menuLoading ? t('home.syncing') : menuError ? tr('Menu unavailable') : tr('Saved menu') }}
              </span>
            </div>

            <h1 class="font-display text-[32px] sm:text-[42px] lg:text-[48px] font-bold leading-[1.12] tracking-[-0.03em] text-[#1f1612]">
              {{ t('home.heroTitle1') }}<br />
              {{ t('home.heroTitle2') }} <span class="text-[#ea580c]">{{ t('home.heroHighlight') }}</span>
            </h1>

            <p class="max-w-[44ch] text-[14px] sm:text-[15px] leading-[1.68] text-[#4f433b]">
              {{ t('home.heroDesc') }}
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <RouterLink
                to="/menu"
                class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-5 py-3 text-[13px] font-semibold !text-white shadow-md shadow-[#231915]/15 transition-all duration-200 hover:bg-[#9a3412] hover:-translate-y-0.5 hover:shadow-lg"
              >
                <UtensilsCrossed class="h-4 w-4" />
                {{ t('home.exploreMenu') }}
                <ArrowUpRight class="h-3.5 w-3.5" />
              </RouterLink>

              <button
                type="button"
                class="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e2cfc0] bg-[#fffcfa]/90 backdrop-blur-sm px-5 py-3 text-[13px] font-semibold text-[#1f1612] shadow-xs transition-all duration-200 hover:border-[#ea580c] hover:bg-[#fff5ee] cursor-pointer"
                @click="scrollToMenu"
              >
                {{ t('home.browsePicks') }}
                <ArrowRight class="h-3.5 w-3.5" />
              </button>
            </div>

            <div class="grid grid-cols-3 gap-5 pt-5 border-t border-[#e2d5c8] max-w-sm">
              <div>
                <div class="flex items-baseline gap-1 text-xl font-extrabold text-[#1f1612] tabular-nums">
                  <template v-if="availableCount > 0">
                    <span>{{ availableCount }}</span>
                    <span class="text-sm font-bold text-[#ea580c]">+</span>
                  </template>
                  <template v-else>
                    <span class="text-[17px]">{{ t('home.daily') }}</span>
                  </template>
                </div>
                <span class="mt-0.5 block text-[11px] font-medium text-[#685a51]">
                  {{ availableCount > 0 ? t('home.freshDishes') : t('home.freshlyPrepped') }}
                </span>
              </div>
              <div>
                <div class="flex items-baseline gap-1 text-xl font-extrabold text-[#1f1612] tabular-nums">
                  <template v-if="categoryList.length > 0">
                    <span>{{ categoryList.length }}</span>
                  </template>
                  <template v-else>
                    <span class="text-[17px]">100%</span>
                  </template>
                </div>
                <span class="mt-0.5 block text-[11px] font-medium text-[#685a51]">
                  {{ categoryList.length > 0 ? t('home.categories') : t('home.seasonalMenu') }}
                </span>
              </div>
              <div>
                <div class="flex items-baseline gap-1 text-xl font-extrabold text-[#1f1612] tabular-nums">
                  <span>~{{ avgPrepTime }}</span>
                  <span class="text-[11px] font-semibold text-[#685a51]">{{ t('home.min') }}</span>
                </div>
                <span class="mt-0.5 block text-[11px] font-medium text-[#685a51]">{{ t('home.avgPrepTime') }}</span>
              </div>
            </div>
          </div>

          <!-- Hero Photography Showcase with Smooth Crossfade -->
          <div class="lg:col-span-6 relative animate-rise-delay">
            <div class="relative mx-auto max-w-[430px]">
              <div
                class="hidden sm:block absolute -inset-3 rounded-[2rem] border border-[#fdba74]/70 bg-[#ffedd5]/40 rotate-2"
                aria-hidden="true"
              />

              <div class="relative overflow-hidden rounded-[1.75rem] border border-[#e8ddd2] bg-[#23140e] shadow-2xl shadow-[#1f1612]/18 aspect-square">
                <img
                  v-for="(slide, idx) in heroSlides"
                  :key="slide.labelKey"
                  :src="slide.src"
                  :alt="t(slide.labelKey)"
                  class="absolute inset-0 h-full w-full object-cover transition-all duration-[1100ms] ease-out"
                  :class="activeSlide === idx ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'"
                />

                <!-- Bottom indicator pills inside frame -->
                <div class="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-[#1f1612]/55 px-2.5 py-1.5 backdrop-blur-md">
                  <button
                    v-for="(slide, idx) in heroSlides"
                    :key="slide.labelKey"
                    type="button"
                    :aria-label="t(slide.labelKey)"
                    class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                    :class="activeSlide === idx ? 'w-5 bg-[#fb923c]' : 'w-1.5 bg-white/60 hover:bg-white'"
                    @click="activeSlide = idx"
                  />
                </div>
              </div>

              <div class="absolute top-4 left-4 sm:-left-6 flex items-center gap-2.5 rounded-2xl border border-[#e8ddd2] bg-[#fffcfa]/92 px-3.5 py-2 shadow-lg shadow-[#1f1612]/10 backdrop-blur-md">
                <div class="grid h-8 w-8 place-items-center rounded-xl bg-[#fff3eb] text-[#c2410c]">
                  <ChefHat class="h-4 w-4" />
                </div>
                <div>
                  <p class="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#8a7265]">{{ t('home.chefsFeature') }}</p>
                  <p class="text-[12px] font-bold text-[#1f1612]">{{ t(heroSlides[activeSlide].labelKey) }}</p>
                </div>
              </div>

              <div class="absolute bottom-4 right-4 sm:-right-5 flex items-center gap-2.5 rounded-2xl border border-[#e8ddd2] bg-[#fffcfa]/92 px-3.5 py-2.5 shadow-lg shadow-[#1f1612]/10 backdrop-blur-md">
                <div class="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 border border-amber-200/60 text-amber-500">
                  <Star class="h-4 w-4 fill-amber-400 text-amber-400" />
                </div>
                <div>
                  <p class="text-[12px] font-bold text-[#1f1612] tabular-nums">{{ t('home.guestRating') }}</p>
                  <p class="flex items-center gap-1 text-[10.5px] font-medium text-[#6c7565]">
                    <Clock class="h-3 w-3 text-[#c2410c]" />
                    {{ t('home.madeFreshToOrder') }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SERVICE HIGHLIGHTS STRIP ==================== -->
    <section class="bg-[#fffcfa] border-b border-[#e8ddd2]">
      <div class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          <div
            v-for="feature in heroHighlights"
            :key="feature.title"
            class="flex items-start gap-4 rounded-2xl p-4 transition-colors duration-200 hover:bg-[#faf4ee]"
          >
            <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#fed7aa] bg-[#fff3eb] text-[#9a3412]">
              <component :is="feature.icon" class="h-5 w-5" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-[#231915]">{{ feature.title }}</h2>
              <p class="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#6f7469]">
                {{ feature.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== FEATURED MENU & LIVE API SECTION ==================== -->
    <section id="featured-menu" class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div class="max-w-xl">
          <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
            <Flame class="h-3.5 w-3.5 text-[#ea580c]" />
            {{ t('home.featuredEyebrow') }}
          </span>
          <h2 class="font-display mt-2 text-3xl sm:text-4xl font-bold text-[#1f1612]">
            {{ t('home.featuredTitle') }}
          </h2>
          <p class="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#6f756a]">
            {{ t('home.featuredDesc') }}
          </p>
        </div>

        <div class="flex items-center gap-3">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl border border-[#e8ddd2] bg-white px-4 py-2.5 text-xs font-semibold text-[#9a3412] transition-colors hover:border-[#fb923c] hover:bg-[#fff5ee] disabled:opacity-60 cursor-pointer"
            :disabled="menuLoading"
            @click="loadMenu"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': menuLoading }" />
            {{ menuLoading ? t('home.syncing') : t('home.refresh') }}
          </button>

          <RouterLink
            to="/menu"
            class="inline-flex items-center gap-1.5 rounded-xl bg-[#231915] px-4 py-2.5 text-xs font-semibold !text-white transition-all hover:bg-[#9a3412]"
          >
            {{ t('home.fullMenu') }}
            <ArrowRight class="h-3.5 w-3.5" />
          </RouterLink>
        </div>
      </div>

      <div
        v-if="menuError"
        class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#ecd5ca] bg-[#fff5f0] px-4 py-3 text-sm text-[#8a452d]"
      >
        <div class="flex items-center gap-2.5">
          <AlertCircle class="h-4 w-4 shrink-0 text-[#b45a3c]" />
          <span>
            {{ tr(menuError) }}
            <span v-if="menuItems.length" class="text-[#9e624c]"> {{ t('home.starterFallback') }}</span>
          </span>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#e3c2b4] bg-white px-3 py-1.5 text-xs font-semibold text-[#8a452d] hover:bg-[#fdf1eb] cursor-pointer"
          @click="loadMenu"
        >
          <RefreshCw class="h-3 w-3" :class="{ 'animate-spin': menuLoading }" />
          {{ t('home.retryApi') }}
        </button>
      </div>

      <!-- Category Filter Pills & Inline Search -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-5 border-b border-[#e8ddd2]">
        <div class="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
          <button
            type="button"
            class="inline-flex items-center gap-2 shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 border cursor-pointer"
            :class="
              selectedCategory === 'All'
                ? 'border-[#c2410c] bg-[#c2410c] text-white shadow-xs'
                : 'border-[#dce1d5] bg-[#fffcfa] text-[#555e4f] hover:border-[#fb923c] hover:bg-[#fff5ee]'
            "
            @click="selectCategory('All')"
          >
            <UtensilsCrossed class="h-3.5 w-3.5" />
            <span>{{ t('home.all') }}</span>
            <span
              class="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
              :class="selectedCategory === 'All' ? 'bg-white/20 text-white' : 'bg-[#edf1e8] text-[#c2410c]'"
            >
              {{ categoryCounts.All || 0 }}
            </span>
          </button>

          <button
            v-for="cat in categoryList"
            :key="cat.id"
            type="button"
            class="inline-flex items-center gap-2 shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 border cursor-pointer"
            :class="
              selectedCategory.toLowerCase() === cat.name.toLowerCase()
                ? 'border-[#c2410c] bg-[#c2410c] text-white shadow-xs'
                : 'border-[#dce1d5] bg-[#fffcfa] text-[#555e4f] hover:border-[#fb923c] hover:bg-[#fff5ee]'
            "
            @click="selectCategory(cat.name)"
          >
            <component :is="cat.icon" class="h-3.5 w-3.5" />
            <span>{{ tr(cat.name) }}</span>
            <span
              class="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
              :class="
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? 'bg-white/20 text-white'
                  : 'bg-[#edf1e8] text-[#c2410c]'
              "
            >
              {{ categoryCounts[cat.name] || 0 }}
            </span>
          </button>
        </div>

        <div class="relative w-full lg:w-72 shrink-0">
          <Search class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858d7f]" />
          <input
            v-model="searchQuery"
            type="search"
            :placeholder="t('home.searchPlaceholder')"
            :aria-label="t('home.searchPlaceholder')"
            class="w-full rounded-xl border border-[#dce0d5] bg-[#fffcfa] py-2.5 pl-10 pr-9 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 grid h-6 w-6 place-items-center rounded-full text-[#7c8376] hover:bg-[#edf1e8] hover:text-[#231915] cursor-pointer"
            @click="searchQuery = ''"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div
        v-if="menuLoading && !menuItems.length"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <div
          v-for="n in 4"
          :key="n"
          class="overflow-hidden rounded-2xl border border-[#e7e8df] bg-[#fffcfa] animate-pulse"
        >
          <div class="aspect-4/3 bg-[#e9ece3]" />
          <div class="p-5 space-y-3">
            <div class="h-3 w-20 rounded bg-[#e9ece3]" />
            <div class="h-5 w-3/4 rounded bg-[#e8ddd2]" />
            <div class="h-3 w-full rounded bg-[#eff1eb]" />
            <div class="h-3 w-2/3 rounded bg-[#eff1eb]" />
            <div class="flex items-center justify-between pt-3 border-t border-[#f0f1ea]">
              <div class="h-5 w-16 rounded bg-[#e8ddd2]" />
              <div class="h-8 w-20 rounded-lg bg-[#e8ddd2]" />
            </div>
          </div>
        </div>
      </div>

      <!-- Dish Cards Grid -->
      <div
        v-else-if="displayedDishes.length"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <article
          v-for="(item, index) in displayedDishes"
          :key="getItemId(item)"
          class="group flex flex-col overflow-hidden rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] transition-all duration-300 hover:-translate-y-1 hover:border-[#fdba74] hover:shadow-xl hover:shadow-[#231915]/10"
        >
          <RouterLink
            :to="`/menu/${getItemId(item)}`"
            class="relative block aspect-4/3 overflow-hidden bg-gradient-to-br from-[#f7ede3] to-[#eedcc9]"
          >
            <img
              v-if="getItemImage(item)"
              :src="getItemImage(item)"
              :alt="item.name"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              v-else
              class="flex h-full w-full flex-col items-center justify-center gap-2 text-[#9a7e6e]"
            >
              <div class="grid h-14 w-14 place-items-center rounded-2xl bg-white/75 border border-[#dce3d4] shadow-xs">
                <component :is="getCategoryIcon(getCategoryName(item.category || item.categoryName))" class="h-7 w-7 text-[#c2410c]" />
              </div>
              <span class="text-[11px] font-semibold tracking-wide uppercase text-[#8a7265]">
                {{ tr(getCategoryName(item.category || item.categoryName)) }}
              </span>
            </div>

            <span
              v-if="index === 0 && selectedCategory === 'All' && !searchQuery"
              class="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#fffcfa]/95 border border-[#e2e5da] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9a3412] shadow-xs backdrop-blur-xs"
            >
              <Sparkles class="h-3 w-3 text-[#ea580c]" />
              {{ t('home.popular') }}
            </span>

            <span
              v-if="item.preparationTime || item.prepTime"
              class="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#1f1612]/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs"
            >
              <Clock class="h-3 w-3 text-[#d5e0cb]" />
              {{ item.preparationTime || item.prepTime }}m
            </span>
          </RouterLink>

          <div class="flex flex-1 flex-col p-5">
            <span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8a7265]">
              {{ tr(getCategoryName(item.category || item.categoryName)) }}
            </span>

            <RouterLink
              :to="`/menu/${getItemId(item)}`"
              class="font-display mt-1.5 text-lg font-semibold leading-snug !text-[#231915] transition-colors group-hover:!text-[#c2410c] line-clamp-1"
            >
              {{ tr(item.name) }}
            </RouterLink>

            <p class="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#71776c] line-clamp-2 flex-1">
              {{ item.description ? tr(item.description) : t('home.defaultDishDesc') }}
            </p>

            <div class="mt-4 pt-3.5 border-t border-[#efefe7] flex items-center justify-between gap-2">
              <span class="text-lg font-bold text-[#231915] tabular-nums">
                {{ formatMoney(item.price) }}
              </span>

              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
                :class="
                  addedMap[String(getItemId(item))]
                    ? 'bg-[#c2410c] text-white border border-[#c2410c]'
                    : 'bg-[#fff3eb] text-[#9a3412] border border-[#fed7aa] hover:bg-[#c2410c] hover:text-white hover:border-[#c2410c]'
                "
                @click="addToCart(item)"
              >
                <Check v-if="addedMap[String(getItemId(item))]" class="h-3.5 w-3.5" />
                <Plus v-else class="h-3.5 w-3.5" />
                <span>{{ addedMap[String(getItemId(item))] ? t('home.added') : t('home.add') }}</span>
              </button>
            </div>
          </div>
        </article>
      </div>

      <!-- Empty Filter State -->
      <div
        v-else
        class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-14 text-center"
      >
        <div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]">
          <Search class="h-6 w-6" />
        </div>
        <h3 class="font-display text-2xl font-bold text-[#231915]">
          {{ t('home.noMatchTitle') }}
        </h3>
        <p class="mx-auto mt-2 max-w-md text-sm text-[#6f756a]">
          {{ t('home.noMatchDesc') }}
        </p>
        <button
          type="button"
          class="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#e2cfc0] bg-white px-5 py-2.5 text-sm font-semibold text-[#9a3412] hover:bg-[#fff5ee] cursor-pointer"
          @click="resetFilters"
        >
          <X class="h-4 w-4" />
          {{ t('home.showAllDishes') }}
        </button>
      </div>

      <div v-if="filteredDishes.length > 8" class="mt-10 text-center">
        <RouterLink
          to="/menu"
          class="inline-flex items-center gap-2 rounded-xl border border-[#fdba74] bg-[#fffcfa] px-6 py-3 text-sm font-semibold !text-[#9a3412] transition-all hover:border-[#c2410c] hover:bg-[#c2410c] hover:!text-white"
        >
          {{ t('home.viewAllCount', { count: filteredDishes.length }) }}
          <ArrowRight class="h-4 w-4" />
        </RouterLink>
      </div>
    </section>

    <!-- ==================== HOW IT WORKS ==================== -->
    <section class="bg-[#f6efe8] border-y border-[#e8ddd2]">
      <div class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-14 sm:py-16">
        <div class="text-center max-w-xl mx-auto mb-10">
          <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
            {{ t('steps.eyebrow') }}
          </span>
          <h2 class="font-display mt-2 text-3xl sm:text-4xl font-bold text-[#1f1612]">
            {{ t('steps.title') }}
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="relative rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-6 sm:p-7 shadow-xs">
            <div class="flex items-center justify-between mb-5">
              <div class="grid h-12 w-12 place-items-center rounded-xl bg-[#fff3eb] text-[#c2410c]">
                <UtensilsCrossed class="h-6 w-6" />
              </div>
              <span class="font-display text-3xl font-bold text-[#dce2d4]">01</span>
            </div>
            <h3 class="text-base font-bold text-[#231915]">{{ t('steps.1.title') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#6f756a]">{{ t('steps.1.desc') }}</p>
          </div>

          <div class="relative rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-6 sm:p-7 shadow-xs">
            <div class="flex items-center justify-between mb-5">
              <div class="grid h-12 w-12 place-items-center rounded-xl bg-[#fff3eb] text-[#c2410c]">
                <ShoppingBag class="h-6 w-6" />
              </div>
              <span class="font-display text-3xl font-bold text-[#dce2d4]">02</span>
            </div>
            <h3 class="text-base font-bold text-[#231915]">{{ t('steps.2.title') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#6f756a]">{{ t('steps.2.desc') }}</p>
          </div>

          <div class="relative rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-6 sm:p-7 shadow-xs">
            <div class="flex items-center justify-between mb-5">
              <div class="grid h-12 w-12 place-items-center rounded-xl bg-[#fff3eb] text-[#c2410c]">
                <ChefHat class="h-6 w-6" />
              </div>
              <span class="font-display text-3xl font-bold text-[#dce2d4]">03</span>
            </div>
            <h3 class="text-base font-bold text-[#231915]">{{ t('steps.3.title') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#6f756a]">{{ t('steps.3.desc') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== CTA VISIT BANNER ==================== -->
    <section class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 pt-14 sm:pt-16">
      <div class="relative overflow-hidden rounded-3xl bg-[#1f140e] px-6 py-12 sm:px-12 sm:py-14 text-white shadow-xl shadow-[#231915]/20">
        <img
          :src="heroSteakImg"
          alt=""
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div
          class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1f140e]/95 via-[#2a170e]/85 to-[#7c2d12]/65"
          aria-hidden="true"
        />

        <div class="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div class="max-w-xl">
            <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#fdba74]">
              <MapPin class="h-3.5 w-3.5 text-[#fb923c]" />
              {{ t('cta.eyebrow') }}
            </span>
            <h2 class="font-display mt-3 text-3xl sm:text-4xl font-bold leading-tight text-white">
              {{ t('cta.title1') }}<br class="hidden sm:block" /> {{ t('cta.title2') }}
            </h2>
            <p class="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#e5d5c8]">
              {{ t('cta.desc') }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <RouterLink
              to="/menu"
              class="inline-flex items-center gap-2 rounded-xl bg-[#f5f1e5] px-6 py-3.5 text-sm font-bold !text-[#231915] transition-all hover:bg-white hover:-translate-y-0.5 shadow-sm"
            >
              {{ t('cta.orderNow') }}
              <ArrowRight class="h-4 w-4" />
            </RouterLink>

            <RouterLink
              to="/contact"
              class="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold !text-white backdrop-blur-xs transition-all hover:bg-white/20"
            >
              {{ t('footer.contactUs') }}
            </RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@keyframes home-rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-rise {
  animation: home-rise 0.65s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.animate-rise-delay {
  animation: home-rise 0.8s 0.08s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  .animate-rise,
  .animate-rise-delay {
    animation: none !important;
  }
}
</style>
