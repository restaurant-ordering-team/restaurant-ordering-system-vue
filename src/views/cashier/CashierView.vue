<script setup>
import { computed, onMounted, ref } from 'vue'
import { LogOut, RefreshCw, Search, WalletCards } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { orderApi } from '../../api/orderApi'
import { paymentApi } from '../../api/paymentApi'
import { tableApi } from '../../api/tableApi'
import { clearAuthToken } from '../../api/tokenStorage'

const router = useRouter()
const orders = ref([])
const sessionLedger = ref({})
const tables = ref([])
const loading = ref(false)
const payingId = ref(null)
const error = ref('')
const query = ref('')
const method = ref('CASH')
const filter = ref('Unpaid')

const money = (value) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))
const amount = (order) => Number(order.totalAmount ?? order.total ?? order.amount ?? order.grandTotal ?? 0)
const orderId = (order) => order.id ?? order._id
const sessionId = (order) => order.sessionId ?? order.diningSessionId ?? order.diningSession?.id
const sessionPaid = (id) => Number(sessionLedger.value[String(id)]?.payments?.reduce((sum, payment) => sum + Number(payment.amount || 0), 0) || 0)
const sessionTotal = (id, sessionOrders) => {
  const session = sessionLedger.value[String(id)]?.session
  return Number(session?.totalAmount ?? sessionOrders.reduce((sum, order) => sum + amount(order), 0))
}
const sessionRows = computed(() => {
  const grouped = new Map()
  orders.value.forEach((order) => {
    const id = sessionId(order)
    if (id == null) return
    const key = String(id)
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key).push(order)
  })
  return [...grouped.entries()].map(([id, sessionOrders]) => {
    const session = sessionLedger.value[id]?.session || {}
    const total = sessionTotal(id, sessionOrders)
    const paidAmount = sessionPaid(id)
    return {
      id,
      orders: sessionOrders,
      table: tables.value.find((table) => String(table.id ?? table._id) === String(session.tableId))?.tableNumber,
      total,
      paidAmount,
      remaining: Math.max(0, total - paidAmount),
      paid: String(session.status || '').toUpperCase() === 'CLOSED' || (total > 0 && paidAmount >= total),
      status: session.status || 'Open',
    }
  })
})
const visibleSessions = computed(() => sessionRows.value.filter((row) => {
  const matchesStatus = filter.value === 'All' || (filter.value === 'Paid' ? row.paid : !row.paid)
  const text = `${row.id} ${row.table || ''} ${row.orders.map(orderId).join(' ')}`.toLowerCase()
  return matchesStatus && text.includes(query.value.toLowerCase())
}))
const paidCount = computed(() => sessionRows.value.filter((row) => row.paid).length)
const unpaidCount = computed(() => sessionRows.value.filter((row) => !row.paid).length)
const totalCollected = computed(() => sessionRows.value.reduce((sum, row) => sum + row.paidAmount, 0))

function unwrapList(value, keys = ['content', 'items', 'results', 'data']) {
  let current = value
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current
    if (!current || typeof current !== 'object') return []
    const key = keys.find((candidate) => Object.hasOwn(current, candidate))
    if (!key) return []
    current = current[key]
  }
  return Array.isArray(current) ? current : []
}

async function loadOrders() {
  loading.value = true
  error.value = ''
  try {
    const [orderResponse, tableResponse] = await Promise.all([orderApi.getAll(), tableApi.getAll()])
    const nextOrders = unwrapList(orderResponse.data, ['content', 'orders', 'items', 'results', 'data'])
    tables.value = unwrapList(tableResponse.data, ['content', 'tables', 'items', 'results', 'data'])
    const ids = [...new Set(nextOrders.map(sessionId).filter((id) => id != null).map(String))]
    const sessionResults = await Promise.all(ids.map(async (id) => {
      const [sessionResponse, paymentResponse] = await Promise.all([
        tableApi.getSession(id),
        paymentApi.getBySession(id),
      ])
      return [id, {
        session: sessionResponse.data?.session || sessionResponse.data,
        payments: unwrapList(paymentResponse.data, ['content', 'payments', 'items', 'results', 'data']),
      }]
    }))
    sessionLedger.value = Object.fromEntries(sessionResults)
    orders.value = nextOrders
  } catch (err) {
    error.value = err.response?.data?.message || 'Could not load orders. Check your API connection and try again.'
  } finally {
    loading.value = false
  }
}

async function collectPayment(row) {
  if (!row.id || row.remaining <= 0) {
    error.value = `Dining session ${row.id} has no balance to collect.`
    return
  }
  payingId.value = row.id
  error.value = ''
  try {
    const session = sessionLedger.value[row.id]?.session
    if (String(session?.status || '').toUpperCase() === 'OPEN') {
      await tableApi.billSession(Number(row.id), { discountAmount: 0, taxRate: 0 })
    }
    await paymentApi.create({
      sessionId: Number(row.id),
      amount: row.remaining,
      amountTendered: row.remaining,
      method: method.value,
    })
    await loadOrders()
  } catch (err) {
    error.value = err.response?.data?.message || 'Payment could not be recorded. Please retry.'
  } finally {
    payingId.value = null
  }
}

function logout() {
  clearAuthToken()
  localStorage.removeItem('user')
  router.push('/login')
}

onMounted(loadOrders)
</script>

<template>
  <main class="cashier-workspace min-h-screen bg-[#faf8f5] text-[#231915]">
    <header class="flex min-h-[62px] items-center justify-between border-b border-[#e8dfd6] bg-[#fffcfa] px-5 py-3 md:px-7">
      <div class="flex items-center gap-3">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-orange-700 text-white"><WalletCards :size="21" /></span>
        <div><h1 class="text-lg font-bold">Grand Central Bistro</h1><p class="text-xs text-stone-500">Cashier workspace</p></div>
      </div>
      <button class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100" @click="logout"><LogOut :size="16" /> Sign out</button>
    </header>
    <div class="mx-auto max-w-7xl px-5 py-7 md:px-7">
      <div class="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p class="text-xs font-bold uppercase tracking-widest text-orange-700">Front desk</p><h2 class="mt-1 text-3xl font-bold">Payments</h2><p class="mt-1 text-sm text-stone-500">Review restaurant orders and record customer payments.</p></div>
        <button class="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-stone-50" :disabled="loading" @click="loadOrders"><RefreshCw :size="16" :class="loading ? 'animate-spin' : ''" /> Refresh</button>
      </div>
      <div class="mb-6 grid gap-4 sm:grid-cols-3">
        <article class="rounded-2xl border border-stone-200 bg-white p-5"><p class="text-sm text-stone-500">Unpaid orders</p><strong class="mt-2 block text-2xl">{{ unpaidCount }}</strong></article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5"><p class="text-sm text-stone-500">Paid orders</p><strong class="mt-2 block text-2xl">{{ paidCount }}</strong></article>
        <article class="rounded-2xl border border-stone-200 bg-white p-5"><p class="text-sm text-stone-500">Recorded payments</p><strong class="mt-2 block text-2xl">{{ money(totalCollected) }}</strong></article>
      </div>
      <div class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
        <label class="flex min-w-56 flex-1 items-center gap-2 rounded-xl border border-stone-200 px-3"><Search :size="17" class="text-stone-400" /><input v-model="query" class="h-10 w-full outline-none" placeholder="Search order, table or guest" /></label>
        <select v-model="method" class="h-10 rounded-xl border border-stone-200 bg-white px-3 text-sm"><option value="CASH">Cash</option><option value="CARD">Card</option><option value="KHQR">KHQR</option><option value="ABA_PAY">ABA Pay</option></select>
        <div class="flex gap-1 rounded-xl bg-stone-100 p-1"><button v-for="item in ['Unpaid', 'Paid', 'All']" :key="item" class="rounded-lg px-3 py-2 text-sm font-semibold" :class="filter === item ? 'bg-white text-orange-800 shadow-sm' : 'text-stone-500'" @click="filter = item">{{ item }}</button></div>
      </div>
      <p v-if="error" class="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
      <div class="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div v-if="loading && !orders.length" class="p-12 text-center text-stone-500">Loading orders…</div>
        <div v-else-if="!visibleSessions.length" class="p-12 text-center text-stone-500">No {{ filter.toLowerCase() }} sessions found.</div>
        <div v-else class="divide-y divide-stone-100">
          <article v-for="row in visibleSessions" :key="row.id" class="flex flex-wrap items-center justify-between gap-4 p-5">
            <div class="min-w-44"><p class="font-bold">Session #{{ row.id }}</p><p class="mt-1 text-sm text-stone-500">{{ row.table ? `Table ${row.table}` : 'Table not specified' }} · {{ row.orders.length }} order{{ row.orders.length === 1 ? '' : 's' }}</p></div>
            <div class="text-sm"><p class="font-semibold">{{ money(row.total) }}</p><p class="mt-1 text-stone-500">{{ row.paid ? 'Paid' : `${money(row.remaining)} remaining` }}</p></div>
            <span class="rounded-full px-3 py-1 text-xs font-bold" :class="row.paid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'">{{ row.paid ? 'Paid' : row.status }}</span>
            <button v-if="!row.paid" class="rounded-xl bg-orange-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-800 disabled:opacity-60" :disabled="payingId === row.id || row.remaining <= 0" @click="collectPayment(row)">{{ payingId === row.id ? 'Recording…' : 'Record payment' }}</button>
            <span v-else class="px-4 py-2 text-sm font-semibold text-emerald-700">Payment received</span>
          </article>
        </div>
      </div>
    </div>
  </main>
</template>

<style>
.cashier-workspace {
  min-height: 100dvh;
  background:
    radial-gradient(ellipse at 92% 0%, rgba(251, 146, 60, .11), transparent 31rem),
    #faf8f5;
}
.cashier-workspace > header {
  position: sticky;
  top: 0;
  z-index: 20;
  box-shadow: 0 1px 0 rgba(60, 40, 28, .04), 0 8px 24px rgba(60, 40, 28, .035);
}
.cashier-workspace > div > div:first-child h2 {
  letter-spacing: -.045em;
}
.cashier-workspace article.rounded-2xl {
  position: relative;
  overflow: hidden;
  border-color: #eadfd5;
  box-shadow: 0 2px 8px rgba(53, 35, 23, .035);
  transition: border-color .18s ease, box-shadow .18s ease, transform .18s ease;
}
.cashier-workspace article.rounded-2xl:hover {
  border-color: #e7c4ad;
  box-shadow: 0 8px 22px rgba(53, 35, 23, .07);
  transform: translateY(-1px);
}
.cashier-workspace article.rounded-2xl > p:first-child {
  font-weight: 600;
}
.cashier-workspace article.rounded-2xl > strong {
  letter-spacing: -.04em;
  font-variant-numeric: tabular-nums;
}
.cashier-workspace article.flex.flex-wrap {
  transition: background-color .16s ease;
}
.cashier-workspace article.flex.flex-wrap:hover {
  background: #fffaf6;
}
.cashier-workspace button,
.cashier-workspace select,
.cashier-workspace input {
  transition: border-color .16s ease, background-color .16s ease, box-shadow .16s ease, color .16s ease;
}
.cashier-workspace button:focus-visible,
.cashier-workspace input:focus-visible,
.cashier-workspace select:focus-visible {
  outline: 3px solid rgba(194, 65, 12, .25);
  outline-offset: 2px;
}
@media (max-width: 640px) {
  .cashier-workspace > div {
    padding-top: 1.5rem;
    padding-bottom: 2rem;
  }
  .cashier-workspace article.flex.flex-wrap {
    align-items: flex-start;
    padding: 1rem;
  }
}
</style>
