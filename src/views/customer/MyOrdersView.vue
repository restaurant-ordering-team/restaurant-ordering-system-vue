<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { orderApi } from '../../api/orderApi'

const route = useRoute()
const router = useRouter()
const orders = ref([])
const loading = ref(true)
const error = ref('')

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
  if (!value) return 'Recently placed'
  const parsed = new Date(value)
  return Number.isNaN(parsed.valueOf()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(parsed)
}

function money(value) {
  const amount = Number(value)
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number.isFinite(amount) ? amount : 0)
}

function normalizedStatus(value) {
  return String(value || 'Pending').replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())
}

function statusClass(value) {
  return normalizedStatus(value).toLowerCase().replaceAll(' ', '-')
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
    const sessionIds = [...new Set(guestOrders().map(order => Number(order.sessionId)).filter(Number.isInteger))]
    if (!sessionIds.length) {
      orders.value = guestOrders()
    } else {
      const results = await Promise.allSettled(sessionIds.map(sessionId => orderApi.getMine(sessionId)))
      const remote = results.filter(result => result.status === 'fulfilled').flatMap(result => unwrapOrders(result.value.data))
      orders.value = remote.length ? remote : guestOrders()
    }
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
</script>

<template>
  <div class="page-heading orders-heading">
    <div><span class="eyebrow">KEEP AN EYE ON THE GOOD STUFF</span><h1>My orders<span>.</span></h1><p>Your recent restaurant orders, all in one place.</p></div>
    <RouterLink to="/menu" class="secondary-button btn btn-outline-success">Order something new <span>↗</span></RouterLink>
  </div>

  <div v-if="route.query.placed" class="success-message" role="status">
    <span>✓</span><div><b>Your order is in the kitchen.</b><small>Thanks for gathering with us. We’ll have it ready soon.</small></div>
    <button type="button" aria-label="Dismiss" @click="dismissPlacedMessage">×</button>
  </div>

  <p v-if="error" class="error-box" role="alert">{{ error }} <button class="retry-link" type="button" @click="loadOrders">Try again</button></p>
  <div v-else-if="loading" class="loading-state" role="status">Gathering your order history…</div>
  <div v-else-if="orders.length" class="orders-list">
    <article v-for="(order, index) in orders" :key="order.id ?? order._id ?? index" class="order-card card">
      <div class="order-card-top">
        <div><span class="order-reference">ORDER {{ String(order.id ?? order._id ?? '—').slice(-8).toUpperCase() }}</span><p>{{ date(order.createdAt || order.created_at || order.orderDate || order.date) }}</p></div>
        <span class="status-pill" :class="statusClass(order.status)">{{ normalizedStatus(order.status) }}</span>
      </div>
      <div class="order-card-bottom">
        <div class="order-dishes">
          <span v-for="(line, lineIndex) in orderItems(order).slice(0, 3)" :key="line.id ?? line._id ?? lineIndex">{{ line.quantity || 1 }}× {{ itemName(line) }}</span>
          <span v-if="orderItems(order).length > 3" class="muted">+ {{ orderItems(order).length - 3 }} more</span>
          <span v-if="!orderItems(order).length" class="muted">Order details unavailable</span>
        </div>
        <strong>{{ money(order.totalAmount ?? order.total ?? order.amount ?? order.grandTotal) }}</strong>
      </div>
      <div v-if="order.remarks || order.notes" class="order-note">Note: {{ order.remarks || order.notes }}</div>
    </article>
  </div>
  <div v-else class="empty-state"><div class="empty-icon">✳</div><h2>Your story with us starts here.</h2><p>You don’t have any orders yet. Browse the menu and find something to love.</p><RouterLink to="/menu" class="primary-button btn btn-success">Explore the menu <span>→</span></RouterLink></div>
</template>

<style scoped>
.orders-heading{display:flex;justify-content:space-between;align-items:end;gap:20px}.orders-heading h1 span{color:#bd7854}.orders-heading .secondary-button{margin-bottom:6px}.success-message{margin:0 0 22px;padding:14px 16px;display:flex;align-items:center;gap:12px;border:1px solid #d5e0ce;border-radius:6px;background:#f0f5ed;color:#526d49}.success-message>span{display:grid;place-items:center;width:25px;height:25px;border-radius:50%;background:#dce9d6;font-weight:700}.success-message div{display:grid;gap:4px}.success-message b{font-size:12px}.success-message small{font-size:10px;color:#7f8d77}.success-message button{margin-left:auto;border:0;background:transparent;color:#75846d;font-size:20px;cursor:pointer}.orders-list{display:grid;gap:13px}.order-card{padding:19px 21px;border:1px solid #e6e7de;border-radius:7px;background:#fffefa}.order-card-top,.order-card-bottom{display:flex;justify-content:space-between;align-items:center;gap:18px}.order-reference{color:#566e4d;font-size:9px;font-weight:700;letter-spacing:1px}.order-card-top p{margin:6px 0 0;color:#93948b;font-size:10px}.status-pill{padding:6px 9px;border-radius:4px;background:#f5f0df;color:#8a7443;text-transform:capitalize;font-size:9px;font-weight:700}.status-pill.completed,.status-pill.delivered,.status-pill.ready{background:#eaf2e6;color:#59754e}.status-pill.cancelled,.status-pill.rejected{background:#f9eae5;color:#a35d49}.status-pill.preparing,.status-pill.in-kitchen{background:#edf0f5;color:#5b6d84}.order-card-bottom{margin-top:18px;padding-top:14px;border-top:1px solid #efefe9}.order-dishes{display:flex;flex-wrap:wrap;gap:8px 15px;color:#77796f;font-size:10px}.order-card-bottom>strong{white-space:nowrap;color:#394e36;font-size:13px}.order-note{margin-top:12px;color:#92948a;font-size:10px}.retry-link{border:0;background:none;color:#476641;text-decoration:underline;cursor:pointer}.order-card.card{display:block}@media(max-width:740px){.orders-heading{align-items:start;flex-direction:column}.orders-heading .secondary-button{margin:0}.order-card{padding:16px}.order-card-bottom{align-items:start}.order-dishes{display:grid;gap:6px}}
</style>
