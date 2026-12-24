<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
<<<<<<< HEAD
import { createRestaurantOrder } from '../../services/orderService'
=======
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Hash,
  MapPin,
  MessageSquareText,
  ShoppingBag,
  Sparkles,
} from 'lucide-vue-next'
import { orderApi } from '../../api/orderApi'
import { tableApi } from '../../api/tableApi'
>>>>>>> origin/main
import { useCartStore } from '../../stores/cart'
import { useI18n } from '../../stores/i18n'

const cart = useCartStore()
const router = useRouter()
const { t, tr } = useI18n()
const sessionId = ref('')
const address = ref('')
const tableId = ref('')
const tables = ref([])
const tablesLoading = ref(false)
const notes = ref('')
const loading = ref(false)
const error = ref('')

const money = (value) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))
const total = computed(() => cart.subtotal)

onMounted(async () => {
  tablesLoading.value = true
  try {
    const { data } = await tableApi.getAll()
    tables.value = Array.isArray(data) ? data : []
  } catch {
    tables.value = []
  } finally {
    tablesLoading.value = false
  }
})

function tableLabel(table) {
  return `T-${String(table.tableNumber ?? table.id).padStart(2, '0')}${table.address?.name ? ` · ${table.address.name}` : ''}`
}

function rememberOrder(order) {
  try {
    const saved = JSON.parse(localStorage.getItem('guestOrders') || '[]')
    const previousOrders = Array.isArray(saved) ? saved : []
    localStorage.setItem('guestOrders', JSON.stringify([order, ...previousOrders].slice(0, 50)))
  } catch {
    // Local history is only a convenience.
  }
}

async function submitOrder() {
  error.value = ''
  if (!cart.items.length) {
    error.value = 'Your cart is empty.'
    return
  }
  if (!Number.isInteger(Number(sessionId.value)) || Number(sessionId.value) < 1) {
    error.value = 'Enter the dining session ID provided by restaurant staff.'
    return
  }
  if (!address.value.trim()) {
    error.value = 'Enter the complete delivery address.'
    return
  }
  if (!tableId.value) {
    error.value = 'Select a table.'
    return
  }
  loading.value = true
  try {
<<<<<<< HEAD
    const payload = { customerName: name.value.trim(), phone: phone.value.trim(), tableNumber: tableNumber.value.trim(), notes: notes.value.trim(), paymentMethod: paymentMethod.value, items: cart.items.map(item => ({ menuItemId: item.id, quantity: item.quantity })) }
    const order = await createRestaurantOrder(payload)
=======
    const payload = {
      sessionId: Number(sessionId.value),
      tableId: Number(tableId.value),
      address: address.value.trim(),
      remarks: notes.value.trim(),
      items: cart.items.map((item) => ({ menuItemId: Number(item.id), quantity: item.quantity })),
    }
    const { data } = await orderApi.create(payload)
    const order = data?.data || data
>>>>>>> origin/main
    const id = order?.id ?? order?._id
    const guestOrder = {
      id: id ?? `local-${Date.now()}`,
      items: cart.items.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price })),
      totalAmount: total.value,
      status: order?.status || 'Pending',
      createdAt: order?.createdAt || new Date().toISOString(),
      remarks: notes.value.trim(),
      sessionId: Number(sessionId.value),
      tableId: Number(tableId.value),
      address: address.value.trim(),
    }
    rememberOrder(guestOrder)
    cart.clear()
    router.push({ name: 'orders', query: { placed: id || '1' } })
  } catch (e) {
    error.value =
      e.response?.data?.message ||
      e.message ||
      'We couldn’t place your order. Check that your dining session is open and try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="w-full space-y-8">
    <div class="space-y-2">
      <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
        <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
        {{ t('checkout.eyebrow') }}
      </span>
      <h1 class="font-display text-4xl sm:text-5xl font-bold text-[#1f1612]">
        {{ t('checkout.title') }}<span class="text-[#ea580c]">.</span>
      </h1>
      <p class="text-sm sm:text-base text-[#6b7266]">
        {{ t('checkout.desc') }}
      </p>
    </div>

    <div
      v-if="!cart.items.length"
      class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-16 text-center"
    >
      <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]">
        <ShoppingBag class="h-7 w-7" />
      </div>
      <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#231915]">
        {{ t('checkout.emptyTitle') }}
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-[#6f756a]">
        {{ t('checkout.emptyDesc') }}
      </p>
      <RouterLink
        to="/menu"
        class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c2410c] px-6 py-3 text-sm font-semibold !text-white hover:bg-[#9a3412]"
      >
        {{ t('home.exploreMenu') }}
        <ArrowRight class="h-4 w-4" />
      </RouterLink>
    </div>

    <form v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" @submit.prevent="submitOrder">
      <div class="lg:col-span-7 order-2 lg:order-1 rounded-3xl border border-[#e8ddd2] bg-[#fffcfa] p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h2 class="font-display text-2xl font-bold text-[#231915]">{{ t('checkout.sessionTitle') }}</h2>
          <p class="mt-1 text-sm text-[#6f756a]">{{ t('checkout.sessionDesc') }}</p>
        </div>

        <div class="space-y-2">
          <label for="session-id" class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            <Hash class="h-3.5 w-3.5 text-[#c2410c]" />
            {{ t('checkout.sessionIdLabel') }}
          </label>
          <input
            id="session-id"
            v-model="sessionId"
            inputmode="numeric"
            :placeholder="t('checkout.sessionPlaceholder')"
            required
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
          />
        </div>

        <div class="space-y-2">
          <label for="delivery-address" class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            <MapPin class="h-3.5 w-3.5 text-[#c2410c]" />
            Complete address
          </label>
          <textarea
            id="delivery-address"
            v-model="address"
            rows="3"
            placeholder="Street, house/building, area, city..."
            required
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15 resize-y"
          />
        </div>

        <div class="space-y-2">
          <label for="table-id" class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            <Hash class="h-3.5 w-3.5 text-[#c2410c]" />
            Table
          </label>
          <select
            id="table-id"
            v-model="tableId"
            required
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
          >
            <option value="" disabled>{{ tablesLoading ? 'Loading tables...' : 'Select a table' }}</option>
            <option v-for="table in tables" :key="table.id" :value="table.id">
              {{ tableLabel(table) }}
            </option>
          </select>
        </div>

        <div class="space-y-2">
          <label for="notes" class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            <MessageSquareText class="h-3.5 w-3.5 text-[#c2410c]" />
            {{ t('checkout.notesLabel') }}
            <span class="font-normal normal-case tracking-normal text-[#858d7f]">{{ t('checkout.optional') }}</span>
          </label>
          <textarea
            id="notes"
            v-model="notes"
            rows="4"
            :placeholder="t('checkout.notesPlaceholder')"
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15 resize-y"
          />
        </div>

        <div
          v-if="error"
          class="flex items-start gap-2.5 rounded-xl border border-[#ecd5ca] bg-[#fff5f0] px-4 py-3 text-sm text-[#8a452d]"
          role="alert"
        >
          <AlertCircle class="h-4 w-4 mt-0.5 shrink-0 text-[#b45a3c]" />
          <span>{{ tr(error) }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="submit"
            :disabled="loading"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#9a3412] hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
          >
            <span>{{ loading ? t('checkout.placingOrder') : t('checkout.placeOrder') }}</span>
            <ArrowRight v-if="!loading" class="h-4 w-4" />
          </button>

          <RouterLink
            to="/cart"
            class="inline-flex items-center gap-1.5 text-xs font-semibold !text-[#c2410c] hover:!text-[#231915]"
          >
            <ArrowLeft class="h-3.5 w-3.5" />
            {{ t('checkout.backToCart') }}
          </RouterLink>
        </div>
      </div>

      <aside class="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-24 rounded-3xl border border-[#e8ddd2] bg-[#fffcfa] p-6 sm:p-7 shadow-lg shadow-[#231915]/6 space-y-5">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
            {{ t('checkout.orderEyebrow') }}
          </span>
          <h2 class="font-display mt-1 text-2xl font-bold text-[#231915]">
            {{ t('checkout.onTable') }}
          </h2>
        </div>

        <div class="space-y-3">
          <div
            v-for="item in cart.items"
            :key="item.id"
            class="flex items-start justify-between gap-3 text-sm"
          >
            <span class="text-[#596153]">
              <b class="mr-1 font-bold text-[#c2410c] tabular-nums">{{ item.quantity }}×</b>
              {{ tr(item.name) }}
            </span>
            <strong class="shrink-0 font-semibold text-[#231915] tabular-nums">
              {{ money(item.price * item.quantity) }}
            </strong>
          </div>
        </div>

        <div class="h-px w-full bg-[#e8eae2]" />

        <div class="space-y-2.5 text-sm">
          <div class="flex items-center justify-between text-[#6b7266]">
            <span>{{ t('cart.subtotal') }}</span>
            <b class="font-semibold text-[#231915] tabular-nums">{{ money(total) }}</b>
          </div>
          <div class="flex items-center justify-between text-[#6b7266]">
            <span>{{ t('checkout.taxService') }}</span>
            <span>{{ t('checkout.includedPayment') }}</span>
          </div>
        </div>

        <div class="h-px w-full bg-[#e8eae2]" />

        <div class="flex items-center justify-between">
          <span class="text-sm font-bold text-[#231915]">{{ t('checkout.dueRestaurant') }}</span>
          <strong class="text-2xl font-bold text-[#c2410c] tabular-nums">{{ money(total) }}</strong>
        </div>

        <div class="flex items-center gap-2 rounded-xl bg-[#fff5ee] px-3.5 py-2.5 text-xs font-medium text-[#9a3412]">
          <ChefHat class="h-4 w-4 text-[#ea580c]" />
          <span>{{ t('checkout.freshNote') }}</span>
        </div>
      </aside>
    </form>
  </section>
</template>
