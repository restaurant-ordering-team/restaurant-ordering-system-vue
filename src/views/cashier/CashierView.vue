<script setup>
import { computed, onMounted, ref } from 'vue'
import { Banknote, CalendarClock, CheckCircle2, Clock3, CreditCard, LogOut, RefreshCw, Search, UtensilsCrossed } from 'lucide-vue-next'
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
const checkoutSession = ref(null)
const amountTendered = ref('')
const paymentReference = ref('')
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
const totalDue = computed(() => sessionRows.value.reduce((sum, row) => sum + row.remaining, 0))
const paymentHistory = computed(() => Object.entries(sessionLedger.value)
  .flatMap(([session, ledger]) => (ledger.payments || []).map((payment) => ({ ...payment, session })))
  .sort((a, b) => new Date(b.paidAt || b.createdAt || 0).getTime() - new Date(a.paidAt || a.createdAt || 0).getTime()))
const changeDue = computed(() => Math.max(0, Number(amountTendered.value || 0) - Number(checkoutSession.value?.remaining || 0)))
const canSubmitPayment = computed(() => {
  if (!checkoutSession.value || payingId.value) return false
  const tendered = Number(amountTendered.value)
  if (!Number.isFinite(tendered) || tendered < checkoutSession.value.remaining) return false
  return method.value === 'CASH' || Math.abs(tendered - checkoutSession.value.remaining) < 0.005
})
const todayLabel = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
const paymentDate = (value) => {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date)
    : 'Date unavailable'
}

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

function collectPayment(row) {
  if (!row.id || row.remaining <= 0) {
    error.value = `Dining session ${row.id} has no balance to collect.`
    return
  }
  error.value = ''
  checkoutSession.value = row
  amountTendered.value = row.remaining.toFixed(2)
  paymentReference.value = ''
}

async function submitPayment() {
  const row = checkoutSession.value
  if (!row || !canSubmitPayment.value) return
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
      amountTendered: Number(amountTendered.value),
      method: method.value,
      paymentReference: paymentReference.value.trim() || undefined,
    })
    checkoutSession.value = null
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
    <header class="cashier-topbar flex min-h-[68px] items-center justify-between border-b border-[#eee4dc] bg-white/90 px-5 py-3 md:px-8">
      <div class="flex items-center gap-3">
        <span class="grid h-10 w-10 place-items-center rounded-xl border border-[#ea580c]/30 bg-[#c2410c] text-white shadow-sm shadow-[#c2410c]/20"><UtensilsCrossed :size="20" /></span>
        <div><h1 class="text-base font-extrabold tracking-tight">Grand Central Bistro</h1><p class="text-xs text-stone-500">Point of sale <span class="mx-1.5 text-stone-300">/</span> Cashier</p></div>
      </div>
      <div class="flex items-center gap-2 sm:gap-4"><span class="hidden text-sm text-stone-500 sm:block">{{ todayLabel }}</span><span class="h-5 w-px bg-stone-200" /><button class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900" @click="logout"><LogOut :size="16" /> <span class="hidden sm:inline">Sign out</span></button></div>
    </header>
    <div class="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
      <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p class="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#a33b17]"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Front desk</p><h2 class="text-3xl font-extrabold tracking-[-.045em] md:text-4xl">Payments</h2><p class="mt-2 max-w-xl text-sm text-stone-500">Track dining sessions, collect balances, and keep today’s payments in view.</p></div>
        <button class="flex items-center gap-2 rounded-xl border border-[#e8ddd4] bg-white px-4 py-2.5 text-sm font-bold text-stone-700 shadow-sm hover:border-stone-300 hover:bg-stone-50 disabled:opacity-60" :disabled="loading" @click="loadOrders"><RefreshCw :size="16" :class="loading ? 'animate-spin' : ''" /> {{ loading ? 'Refreshing' : 'Refresh' }}</button>
      </div>
      <div class="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article class="cashier-stat"><span class="stat-icon bg-amber-50 text-amber-700"><Clock3 :size="19" /></span><div><p>Awaiting payment</p><strong>{{ unpaidCount }}</strong><small>dining sessions</small></div></article>
        <article class="cashier-stat"><span class="stat-icon bg-emerald-50 text-emerald-700"><CheckCircle2 :size="19" /></span><div><p>Paid sessions</p><strong>{{ paidCount }}</strong><small>settled in total</small></div></article>
        <article class="cashier-stat"><span class="stat-icon bg-orange-50 text-orange-700"><Banknote :size="19" /></span><div><p>Balance due</p><strong class="!text-[1.55rem]">{{ money(totalDue) }}</strong><small>across unpaid sessions</small></div></article>
        <article class="cashier-stat"><span class="stat-icon bg-stone-100 text-stone-700"><CreditCard :size="19" /></span><div><p>Payments collected</p><strong class="!text-[1.55rem]">{{ money(totalCollected) }}</strong><small>across all sessions</small></div></article>
      </div>
      <section class="overflow-hidden rounded-[22px] border border-[#e9dfd7] bg-white shadow-[0_8px_28px_rgba(53,35,23,.045)]">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 px-5 py-5 md:px-6">
        <div><h3 class="text-lg font-extrabold tracking-tight">Dining sessions</h3><p class="mt-1 text-sm text-stone-500">Find a bill and record its outstanding balance.</p></div>
        <span class="rounded-full bg-stone-100 px-3 py-1.5 text-xs font-bold text-stone-600">{{ visibleSessions.length }} {{ visibleSessions.length === 1 ? 'session' : 'sessions' }}</span>
      </div>
      <div class="grid gap-3 border-b border-stone-100 bg-[#fdfcfb] p-4 md:grid-cols-[minmax(220px,1fr)_auto_auto] md:px-6">
        <label class="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#e9dfd7] bg-white px-3.5"><Search :size="17" class="shrink-0 text-stone-400" /><input v-model="query" class="h-11 w-full text-sm outline-none placeholder:text-stone-400" placeholder="Search session, table, or order" aria-label="Search dining sessions" /></label>
        <label class="flex items-center gap-2 rounded-xl border border-[#e9dfd7] bg-white px-3"><CreditCard :size="16" class="text-stone-400" /><select v-model="method" class="h-11 bg-transparent pr-2 text-sm font-semibold outline-none" aria-label="Payment method"><option value="CASH">Cash</option><option value="CARD">Card</option><option value="KHQR">KHQR</option><option value="ABA_PAY">ABA Pay</option></select></label>
        <div class="flex gap-1 rounded-xl bg-stone-100 p-1" aria-label="Filter sessions"><button v-for="item in ['Unpaid', 'Paid', 'All']" :key="item" class="rounded-lg px-3.5 py-2 text-sm font-bold" :class="filter === item ? 'bg-white text-[#9b3515] shadow-sm' : 'text-stone-500 hover:text-stone-800'" @click="filter = item">{{ item }}</button></div>
      </div>
      <p v-if="error" role="alert" class="mx-5 mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700 md:mx-6">{{ error }}</p>
      <div v-if="loading && !orders.length" class="p-14 text-center text-sm text-stone-500">Loading dining sessions…</div>
      <div v-else-if="!visibleSessions.length" class="px-6 py-16 text-center"><span class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-stone-100 text-stone-500"><Search :size="20" /></span><h4 class="mt-4 font-bold">No sessions found</h4><p class="mt-1 text-sm text-stone-500">Try another filter or search term.</p></div>
      <div v-else>
        <div class="hidden grid-cols-[minmax(190px,1.25fr)_minmax(110px,.7fr)_minmax(110px,.7fr)_minmax(105px,.7fr)_auto] items-center gap-4 border-b border-stone-100 bg-[#fdfcfb] px-6 py-3 text-[10px] font-bold uppercase tracking-[.12em] text-stone-400 md:grid"><span>Session</span><span>Bill total</span><span>Paid</span><span>Balance due</span><span class="text-right">Status / action</span></div>
        <div class="max-h-[560px] divide-y divide-stone-100 overflow-y-auto">
        <article v-for="row in visibleSessions" :key="row.id" class="cashier-session grid gap-4 px-5 py-5 md:grid-cols-[minmax(190px,1.25fr)_minmax(110px,.7fr)_minmax(110px,.7fr)_minmax(105px,.7fr)_auto] md:items-center md:px-6">
          <div class="flex items-center gap-3"><span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f8eee8] text-sm font-extrabold text-[#9b3515]">{{ row.table || '—' }}</span><div class="min-w-0"><p class="truncate font-extrabold">Session #{{ row.id }}</p><p class="mt-1 text-xs text-stone-500">{{ row.table ? `Table ${row.table}` : 'Table not specified' }} <span class="mx-1">·</span> {{ row.orders.length }} order{{ row.orders.length === 1 ? '' : 's' }}</p></div></div>
          <div class="flex items-center justify-between gap-3 md:block"><span class="text-xs font-semibold text-stone-400 md:hidden">Bill total</span><p class="text-sm font-bold tabular-nums">{{ money(row.total) }}</p></div>
          <div class="flex items-center justify-between gap-3 md:block"><span class="text-xs font-semibold text-stone-400 md:hidden">Paid so far</span><p class="text-sm font-semibold tabular-nums text-stone-700">{{ money(row.paidAmount) }}</p></div>
          <div class="flex items-center justify-between gap-3 md:block"><span class="text-xs font-semibold text-stone-400 md:hidden">Balance due</span><p class="text-sm font-extrabold tabular-nums" :class="row.paid ? 'text-emerald-700' : 'text-[#9b3515]'">{{ money(row.remaining) }}</p></div>
          <div class="flex items-center justify-between gap-3 md:justify-end"><span class="rounded-full px-3 py-1.5 text-xs font-bold" :class="row.paid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'"><span class="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current" />{{ row.paid ? 'Paid' : row.status }}</span><button v-if="!row.paid" class="min-w-[142px] rounded-xl bg-[#a33b17] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#842e11] disabled:cursor-wait disabled:opacity-60" :disabled="payingId === row.id || row.remaining <= 0" @click="collectPayment(row)">{{ payingId === row.id ? 'Recording…' : `Collect ${money(row.remaining)}` }}</button><span v-else class="flex min-w-[142px] items-center justify-center gap-1.5 py-2 text-sm font-bold text-emerald-700"><CheckCircle2 :size="16" /> Settled</span></div>
        </article>
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 bg-[#fdfcfb] px-5 py-3.5 text-xs text-stone-500 md:px-6"><span>Select a session to review its bill and collect payment.</span><span class="font-semibold">Method: {{ method.replace('_', ' ') }}</span></div>
      </section>
      <section class="mt-7 overflow-hidden rounded-[22px] border border-[#e9dfd7] bg-white shadow-[0_8px_28px_rgba(53,35,23,.045)]">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-5 py-5 md:px-6"><div class="flex items-center gap-3"><span class="grid h-10 w-10 place-items-center rounded-xl bg-[#f8eee8] text-[#9b3515]"><CalendarClock :size="19" /></span><div><h3 class="text-lg font-extrabold tracking-tight">Payment history</h3><p class="mt-1 text-sm text-stone-500">Completed transactions and their timestamps.</p></div></div><span class="rounded-full bg-stone-100 px-3 py-1.5 text-xs font-bold text-stone-600">{{ paymentHistory.length }} {{ paymentHistory.length === 1 ? 'payment' : 'payments' }}</span></div>
        <div v-if="loading && !orders.length" class="space-y-3 px-5 py-5 md:px-6" aria-label="Loading payment history"><div v-for="item in 3" :key="item" class="h-12 animate-pulse rounded-xl bg-stone-100" /></div>
        <div v-else-if="!paymentHistory.length" class="px-6 py-10 text-center"><p class="text-sm font-semibold text-stone-700">No payments recorded yet</p><p class="mt-1 text-xs text-stone-500">Completed transactions will appear here.</p></div>
        <div v-else>
          <div class="divide-y divide-stone-100 sm:hidden">
            <article v-for="(payment, index) in paymentHistory" :key="payment.id ?? `${payment.session}-${payment.paidAt}-${index}`" class="px-5 py-4">
              <div class="flex items-start justify-between gap-3"><div><p class="font-extrabold text-stone-800">Session #{{ payment.session }}</p><p class="mt-1 flex items-center gap-1.5 text-xs text-stone-500"><CalendarClock :size="13" />{{ paymentDate(payment.paidAt || payment.createdAt) }}</p></div><strong class="whitespace-nowrap text-sm font-extrabold tabular-nums text-emerald-700">{{ money(payment.amount) }}</strong></div>
              <div class="mt-3 flex flex-wrap items-center gap-2"><span class="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-600">{{ String(payment.method || 'Unknown').replaceAll('_', ' ') }}</span><span v-if="payment.paymentReference" class="max-w-full truncate text-xs text-stone-500">Ref: {{ payment.paymentReference }}</span></div>
            </article>
          </div>
          <div class="hidden overflow-x-auto sm:block">
          <table class="w-full min-w-[680px] text-left"><thead class="bg-[#fdfcfb] text-[10px] font-bold uppercase tracking-[.12em] text-stone-400"><tr><th class="px-5 py-3.5 md:px-6">Date and time</th><th class="px-4 py-3.5">Session</th><th class="px-4 py-3.5">Method</th><th class="px-4 py-3.5">Reference</th><th class="px-5 py-3.5 text-right md:px-6">Amount paid</th></tr></thead><tbody class="divide-y divide-stone-100"><tr v-for="(payment, index) in paymentHistory" :key="payment.id ?? `${payment.session}-${payment.paidAt}-${index}`" class="text-sm hover:bg-[#fffaf6]"><td class="whitespace-nowrap px-5 py-4 font-medium text-stone-700 md:px-6">{{ paymentDate(payment.paidAt || payment.createdAt) }}</td><td class="px-4 py-4 font-bold text-stone-800">#{{ payment.session }}</td><td class="px-4 py-4"><span class="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-600">{{ String(payment.method || 'Unknown').replaceAll('_', ' ') }}</span></td><td class="max-w-44 truncate px-4 py-4 text-stone-500">{{ payment.paymentReference || '—' }}</td><td class="whitespace-nowrap px-5 py-4 text-right font-extrabold tabular-nums text-emerald-700 md:px-6">{{ money(payment.amount) }}</td></tr></tbody></table>
          </div>
        </div>
      </section>
    </div>
    <div v-if="checkoutSession" class="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" @click.self="checkoutSession = null" @keydown.esc="checkoutSession = null">
      <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" class="w-full max-w-lg rounded-t-[26px] border border-white/70 bg-white p-5 shadow-2xl sm:rounded-[26px] sm:p-7">
        <div class="flex items-start justify-between gap-4"><div><p class="text-xs font-bold uppercase tracking-[.15em] text-[#a33b17]">Checkout</p><h3 id="checkout-title" class="mt-1 text-2xl font-extrabold tracking-tight">Collect payment</h3><p class="mt-1 text-sm text-stone-500">Session #{{ checkoutSession.id }}<span v-if="checkoutSession.table"> · Table {{ checkoutSession.table }}</span></p></div><button class="grid h-9 w-9 place-items-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200" aria-label="Close checkout" :disabled="payingId === checkoutSession.id" @click="checkoutSession = null"><span class="text-xl leading-none">×</span></button></div>
        <div class="mt-6 rounded-2xl bg-[#faf7f4] p-4"><div class="flex justify-between text-sm text-stone-500"><span>Bill total</span><strong class="font-semibold text-stone-800">{{ money(checkoutSession.total) }}</strong></div><div class="mt-2 flex justify-between text-sm text-stone-500"><span>Already paid</span><strong class="font-semibold text-stone-800">{{ money(checkoutSession.paidAmount) }}</strong></div><div class="mt-4 flex items-end justify-between border-t border-stone-200 pt-4"><span class="text-sm font-bold text-stone-700">Amount due</span><strong class="text-2xl font-extrabold tracking-tight text-[#9b3515]">{{ money(checkoutSession.remaining) }}</strong></div></div>
        <div class="mt-5 grid gap-4">
          <label class="grid gap-2 text-sm font-bold text-stone-700">Payment method<select v-model="method" class="h-12 rounded-xl border border-stone-200 bg-white px-3.5 text-sm font-semibold outline-none focus:border-orange-500"><option value="CASH">Cash</option><option value="CARD">Card</option><option value="KHQR">KHQR</option><option value="ABA_PAY">ABA Pay</option></select></label>
          <label class="grid gap-2 text-sm font-bold text-stone-700">{{ method === 'CASH' ? 'Cash received' : 'Payment amount' }}<div class="relative"><span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-400">$</span><input v-model="amountTendered" type="number" min="0.01" step="0.01" inputmode="decimal" class="h-12 w-full rounded-xl border border-stone-200 pl-8 pr-3.5 text-base font-bold tabular-nums outline-none focus:border-orange-500" /></div></label>
          <label v-if="method !== 'CASH'" class="grid gap-2 text-sm font-bold text-stone-700">Payment reference <span class="font-normal text-stone-400">(optional)</span><input v-model="paymentReference" maxlength="60" placeholder="Receipt or transaction reference" class="h-12 rounded-xl border border-stone-200 px-3.5 text-sm font-medium outline-none placeholder:font-normal placeholder:text-stone-400 focus:border-orange-500" /></label>
          <div v-if="method === 'CASH' && changeDue > 0" class="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm"><span class="font-semibold text-emerald-800">Change to return</span><strong class="text-lg font-extrabold tabular-nums text-emerald-800">{{ money(changeDue) }}</strong></div>
          <p v-if="Number(amountTendered || 0) < checkoutSession.remaining" class="text-xs font-medium text-red-600">Amount received must cover the full balance of {{ money(checkoutSession.remaining) }}.</p>
          <p v-else-if="method !== 'CASH' && Math.abs(Number(amountTendered || 0) - checkoutSession.remaining) >= 0.005" class="text-xs font-medium text-amber-700">Enter the exact amount due for this payment method.</p>
          <p v-if="error" role="alert" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
        </div>
        <div class="mt-6 grid grid-cols-2 gap-3"><button class="h-12 rounded-xl border border-stone-200 font-bold text-stone-600 hover:bg-stone-50 disabled:opacity-50" :disabled="payingId === checkoutSession.id" @click="checkoutSession = null">Cancel</button><button class="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#a33b17] px-4 font-bold text-white shadow-sm hover:bg-[#842e11] disabled:cursor-not-allowed disabled:opacity-50" :disabled="!canSubmitPayment" @click="submitPayment"><CheckCircle2 :size="17" />{{ payingId === checkoutSession.id ? 'Recording…' : 'Confirm payment' }}</button></div>
      </section>
    </div>
  </main>
</template>

<style>
.cashier-workspace {
  min-height: 100dvh;
  background: radial-gradient(ellipse at 90% 0%, rgba(251, 146, 60, .09), transparent 32rem), #faf8f5;
}
.cashier-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  backdrop-filter: blur(16px);
  box-shadow: 0 1px 0 rgba(60, 40, 28, .035), 0 6px 20px rgba(60, 40, 28, .025);
}
.cashier-stat {
  display: flex;
  min-height: 132px;
  align-items: flex-start;
  gap: 14px;
  border: 1px solid #e9dfd7;
  border-radius: 19px;
  background: white;
  padding: 19px;
  box-shadow: 0 3px 12px rgba(53, 35, 23, .035);
}
.stat-icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 13px;
}
.cashier-stat p {
  margin: 1px 0 8px;
  color: #78716c;
  font-size: 12px;
  font-weight: 650;
}
.cashier-stat strong {
  display: block;
  color: #231915;
  font-size: 1.75rem;
  font-weight: 850;
  letter-spacing: -.05em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.cashier-stat small {
  display: block;
  margin-top: 7px;
  color: #a8a29e;
  font-size: 11px;
}
.cashier-session {
  transition: background-color .16s ease;
}
.cashier-session:hover {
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
  .cashier-stat { min-height: 118px; padding: 16px; }
}
</style>
