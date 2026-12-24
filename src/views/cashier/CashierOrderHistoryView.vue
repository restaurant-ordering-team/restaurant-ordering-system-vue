<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { fetchOrders, subscribeToOrderUpdates } from '../../services/orderService'

const orders = ref(getOrders())
const search = ref('')
const statusFilter = ref('All statuses')
const statuses = ['All statuses', 'Pending', 'Preparing', 'Completed', 'Cancelled']
const visibleOrders = computed(() => {
  const query = search.value.trim().toLowerCase()
  return [...orders.value]
    .filter(order => statusFilter.value === 'All statuses' || String(order.status || 'Pending').toLowerCase().replaceAll('_', ' ') === statusFilter.value.toLowerCase())
    .filter(order => !query || [order.id, order.orderNumber, order.customerName, order.customer?.name, order.tableNumber, order.paymentMethod].some(value => String(value || '').toLowerCase().includes(query)))
    .sort((left, right) => orderTime(right) - orderTime(left))
})
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0)
const orderTime = order => new Date(order.createdAt || order.orderDate || order.date || 0).getTime() || 0
const orderId = order => order.orderNumber || order.id || order._id || '-'
const customerName = order => order.customerName || order.customer?.name || order.customer || 'Walk-in guest'
const statusLabel = order => String(order.status || 'Pending').replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())
const statusClass = order => String(order.status || 'pending').toLowerCase().replaceAll('_', '-')
const displayDate = order => orderTime(order) ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(orderTime(order))) : '-'
const itemCount = order => (order.items || []).reduce((sum, item) => sum + Number(item.quantity || item.qty || 1), 0)
const total = order => Number(order.totalAmount ?? order.total ?? order.amount ?? 0)
function refreshOrders() { orders.value = getOrders() }
</script>

<template>
  <div class="cashier-history-page">
    <section class="history-intro"><div><p class="history-eyebrow">CASHIER WORKSPACE</p><h2>Order History</h2><p>Review orders processed by the restaurant.</p></div><button type="button" @click="refreshOrders">Refresh</button></section>
    <section class="history-card">
      <header class="history-controls"><div><h3>All orders</h3><p>{{ visibleOrders.length }} order{{ visibleOrders.length === 1 ? '' : 's' }}</p></div><div class="history-filters"><label class="history-search"><span aria-hidden="true">&#x2315;</span><input v-model="search" placeholder="Search orders..." aria-label="Search order history" /></label><select v-model="statusFilter" aria-label="Filter by order status"><option v-for="status in statuses" :key="status">{{ status }}</option></select></div></header>
      <div v-if="visibleOrders.length" class="history-table-scroll"><table class="history-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>ITEMS</th><th>PAYMENT</th><th>STATUS</th><th class="history-amount">TOTAL</th></tr></thead><tbody><tr v-for="order in visibleOrders" :key="order.id || order._id"><td><b>#{{ orderId(order) }}</b></td><td>{{ customerName(order) }}</td><td>{{ displayDate(order) }}</td><td>{{ itemCount(order) }}</td><td>{{ order.paymentMethod || '-' }}</td><td><span class="history-status" :class="statusClass(order)">{{ statusLabel(order) }}</span></td><td class="history-amount"><b>{{ money(total(order)) }}</b></td></tr></tbody></table></div>
      <div v-else class="history-empty"><span aria-hidden="true">&#x25A4;</span><h3>No matching orders</h3><p>Try another search or status filter.</p></div>
    </section>
  </div>
</template>

<style scoped>
.cashier-history-page{display:grid;gap:18px;color:#263448}.history-intro{min-height:120px;padding:21px 24px;display:flex;align-items:center;justify-content:space-between;gap:18px;border:1px solid #d9eee7;border-radius:15px;background:linear-gradient(115deg,#e5f4ef,#f9fcfa)}.history-eyebrow{margin:0 0 6px;color:#488976;font-size:10px;font-weight:800;letter-spacing:.12em}.history-intro h2{margin:0;color:#203a34;font-size:25px}.history-intro p:last-child{margin:6px 0 0;color:#788796;font-size:12px}.history-intro>button{min-height:38px;padding:0 13px;border:1px solid #cfe6dc;border-radius:8px;background:#fff;color:#318b77;font:700 11px 'DM Sans',Arial,sans-serif;cursor:pointer}.history-card{padding:20px;border:1px solid #e6ebf0;border-radius:14px;background:#fff;box-shadow:0 3px 12px #24324708}.history-controls{margin-bottom:15px;display:flex;align-items:center;justify-content:space-between;gap:15px}.history-controls h3{margin:0;color:#263448;font-size:16px}.history-controls p{margin:4px 0 0;color:#8793a2;font-size:11px}.history-filters{display:flex;align-items:center;gap:9px}.history-search{width:220px;height:37px;padding:0 10px;display:flex;align-items:center;gap:8px;border:1px solid #e1e8ed;border-radius:9px;color:#526176}.history-search span{font-size:18px}.history-search input{width:100%;border:0;outline:0;background:transparent;font:11px 'DM Sans',Arial,sans-serif}.history-search input::placeholder{color:#929eaa}.history-filters select{height:37px;padding:0 10px;border:1px solid #e1e8ed;border-radius:9px;background:#fff;color:#526176;font:11px 'DM Sans',Arial,sans-serif}.history-table-scroll{overflow:auto}.history-table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}.history-table th{padding:11px;border-bottom:1px solid #edf0f3;color:#8793a2;font-size:9px;letter-spacing:.08em}.history-table td{padding:13px 11px;border-bottom:1px solid #f0f2f5;color:#536176;font-size:11px}.history-table td b{color:#2d3a4d}.history-table tbody tr:last-child td{border-bottom:0}.history-amount{text-align:right}.history-status{padding:5px 9px;border-radius:99px;background:#f1f3f6;color:#687588;font-size:10px;font-weight:700}.history-status.completed{background:#e8f6ee;color:#24824e}.history-status.preparing,.history-status.in-kitchen{background:#eaf3ff;color:#3675b9}.history-status.pending{background:#fff4df;color:#a66e13}.history-status.cancelled{background:#fff0f0;color:#bb4c4c}.history-empty{min-height:210px;display:grid;justify-items:center;align-content:center;text-align:center}.history-empty>span{color:#76a998;font-size:27px}.history-empty h3{margin:8px 0 4px;color:#314054;font-size:15px}.history-empty p{margin:0;color:#8995a4;font-size:12px}@media(max-width:680px){.history-card{padding:14px 10px}.history-controls{align-items:flex-start;flex-direction:column}.history-filters{width:100%}.history-search{width:auto;flex:1}.history-filters select{max-width:45%}.history-intro{padding:18px}}
</style>