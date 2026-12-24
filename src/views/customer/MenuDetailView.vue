<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
<<<<<<< HEAD
=======
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChefHat,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-vue-next'
import { menuItemApi } from '../../api/menuItemApi'
>>>>>>> origin/main
import { menuItems } from '../../stores/menu'
import { useCartStore } from '../../stores/cart'
import { useI18n } from '../../stores/i18n'

const route = useRoute()
const cart = useCartStore()
const { t, tr } = useI18n()
const item = ref(null)
const loading = ref(true)
const error = ref('')
const quantity = ref(1)
const added = ref(false)
let feedbackTimer

const formatMoney = (value) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))

const price = computed(() => formatMoney(item.value?.price))
const totalPrice = computed(() => formatMoney(Number(item.value?.price || 0) * quantity.value))
const image = computed(() => item.value?.imageUrl || item.value?.image || item.value?.imagePath || '')
const categoryLabel = computed(() => item.value?.category?.name || item.value?.categoryName || t('detail.kitchenSpecial'))
const unavailable = computed(() => item.value?.available === false || item.value?.isAvailable === false)

function addToCart() {
  if (unavailable.value || !cart.add(item.value, quantity.value)) return
  added.value = true
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => {
    added.value = false
  }, 1600)
}

onUnmounted(() => clearTimeout(feedbackTimer))

onMounted(async () => {
<<<<<<< HEAD
  item.value = menuItems.value.find(row => String(row.id ?? row._id) === String(route.params.id)) || null
  try { if (!item.value) error.value = 'Dish not found.' }
  catch (e) { if (!item.value) error.value = e.response?.data?.message || 'We couldn’t find this dish.' }
  finally { loading.value = false }
=======
  item.value = menuItems.value.find((row) => String(row.id ?? row._id) === String(route.params.id)) || null
  try {
    const { data } = await menuItemApi.getById(route.params.id)
    item.value = data?.data || data
  } catch (e) {
    if (!item.value) error.value = e.response?.data?.message || t('detail.notFoundTitle')
  } finally {
    loading.value = false
  }
>>>>>>> origin/main
})
</script>

<template>
  <section class="w-full space-y-8">
    <nav class="flex flex-wrap items-center gap-2 text-xs font-medium text-[#7b8375]" aria-label="Breadcrumb">
      <RouterLink to="/" class="transition-colors hover:!text-[#231915]">{{ t('nav.home') }}</RouterLink>
      <ChevronRight class="h-3.5 w-3.5 text-[#b1b8aa]" />
      <RouterLink to="/menu" class="transition-colors hover:!text-[#231915]">{{ t('nav.menu') }}</RouterLink>
      <ChevronRight class="h-3.5 w-3.5 text-[#b1b8aa]" />
      <span class="font-semibold text-[#231915]">{{ item?.name ? tr(item.name) : '' }}</span>
    </nav>

    <div v-if="loading && !item" class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center animate-pulse">
      <div class="lg:col-span-6 aspect-square rounded-3xl bg-[#e7ebe0]" />
      <div class="lg:col-span-6 space-y-5">
        <div class="h-4 w-32 rounded bg-[#e7ebe0]" />
        <div class="h-12 w-3/4 rounded bg-[#e8ddd2]" />
        <div class="h-8 w-28 rounded bg-[#e7ebe0]" />
        <div class="space-y-2">
          <div class="h-4 w-full rounded bg-[#eff1eb]" />
          <div class="h-4 w-5/6 rounded bg-[#eff1eb]" />
        </div>
        <div class="h-12 w-full max-w-sm rounded-xl bg-[#e8ddd2]" />
      </div>
    </div>

    <div
      v-else-if="error"
      class="mx-auto max-w-xl rounded-3xl border border-[#ecd5ca] bg-[#fff5f0] p-8 text-center"
    >
      <div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-[#b45a3c] shadow-xs">
        <AlertCircle class="h-6 w-6" />
      </div>
      <h1 class="font-display text-2xl font-bold text-[#231915]">{{ t('detail.notFoundTitle') }}</h1>
      <p class="mt-2 text-sm text-[#8a452d]">{{ tr(error) }}</p>
      <RouterLink
        to="/menu"
        class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#231915] px-5 py-2.5 text-sm font-semibold !text-white hover:bg-[#c2410c]"
      >
        <ArrowLeft class="h-4 w-4" />
        {{ t('detail.backToMenu') }}
      </RouterLink>
    </div>

    <div v-else-if="item" class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
      <div class="lg:col-span-6">
        <div class="relative overflow-hidden rounded-3xl border border-[#e2e5da] bg-gradient-to-br from-[#f7ede3] to-[#eedcc9] aspect-square shadow-lg shadow-[#231915]/8">
          <img v-if="image" :src="image" :alt="item.name" class="h-full w-full object-cover" />
          <div v-else class="flex h-full w-full flex-col items-center justify-center gap-3 text-[#7a8b70]">
            <div class="grid h-20 w-20 place-items-center rounded-3xl border border-[#d6dfd0] bg-white/80 shadow-xs">
              <UtensilsCrossed class="h-10 w-10 text-[#c2410c]" />
            </div>
            <span class="text-xs font-semibold uppercase tracking-[0.14em]">{{ tr(categoryLabel) }}</span>
          </div>

          <span
            v-if="unavailable"
            class="absolute top-4 right-4 rounded-full bg-[#3f2c26]/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs"
          >
            {{ t('detail.currentlyUnavailable') }}
          </span>
        </div>
      </div>

      <div class="lg:col-span-6 space-y-6 lg:py-4">
        <div class="space-y-3">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-[#fed7aa] bg-[#fff3eb] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#c2410c]">
            <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
            {{ tr(categoryLabel) }}
          </span>

          <h1 class="font-display text-4xl sm:text-5xl font-bold leading-[1.1] text-[#1f1612]">
            {{ tr(item.name) }}
          </h1>

          <div class="text-3xl font-bold text-[#c2410c] tabular-nums">
            {{ price }}
          </div>
        </div>

        <p class="text-[15px] sm:text-base leading-relaxed text-[#62695d]">
          {{ item.description ? tr(item.description) : t('detail.defaultDesc') }}
        </p>

        <div class="flex flex-wrap gap-3 pt-2">
          <div class="inline-flex items-center gap-2 rounded-xl border border-[#e8ddd2] bg-[#fffcfa] px-3.5 py-2.5 text-xs font-semibold text-[#485243]">
            <ChefHat class="h-4 w-4 text-[#c2410c]" />
            <span>{{ t('detail.preparedFresh') }}</span>
          </div>
          <div
            v-if="item.preparationTime || item.prepTime"
            class="inline-flex items-center gap-2 rounded-xl border border-[#e8ddd2] bg-[#fffcfa] px-3.5 py-2.5 text-xs font-semibold text-[#485243]"
          >
            <Clock class="h-4 w-4 text-[#ea580c]" />
            <span>{{ t('detail.readyIn', { min: item.preparationTime || item.prepTime }) }}</span>
          </div>
        </div>

        <div class="h-px w-full bg-[#e4e6dc]" />

        <p
          v-if="unavailable"
          class="flex items-center gap-2 rounded-xl border border-[#ecd5ca] bg-[#fff5f0] px-4 py-3 text-sm font-medium text-[#8a452d]"
          role="status"
        >
          <AlertCircle class="h-4 w-4 shrink-0" />
          {{ t('detail.currentlyUnavailableMsg') }}
        </p>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <div class="inline-flex h-12 items-center justify-between rounded-xl border border-[#fed7aa] bg-[#fffcfa] px-2">
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-lg text-[#c2410c] transition-colors hover:bg-[#fff3eb] disabled:opacity-40 cursor-pointer"
              :disabled="quantity <= 1"
              @click="quantity = Math.max(1, quantity - 1)"
            >
              <Minus class="h-4 w-4" />
            </button>
            <span class="min-w-[36px] text-center text-sm font-bold text-[#231915] tabular-nums">
              {{ quantity }}
            </span>
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-lg text-[#c2410c] transition-colors hover:bg-[#fff3eb] disabled:opacity-40 cursor-pointer"
              :disabled="quantity >= 99"
              @click="quantity = Math.min(99, quantity + 1)"
            >
              <Plus class="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            class="flex-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-6 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#9a3412] hover:-translate-y-0.5 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
            :disabled="unavailable"
            @click="addToCart"
          >
            <Check v-if="added" class="h-4 w-4" />
            <ShoppingBag v-else class="h-4 w-4" />
            <span>{{ added ? t('detail.addedToCart') : t('detail.addToCart') }}</span>
            <span v-if="!added" class="text-white/80 tabular-nums">· {{ totalPrice }}</span>
          </button>
        </div>

        <RouterLink
          to="/menu"
          class="inline-flex items-center gap-2 pt-2 text-xs font-semibold !text-[#c2410c] transition-colors hover:!text-[#231915]"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          {{ t('detail.backToFullMenu') }}
        </RouterLink>
      </div>
    </div>
  </section>
</template>
