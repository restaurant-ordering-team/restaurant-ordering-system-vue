<script setup>
import { onMounted, ref } from 'vue'
<<<<<<< HEAD
import { RouterLink, useRoute } from 'vue-router'
import { getOrders } from '../../data/localData'
=======
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChefHat,
  Clock,
  ReceiptText,
  RefreshCw,
  Sparkles,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-vue-next'
import { orderApi } from '../../api/orderApi'
import { useI18n } from '../../stores/i18n'
>>>>>>> origin/main

const route = useRoute()
const router = useRouter()
const { t, tr, tStatus } = useI18n()
const orders = ref([])
const loading = ref(true)
const error = ref('')
<<<<<<< HEAD
function date(value) { if (!value) return 'Recently placed'; const parsed = new Date(value); return Number.isNaN(parsed.valueOf()) ? value : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(parsed) }
function money(value) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0)) }
function statusClass(value) { return String(value || 'pending').toLowerCase().replaceAll('_','-') }
async function loadOrders() {
  error.value = ''; loading.value = true
  try { orders.value = await fetchOrders() }
  catch (e) { error.value = e.response?.data?.message || 'We couldn’t load your orders. Please try again.' }
  finally { loading.value = false }
}
let stopOrderUpdates = () => {}
onMounted(() => {
  void loadOrders()
  stopOrderUpdates = subscribeToOrderUpdates(snapshot => { orders.value = snapshot; error.value = '' })
})
onUnmounted(() => stopOrderUpdates())
=======

function guestOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem('guestOrders') || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function unwrapOrders(value) {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object') return []
  for (const key of ['orders', 'content', 'items', 'data']) {
    const result = value[key]
    if (Array.isArray(result)) return result
    if (result && result !== value) {
      const nested = unwrapOrders(result)
      if (nested.length) return nested
    }
  }
  return []
}

function orderItems(order) {
  const lines = order?.items ?? order?.orderItems ?? order?.lines ?? []
  return Array.isArray(lines) ? lines : []
}

function itemName(line) {
  return line?.menuItem?.name || line?.menu_item?.name || line?.item?.name || line?.name || 'Menu item'
}

function date(value) {
  if (!value) return t('orders.recentlyPlaced')
  const parsed = new Date(value)
  return Number.isNaN(parsed.valueOf())
    ? String(value)
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(parsed)
}

function money(value) {
  const amount = Number(value)
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(
    Number.isFinite(amount) ? amount : 0
  )
}

function statusMeta(value) {
  const key = String(value || 'Pending').toLowerCase().replaceAll('_', ' ')
  if (['completed', 'delivered', 'ready', 'served'].some((s) => key.includes(s))) {
    return { icon: CheckCircle2, classes: 'border-[#c7dec0] bg-[#edf6ea] text-[#326130]' }
  }
  if (['cancelled', 'rejected'].some((s) => key.includes(s))) {
    return { icon: XCircle, classes: 'border-[#f0cbc0] bg-[#fdf0ec] text-[#9c4832]' }
  }
  if (['preparing', 'in kitchen', 'cooking'].some((s) => key.includes(s))) {
    return { icon: ChefHat, classes: 'border-[#c9d7ea] bg-[#eef3fa] text-[#3d5a80]' }
  }
  return { icon: Clock, classes: 'border-[#eadcb8] bg-[#faf4e4] text-[#84692c]' }
}

async function loadOrders() {
  error.value = ''
  const token = localStorage.getItem('token')
  if (!token) {
    orders.value = guestOrders()
    loading.value = false
    return
  }

  loading.value = true
  try {
    const { data } = await orderApi.getMine()
    const remote = unwrapOrders(data)
    const remoteIds = new Set(remote.map(order => String(order.id ?? order._id)))
    orders.value = [...remote, ...guestOrders().filter(order => !remoteIds.has(String(order.id ?? order._id)))]
  } catch (e) {
    if (e.response?.status === 401) {
      localStorage.removeItem('token')
      orders.value = guestOrders()
    } else {
      error.value = e.response?.data?.message || 'We couldn’t load your orders. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

function dismissPlacedMessage() {
  router.replace({ name: 'orders' })
}

onMounted(loadOrders)
>>>>>>> origin/main
</script>

<template>
  <section class="w-full space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
      <div class="space-y-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
          <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
          {{ t('orders.eyebrow') }}
        </span>
        <h1 class="font-display text-4xl sm:text-5xl font-bold text-[#1f1612]">
          {{ t('orders.title') }}<span class="text-[#ea580c]">.</span>
        </h1>
        <p class="text-sm sm:text-base text-[#6b7266]">
          {{ t('orders.desc') }}
        </p>
      </div>

      <div class="flex items-center gap-3 self-start sm:self-auto">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl border border-[#fed7aa] bg-[#fffcfa] px-4 py-2.5 text-xs font-semibold text-[#c2410c] transition-colors hover:bg-[#fff5ee] disabled:opacity-60 cursor-pointer"
          :disabled="loading"
          @click="loadOrders"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': loading }" />
          {{ t('home.refresh') }}
        </button>

        <RouterLink
          to="/menu"
          class="inline-flex items-center gap-1.5 rounded-xl bg-[#c2410c] px-4 py-2.5 text-xs font-semibold !text-white transition-all hover:bg-[#9a3412]"
        >
          {{ t('orders.orderAgain') }}
          <ArrowUpRight class="h-3.5 w-3.5" />
        </RouterLink>
      </div>
    </div>

    <div
      v-if="route.query.placed"
      class="flex items-center gap-3.5 rounded-2xl border border-[#c7dec0] bg-[#edf6ea] px-5 py-4 text-[#2f5a2d] shadow-xs"
      role="status"
    >
      <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#3c7039] shadow-xs">
        <CheckCircle2 class="h-5 w-5" />
      </div>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-bold text-[#264b25]">{{ t('orders.placedTitle') }}</p>
        <p class="text-xs text-[#4f704d]">{{ t('orders.placedDesc') }}</p>
      </div>
      <button
        type="button"
        class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#4f704d] hover:bg-white/70 cursor-pointer"
        @click="dismissPlacedMessage"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <div
      v-if="error"
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#ecd5ca] bg-[#fff5f0] px-5 py-3.5 text-sm text-[#8a452d]"
      role="alert"
    >
      <div class="flex items-center gap-2.5">
        <AlertCircle class="h-4 w-4 shrink-0 text-[#b45a3c]" />
        <span>{{ tr(error) }}</span>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#e3c2b4] bg-white px-3 py-1.5 text-xs font-semibold text-[#8a452d] hover:bg-[#fdf1eb] cursor-pointer"
        @click="loadOrders"
      >
        <RefreshCw class="h-3 w-3" />
        {{ t('menu.tryAgain') }}
      </button>
    </div>

    <div v-else-if="loading" class="space-y-4">
      <div
        v-for="n in 3"
        :key="n"
        class="rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-6 animate-pulse space-y-4"
      >
        <div class="flex items-center justify-between">
          <div class="space-y-2">
            <div class="h-4 w-32 rounded bg-[#e5e9de]" />
            <div class="h-3 w-44 rounded bg-[#eff1eb]" />
          </div>
          <div class="h-7 w-24 rounded-full bg-[#e5e9de]" />
        </div>
        <div class="h-px bg-[#efefe8]" />
        <div class="flex items-center justify-between">
          <div class="h-4 w-64 rounded bg-[#eff1eb]" />
          <div class="h-5 w-16 rounded bg-[#e5e9de]" />
        </div>
      </div>
    </div>

    <div v-else-if="orders.length" class="space-y-4">
      <article
        v-for="(order, index) in orders"
        :key="order.id ?? order._id ?? index"
        class="rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-5 sm:p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#fdba74] hover:shadow-md hover:shadow-[#231915]/8"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3.5">
            <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#fed7aa] bg-[#fff3eb] text-[#c2410c]">
              <ReceiptText class="h-5 w-5" />
            </div>
            <div>
              <span class="block text-xs font-bold uppercase tracking-[0.1em] text-[#c2410c]">
                {{ t('orders.order') }} #{{ String(order.id ?? order._id ?? '—').slice(-8).toUpperCase() }}
              </span>
              <p class="mt-0.5 flex items-center gap-1.5 text-xs text-[#7b8375]">
                <Clock class="h-3 w-3" />
                {{ date(order.createdAt || order.created_at || order.orderDate || order.date) }}
              </p>
            </div>
          </div>

          <span
            class="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border px-3 py-1 text-xs font-semibold"
            :class="statusMeta(order.status).classes"
          >
            <component :is="statusMeta(order.status).icon" class="h-3.5 w-3.5" />
            {{ tStatus(order.status) }}
          </span>
        </div>

        <div class="mt-5 pt-4 border-t border-[#efefe7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 text-xs text-[#5e6659]">
            <span
              v-for="(line, lineIndex) in orderItems(order).slice(0, 4)"
              :key="line.id ?? line._id ?? lineIndex"
              class="inline-flex items-center gap-1 rounded-lg border border-[#e8ddd2] bg-[#f7f8f4] px-2.5 py-1 font-medium"
            >
              <b class="text-[#c2410c] tabular-nums">{{ line.quantity || 1 }}×</b>
              {{ tr(itemName(line)) }}
            </span>
            <span v-if="orderItems(order).length > 4" class="text-xs font-medium text-[#7b8375]">
              +{{ orderItems(order).length - 4 }} {{ t('orders.more') }}
            </span>
            <span v-if="!orderItems(order).length" class="text-xs text-[#8a9084]">
              {{ t('orders.detailsUnavailable') }}
            </span>
          </div>

          <strong class="shrink-0 text-lg font-bold text-[#231915] tabular-nums">
            {{ money(order.totalAmount ?? order.total ?? order.amount ?? order.grandTotal) }}
          </strong>
        </div>

        <p
          v-if="order.remarks || order.notes"
          class="mt-3 rounded-xl bg-[#f7f8f4] px-3.5 py-2 text-xs text-[#697063]"
        >
          <strong class="text-[#434e3e]">{{ t('orders.note') }}</strong> {{ tr(order.remarks || order.notes) }}
        </p>
      </article>
    </div>

    <div
      v-else
      class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-16 text-center"
    >
      <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]">
        <ReceiptText class="h-7 w-7" />
      </div>
      <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#231915]">
        {{ t('orders.emptyTitle') }}
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-[#6f756a]">
        {{ t('orders.emptyDesc') }}
      </p>
      <RouterLink
        to="/menu"
        class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c2410c] px-6 py-3 text-sm font-semibold !text-white shadow-sm transition-all hover:bg-[#9a3412] hover:-translate-y-0.5"
      >
        <UtensilsCrossed class="h-4 w-4" />
        {{ t('home.exploreMenu') }}
        <ArrowRight class="h-4 w-4" />
      </RouterLink>
    </div>
  </section>
</template>
