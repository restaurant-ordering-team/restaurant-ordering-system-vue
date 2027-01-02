<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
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
import { menuItemApi } from '../../api/menuItemApi'
import { tableApi } from '../../api/tableApi'
import { useCartStore } from '../../stores/cart'
import { useI18n } from '../../stores/i18n'

const cart = useCartStore()
const items = cart.items
const route = useRoute()
const router = useRouter()
const { t, tr } = useI18n()
const tableNumber = ref(String(route.query.tableNumber || ''))
const tableOptions = ref([])
const tableLoading = ref(false)
const tableLoadError = ref('')
const customerLocation = ref('')
const notes = ref('')
const loading = ref(false)
const error = ref('')

const money = (value) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))
const total = cart.subtotal

function unwrapTables(value) {
  let current = value
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current
    if (!current || typeof current !== 'object') return []
    current = current.content ?? current.tables ?? current.menuItems ?? current.items ?? current.data ?? current.results
  }
  return Array.isArray(current) ? current : []
}

async function loadTables() {
  tableLoading.value = true
  tableLoadError.value = ''
  try {
    const { data } = await tableApi.getPublicAll()
    const seen = new Set()
    tableOptions.value = unwrapTables(data)
      .map((table) => ({ tableNumber: Number(table.tableNumber), seats: Number(table.seats || 0) }))
      .filter((table) => {
        if (!Number.isInteger(table.tableNumber) || table.tableNumber < 1 || seen.has(table.tableNumber)) return false
        seen.add(table.tableNumber)
        return true
      })
      .sort((a, b) => a.tableNumber - b.tableNumber)
  } catch {
    tableLoadError.value = 'Could not load the table list. Refresh the page and try again.'
  } finally {
    tableLoading.value = false
  }
}

onMounted(loadTables)

function rememberOrder(order) {
  try {
    const saved = JSON.parse(localStorage.getItem('guestOrders') || '[]')
    const previousOrders = Array.isArray(saved) ? saved : []
    localStorage.setItem('guestOrders', JSON.stringify([order, ...previousOrders].slice(0, 50)))
  } catch {
    // Local history is only a convenience.
  }
}

function orderErrorMessage(error) {
  const message = error.response?.data?.message || error.message || ''
  if (/no open dining session|session that is not open|only an open session/i.test(message)) {
    return 'We could not open the table session just now. Your cart is still saved. Please try again or ask restaurant staff for help.'
  }
  if (/table not found/i.test(message)) {
    return 'We could not find that table number. Check the number printed on your table and try again.'
  }
  return message || 'We couldn’t place your order. Check that your dining session is open and try again.'
}

async function resolveCartItems() {
  const { data } = await menuItemApi.getAll()
  const liveItems = unwrapTables(data).filter((item) => item.isAvailable !== false)
  const byId = new Map(liveItems.map((item) => [String(item.id ?? item._id), item]))
  const byName = new Map()
  liveItems.forEach((item) => {
    const key = String(item.name || '').trim().toLowerCase()
    if (!key) return
    byName.set(key, [...(byName.get(key) || []), item])
  })

  return items.value.map((cartItem) => {
    const nameKey = String(cartItem.name || '').trim().toLowerCase()
    const matches = byName.get(nameKey) || []
    const item = byId.get(String(cartItem.id)) || (matches.length === 1 ? matches[0] : null)
    const menuItemId = Number(item?.id ?? item?._id)
    if (!Number.isSafeInteger(menuItemId) || menuItemId < 1) {
      throw new Error('Your cart contains an item that is no longer in the live menu. Remove it and add it again.')
    }
    cartItem.id = menuItemId
    cartItem.name = item.name
    cartItem.price = Number(item.price)
    return { menuItemId, quantity: cartItem.quantity }
  })
}

async function submitOrder() {
  error.value = ''
  if (!items.value.length) {
    error.value = 'Your cart is empty.'
    return
  }
  if (!Number.isInteger(Number(tableNumber.value)) || Number(tableNumber.value) < 1) {
    error.value = 'Select the number printed on your table.'
    return
  }
  if (!tableOptions.value.some((table) => table.tableNumber === Number(tableNumber.value))) {
    error.value = 'Choose a table from the list.'
    return
  }
  loading.value = true
  try {
    const orderItems = await resolveCartItems()
    const location = customerLocation.value.trim()
    const remarks = [location ? `Location: ${location}` : '', notes.value.trim()].filter(Boolean).join(' · ').slice(0, 255)
    const payload = {
      tableNumber: Number(tableNumber.value),
      remarks,
      items: orderItems,
    }
    const { data } = await orderApi.create(payload)
    const order = data?.data || data
    const id = order?.id ?? order?._id
    const guestOrder = {
      id: id ?? `local-${Date.now()}`,
      items: items.value.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price })),
      totalAmount: total.value,
      status: order?.status || 'Pending',
      createdAt: order?.createdAt || new Date().toISOString(),
      remarks,
      tableNumber: Number(tableNumber.value),
    }
    rememberOrder(guestOrder)
    cart.clear()
    router.push({ name: 'orders', query: { placed: id || '1' } })
  } catch (e) {
    error.value = orderErrorMessage(e)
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
      <p class="text-sm font-medium text-[#c2410c]">
        {{ tr('You can place your order without creating an account.') }}
      </p>
    </div>

    <div
      v-if="!items.length"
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
          <label id="table-number-label" class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            <Hash class="h-3.5 w-3.5 text-[#c2410c]" />
            {{ tr('Your table number') }}
          </label>
          <div class="grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-labelledby="table-number-label">
            <button
              v-for="table in tableOptions"
              :key="table.tableNumber"
              type="button"
              :aria-pressed="Number(tableNumber) === table.tableNumber"
              class="flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-sm font-semibold transition-colors"
              :class="Number(tableNumber) === table.tableNumber
                ? 'border-[#c2410c] bg-[#fff3eb] text-[#9a3412] ring-2 ring-[#c2410c]/15'
                : 'border-[#dce0d5] bg-[#faf8f5] text-[#434f3d] hover:border-[#c2410c]/50 hover:bg-white'"
              @click="tableNumber = String(table.tableNumber)"
            >
              <span>{{ tr('Table') }} {{ table.tableNumber }}</span>
              <span v-if="table.seats" class="text-[10px] font-medium opacity-70">{{ table.seats }} {{ tr('seats') }}</span>
            </button>
          </div>
          <p v-if="tableLoading" class="text-xs text-[#858d7f]" role="status">{{ tr('Loading tables…') }}</p>
          <p v-else-if="tableLoadError" class="text-xs text-[#a33b27]" role="alert">{{ tr(tableLoadError) }}</p>
          <p v-else-if="!tableOptions.length" class="text-xs text-[#a33b27]" role="alert">{{ tr('No tables are configured yet. Ask restaurant staff for help.') }}</p>
          <div class="flex items-start gap-3 rounded-2xl border border-[#ead9c9] bg-[#fff8f1] p-4">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#c2410c] shadow-xs">
              <ChefHat class="h-4 w-4" />
            </span>
            <div>
              <p class="text-xs font-bold text-[#513323]">{{ tr('Your order goes straight to the kitchen') }}</p>
              <p class="mt-1 text-xs leading-relaxed text-[#806958]">
                {{ tr('Choose the number printed on your table, then place your order. The kitchen receives it right away.') }}
              </p>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <label for="customer-location" class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            <MapPin class="h-3.5 w-3.5 text-[#c2410c]" />
            {{ tr('Optional location detail') }}
          </label>
          <p class="text-xs text-[#858d7f]">{{ tr('Add a nearby landmark to help the waiter find you.') }}</p>
          <input
            id="customer-location"
            v-model.trim="customerLocation"
            maxlength="100"
            :placeholder="tr('e.g. patio near the window')"
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
          />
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
          aria-live="polite"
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
            v-for="item in items"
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
