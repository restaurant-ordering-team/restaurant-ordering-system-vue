<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { orderApi } from '../../api/orderApi'

const route = useRoute()
const orders = ref([])
const loading = ref(true)
const error = ref('')
function unwrap(value) { return Array.isArray(value) ? value : value?.data || value?.content || value?.items || [] }
function date(value) { if (!value) return 'Recently placed'; const parsed = new Date(value); return Number.isNaN(parsed.valueOf()) ? value : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(parsed) }
function money(value) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0)) }
function statusClass(value) { return String(value || 'pending').toLowerCase().replaceAll('_','-') }
async function loadOrders() {
  error.value = ''; loading.value = true
  try { const { data } = await orderApi.getMine(); orders.value = unwrap(data) }
  catch (e) { error.value = e.response?.data?.message || 'We couldn’t load your orders. Please try again.' }
  finally { loading.value = false }
}
onMounted(loadOrders)
</script>

<template>
  <div class="page-heading orders-heading"><div><span class="eyebrow">KEEP AN EYE ON THE GOOD STUFF</span><h1>My orders<span>.</span></h1><p>Your recent restaurant orders, all in one place.</p></div><RouterLink to="/menu" class="secondary-button btn btn-outline-success">Order something new <span>↗</span></RouterLink></div>
  <div v-if="route.query.placed" class="success-message"><span>✓</span><div><b>Your order is in the kitchen.</b><small>Thanks for gathering with us. We’ll have it ready soon.</small></div><button aria-label="Dismiss" @click="$router.replace({ name: 'orders' })">×</button></div>
  <p v-if="error" class="error-box">{{ error }} <button class="retry-link" @click="loadOrders">Try again</button></p>
  <div v-else-if="loading" class="loading-state">Gathering your order history…</div>
  <div v-else-if="orders.length" class="orders-list"><article v-for="order in orders" :key="order.id ?? order._id" class="order-card card"><div class="order-card-top"><div><span class="order-reference">ORDER {{ String(order.id ?? order._id).slice(-8).toUpperCase() }}</span><p>{{ date(order.createdAt || order.orderDate || order.date) }}</p></div><span class="status-pill" :class="statusClass(order.status)">{{ String(order.status || 'pending').replaceAll('_',' ') }}</span></div><div class="order-card-bottom"><div class="order-dishes"><span v-for="(line,index) in (order.items || order.orderItems || []).slice(0,3)" :key="line.id ?? index">{{ line.quantity || 1 }}× {{ line.menuItem?.name || line.item?.name || line.name || 'Menu item' }}</span><span v-if="(order.items || order.orderItems || []).length > 3" class="muted">+ {{ (order.items || order.orderItems).length - 3 }} more</span></div><strong>{{ money(order.totalAmount ?? order.total ?? order.amount) }}</strong></div><div v-if="order.notes" class="order-note">Note: {{ order.notes }}</div></article></div>
  <div v-else class="empty-state"><div class="empty-icon">✳</div><h2>Your story with us starts here.</h2><p>You don’t have any orders yet. Browse the menu and find something to love.</p><RouterLink to="/menu" class="primary-button btn btn-success">Explore the menu <span>→</span></RouterLink></div>
</template>

<style scoped>
.orders-heading{display:flex;justify-content:space-between;align-items:end;gap:20px}.orders-heading h1 span{color:#bd7854}.orders-heading .secondary-button{margin-bottom:6px}.success-message{margin:0 0 22px;padding:14px 16px;display:flex;align-items:center;gap:12px;border:1px solid #d5e0ce;border-radius:6px;background:#f0f5ed;color:#526d49}.success-message>span{display:grid;place-items:center;width:25px;height:25px;border-radius:50%;background:#dce9d6;font-weight:700}.success-message div{display:grid;gap:4px}.success-message b{font-size:12px}.success-message small{font-size:10px;color:#7f8d77}.success-message button{margin-left:auto;border:0;background:transparent;color:#75846d;font-size:20px;cursor:pointer}.orders-list{display:grid;gap:13px}.order-card{padding:19px 21px;border:1px solid #e6e7de;border-radius:7px;background:#fffefa}.order-card-top,.order-card-bottom{display:flex;justify-content:space-between;align-items:center;gap:18px}.order-reference{color:#566e4d;font-size:9px;font-weight:700;letter-spacing:1px}.order-card-top p{margin:6px 0 0;color:#93948b;font-size:10px}.status-pill{padding:6px 9px;border-radius:4px;background:#f5f0df;color:#8a7443;text-transform:capitalize;font-size:9px;font-weight:700}.status-pill.completed,.status-pill.delivered{background:#eaf2e6;color:#59754e}.status-pill.cancelled{background:#f9eae5;color:#a35d49}.status-pill.preparing,.status-pill.ready{background:#edf0f5;color:#5b6d84}.order-card-bottom{margin-top:18px;padding-top:14px;border-top:1px solid #efefe9}.order-dishes{display:flex;flex-wrap:wrap;gap:8px 15px;color:#77796f;font-size:10px}.order-card-bottom>strong{white-space:nowrap;color:#394e36;font-size:13px}.order-note{margin-top:12px;color:#92948a;font-size:10px}.retry-link{border:0;background:none;color:#476641;text-decoration:underline;cursor:pointer}@media(max-width:740px){.orders-heading{align-items:start;flex-direction:column}.orders-heading .secondary-button{margin:0}.order-card{padding:16px}.order-card-bottom{align-items:start}.order-dishes{display:grid;gap:6px}}
</style>

<style scoped>
.order-card.card { display: block; }
</style>
