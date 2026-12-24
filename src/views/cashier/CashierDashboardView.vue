<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { getMenuItems } from '../../data/localData'
import { fetchOrders, markOrderPaid, subscribeToOrderUpdates } from '../../services/orderService'

const orders = ref([])
const menuItems = ref(getMenuItems())
const tableNumbers = Array.from({ length: 16 }, (_, index) => index + 1)
const tableNo = order => {
  const raw = order?.tableNumber ?? order?.table?.number ?? order?.tableName ?? ''
  const number = Number(String(raw).replace(/\D/g, ''))
  return Number.isInteger(number) && number > 0 ? number : 0
}
const tableNumberLabel = number => `Table ${String(number).padStart(2, '0')}`
const orderTypeLabel = order => {
  const type = String(order?.orderType || '').toLowerCase().replaceAll('_', '-').replaceAll(' ', '-')
  if (/delivery/.test(type)) return 'Delivery'
  if (/take.?away|take.?out|pickup|counter/.test(type)) return 'Takeaway'
  return 'Off-table order'
}
const statusLabel = order => String(order?.status || 'pending').replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())
const initialTable = tableNo(orders.value[0])
const selectedTable = ref(tableNumbers.includes(initialTable) ? initialTable : 1)
const selectedOrderId = ref(orders.value.find(order => tableNo(order) === selectedTable.value)?.id ?? null)
const paymentMethod = ref('Cash')
const actionMessage = ref('')
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0)
const orderId = order => String(order?.orderNumber || order?.id || order?._id || '-')
const itemsFor = order => (order?.items || order?.orderItems || []).map(line => {
  const dish = menuItems.value.find(item => String(item.id) === String(line.menuItemId ?? line.itemId ?? line.menuItem?.id))
  return { ...line, name: line.name || line.menuItem?.name || line.item?.name || dish?.name || 'Menu item', imageUrl: line.imageUrl || line.menuItem?.imageUrl || line.item?.imageUrl || dish?.imageUrl, quantity: Number(line.quantity ?? line.qty ?? 1), price: Number(line.unitPrice ?? line.price ?? line.menuItem?.price ?? line.item?.price ?? dish?.price ?? 0) }
})
const subtotal = order => Number(order?.subtotalAmount ?? order?.subtotal ?? itemsFor(order).reduce((sum, item) => sum + item.price * item.quantity, 0))
const total = order => Number(order?.totalAmount ?? order?.total ?? order?.amount ?? subtotal(order))
const isPaid = order => String(order?.paymentStatus || '').toLowerCase() === 'paid'
const isActive = order => !['cancelled', 'completed', 'paid'].includes(String(order?.status || '').toLowerCase().replaceAll('_', '-'))
const tableOrders = number => orders.value.filter(order => tableNo(order) === number).sort((left, right) => new Date(right.createdAt || right.orderDate || right.date || 0) - new Date(left.createdAt || left.orderDate || left.date || 0))
const selectedTableOrders = computed(() => tableOrders(selectedTable.value))
const selectedOrder = computed(() => orders.value.find(order => String(order.id ?? order._id) === String(selectedOrderId.value)) || selectedTableOrders.value.find(isActive) || selectedTableOrders.value[0] || null)
const currentOrderGroup = computed(() => selectedOrder.value ? tableOrders(tableNo(selectedOrder.value)) : [])
const offTableOrders = computed(() => orders.value.filter(order => tableNo(order) === 0).sort((left, right) => new Date(right.createdAt || right.orderDate || right.date || 0) - new Date(left.createdAt || left.orderDate || left.date || 0)))
const selectedOrderLabel = computed(() => selectedOrder.value && tableNo(selectedOrder.value) > 0 ? tableNumberLabel(tableNo(selectedOrder.value)) : orderTypeLabel(selectedOrder.value || {}))
const selectedItems = computed(() => itemsFor(selectedOrder.value))
const tableItemCount = number => tableOrders(number).reduce((count, order) => count + itemsFor(order).reduce((sum, item) => sum + item.quantity, 0), 0)
const tablePayment = number => {
  const rows = tableOrders(number)
  if (!rows.length) return '—'
  return rows.every(isPaid) ? 'Paid' : 'Unpaid'
}
const tableStatus = number => {
  const rows = tableOrders(number)
  return rows.some(isActive) ? 'occupied' : rows.length ? 'served' : 'available'
}
const tableTotal = number => tableOrders(number).reduce((sum, order) => sum + total(order), 0)
const elapsed = order => {
  const timestamp = new Date(order?.createdAt || order?.orderDate || order?.date || 0).getTime()
  if (!timestamp) return '—'
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000))
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

function selectTable(number) {
  selectedTable.value = number
  const rows = tableOrders(number)
  const nextOrder = rows.find(isActive) || rows[0]
  selectedOrderId.value = nextOrder?.id ?? nextOrder?._id ?? null
  actionMessage.value = ''
}
async function refreshOrders(snapshot) {
  orders.value = snapshot || await fetchOrders()
  menuItems.value = getMenuItems()
  const selectedExists = orders.value.some(order => String(order.id ?? order._id) === String(selectedOrderId.value))
  if (!selectedExists) {
    const rows = tableOrders(selectedTable.value)
    const nextOrder = rows.find(isActive) || rows[0] || orders.value.find(isActive) || orders.value[0]
    selectedOrderId.value = nextOrder?.id ?? nextOrder?._id ?? null
  }
}
function selectOrder(order) {
  selectedOrderId.value = order.id ?? order._id
  actionMessage.value = ''
}
async function processPayment() {
  if (!selectedOrder.value || isPaid(selectedOrder.value)) return
  const paidOrder = await markOrderPaid(selectedOrder.value.id ?? selectedOrder.value._id, paymentMethod.value)
  if (paidOrder) {
    actionMessage.value = `Payment received for order ${orderId(paidOrder)}.`
    await refreshOrders()
  }
}

let stopOrderUpdates = () => {}
onMounted(() => {
  void refreshOrders()
  stopOrderUpdates = subscribeToOrderUpdates(snapshot => { void refreshOrders(snapshot) })
})
onUnmounted(() => stopOrderUpdates())
</script>

<template>
  <div class="floor-dashboard">
    <section class="table-floor" aria-label="Restaurant tables">
      <div class="floor-heading"><div><p class="floor-eyebrow">DINING ROOM</p><h1>Tables</h1></div><span class="live-indicator"><i></i> Live orders</span></div>
      <div class="floor-legend"><span><i class="dot available"></i>Available</span><span><i class="dot occupied"></i>Unpaid order</span><span><i class="dot served"></i>Paid / closed</span></div>
      <div class="table-grid">
        <button v-for="number in tableNumbers" :key="number" type="button" class="floor-table" :class="[tableStatus(number), { selected: selectedTable === number }]" :aria-pressed="selectedTable === number" @click="selectTable(number)">
          <i class="table-dot" :class="tableStatus(number)"></i><span class="table-caption">Table</span><strong class="table-number">{{ number }}</strong><span class="table-summary">{{ tableOrders(number).length ? `${tableOrders(number).length} order${tableOrders(number).length === 1 ? '' : 's'}` : 'No orders' }}</span>
          <span class="table-details"><span>{{ tableItemCount(number) }} <small>items</small></span><span>{{ elapsed(tableOrders(number)[0]) }}</span><span>{{ money(tableTotal(number)) }}</span><span :class="tablePayment(number) === 'Paid' ? 'paid' : 'unpaid'">{{ tablePayment(number) }}</span></span>
        </button>
</div>
      <section v-if="offTableOrders.length" class="off-table-orders" aria-label="Takeaway and delivery orders">
        <header class="off-table-heading"><h2>Takeaway &amp; delivery</h2><span>{{ offTableOrders.length }} orders</span></header>
        <div class="off-table-list">
          <button v-for="order in offTableOrders" :key="order.id ?? order._id" type="button" class="off-table-order" :class="{ selected: String(selectedOrderId) === String(order.id ?? order._id) }" @click="selectOrder(order)">
            <span class="off-table-type">{{ orderTypeLabel(order) }}</span><strong>#{{ orderId(order) }}</strong>
            <span>{{ itemsFor(order).reduce((sum, item) => sum + item.quantity, 0) }} items</span><b>{{ money(total(order)) }}</b>
            <small>{{ statusLabel(order) }} · {{ isPaid(order) ? 'Paid' : 'Unpaid' }}</small>
          </button>
        </div>
      </section>
    </section>

    <aside class="order-panel" aria-label="Selected table order">
      <template v-if="selectedOrder">
        <header class="order-heading"><span class="restaurant-mark" aria-hidden="true">▤</span><div><b>{{ selectedOrderLabel }}</b><small>{{ statusLabel(selectedOrder) }}</small><small>{{ isPaid(selectedOrder) ? 'Paid' : 'Unpaid' }}</small></div><span class="order-number">Order: #{{ orderId(selectedOrder) }}</span></header>
        <label v-if="currentOrderGroup.length > 1" class="order-picker">Select order<select v-model="selectedOrderId" @change="actionMessage = ''"><option v-for="order in currentOrderGroup" :key="order.id ?? order._id" :value="order.id ?? order._id">#{{ orderId(order) }} · {{ isPaid(order) ? 'Paid' : 'Unpaid' }} · {{ money(total(order)) }}</option></select></label>
        <div class="order-lines">
          <article v-for="(item, index) in selectedItems" :key="item.id ?? index" class="order-line"><img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" /><span v-else class="item-placeholder">▧</span><div class="line-description"><b>{{ item.name }}</b><small>{{ money(item.price) }} each</small><small v-if="item.note" class="line-note">{{ item.note }}</small></div><span class="line-quantity">×{{ item.quantity }}</span><b class="line-total">{{ money(item.price * item.quantity) }}</b></article>
          <p v-if="!selectedItems.length" class="no-items">No food item details were included in this order.</p>
        </div>
        <div v-if="selectedOrder.notes" class="order-note"><b>Customer note</b><span>{{ selectedOrder.notes }}</span></div>
        <div class="order-summary"><div><span>Subtotal</span><b>{{ money(subtotal(selectedOrder)) }}</b></div><div v-if="Number(selectedOrder.taxAmount || 0)"><span>Taxes</span><b>{{ money(selectedOrder.taxAmount) }}</b></div><div v-if="Number(selectedOrder.discountAmount || 0)"><span>Discount</span><b>−{{ money(selectedOrder.discountAmount) }}</b></div><div class="grand-total"><span>Total</span><b>{{ money(total(selectedOrder)) }}</b></div></div>
        <div v-if="!isPaid(selectedOrder)" class="payment-section"><label for="payment-method">Payment method</label><select id="payment-method" v-model="paymentMethod"><option>Cash</option><option>Card</option><option>E-Wallet</option></select><button class="process-payment" type="button" @click="processPayment">Process payment · {{ money(total(selectedOrder)) }}</button></div>
        <div v-else class="paid-confirmation">✓ Paid<span>{{ selectedOrder.paymentMethod || 'Payment recorded' }}</span></div>
        <p v-if="actionMessage" class="item-notice" role="status">{{ actionMessage }}</p>
      </template>
      <div v-else class="order-empty"><span>▤</span><b>Select a table or off-table order</b><small>Kitchen orders will appear here automatically.</small></div>
    </aside>
  </div>
</template>

<style scoped>
.floor-dashboard{min-height:calc(100vh - 70px);display:grid;grid-template-columns:minmax(0,1fr) 360px;background:#edf1f5;color:#202630}.table-floor{min-width:0;padding:18px 15px 26px}.floor-heading{margin:0 0 12px;display:flex;align-items:center;justify-content:space-between}.floor-eyebrow{margin:0 0 2px;color:#8a939f;font-size:9px;font-weight:700;letter-spacing:.12em}.floor-heading h1{margin:0;color:#252d39;font-size:20px}.live-indicator{display:flex;align-items:center;gap:6px;color:#687381;font-size:9px}.live-indicator i{width:7px;height:7px;border-radius:50%;background:#19a46b}.floor-legend{margin:0 0 13px;display:flex;gap:16px;color:#687381;font-size:9px}.floor-legend span{display:flex;align-items:center;gap:5px}.dot{width:7px;height:7px;border-radius:50%}.dot.available{background:#198344}.dot.occupied{background:#ec9b28}.dot.served{background:#168242}.table-grid{display:grid;grid-template-columns:repeat(4,minmax(125px,1fr));gap:12px}.floor-table{position:relative;min-height:153px;padding:15px 0 0;display:flex;align-items:center;flex-direction:column;border:1px solid #dfe4e9;border-radius:7px;background:#fff;color:#252c37;cursor:pointer;box-shadow:0 1px 2px #2635450a;transition:border-color .15s,box-shadow .15s}.floor-table:hover{border-color:#8eb4f7}.floor-table.selected{border:1px solid #3478ed;box-shadow:0 0 0 1px #3478ed}.floor-table.selected:before{position:absolute;top:0;left:0;width:0;height:0;border-top:31px solid #3478ed;border-right:31px solid transparent;content:''}.floor-table.selected:after{position:absolute;top:2px;left:4px;color:#fff;content:'✓';font-size:12px;font-weight:700}.table-dot{position:absolute;top:8px;right:8px;width:7px;height:7px;border-radius:50%}.table-dot.occupied{background:#ed9a28}.table-dot.available,.table-dot.served{background:#168242}.table-caption{font-size:11px}.table-number{margin:2px 0;color:#252d39;font-size:32px;line-height:1.12}.table-summary{min-height:32px;padding-top:4px;color:#969da5;font-size:10px}.table-details{width:100%;margin-top:auto;display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #e2e6e9;color:#707b87;font-size:9px}.table-details span{height:24px;padding:4px 3px;display:flex;align-items:center;justify-content:center;gap:4px;border-bottom:1px solid #e8ebee}.table-details span:nth-child(odd){border-right:1px solid #e8ebee}.table-details span:nth-child(n+3){border-bottom:0}.table-details small{font-size:8px}.table-details .paid{color:#16804a}.table-details .unpaid{color:#8c671f}.order-panel{min-width:0;min-height:calc(100vh - 70px);display:flex;flex-direction:column;border-left:1px solid #dfe4e9;background:#fff}.order-heading{min-height:54px;padding:0 13px;display:flex;align-items:center;gap:9px;border-bottom:1px solid #e9ecef}.restaurant-mark{width:22px;height:22px;display:grid;place-items:center;border-radius:6px;background:#f1f3f4;color:#28323d;font-size:15px}.order-heading>div{min-width:0;display:grid;gap:1px;font-size:11px}.order-heading small{color:#9199a2;font-size:9px}.order-number{margin-left:auto;color:#424a54;font-size:9px;white-space:nowrap}.order-picker{padding:9px 12px;display:grid;gap:5px;border-bottom:1px solid #edf0f2;color:#76818e;font-size:9px}.order-picker select{height:30px;padding:0 7px;border:1px solid #dfe4e9;border-radius:5px;background:#fff;color:#47515d;font-size:9px}.order-lines{overflow:auto}.order-line{min-height:70px;padding:10px 11px;display:grid;grid-template-columns:44px minmax(0,1fr) 25px 53px;align-items:start;gap:8px;border-bottom:1px solid #e7eaed}.order-line img,.item-placeholder{width:44px;height:44px;display:grid;place-items:center;border-radius:6px;background:#f0f2f4;object-fit:cover;font-size:20px}.line-description{min-width:0;padding-top:2px;display:grid;gap:3px}.line-description b{overflow:hidden;color:#303943;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.line-description small{color:#727b86;font-size:9px}.line-description .line-note{color:#969da5}.line-quantity,.line-total{padding-top:3px;color:#353e48;font-size:9px;white-space:nowrap}.line-total{text-align:right}.no-items{padding:12px;color:#818c98;font-size:10px}.order-note{margin:10px 13px 0;padding:9px;border-radius:5px;background:#f7f8fa;display:grid;gap:4px;color:#5d6875;font-size:9px}.order-note span{color:#7b8692}.order-summary{margin-top:auto;padding:12px 13px 4px;border-top:1px solid #eff1f3}.order-summary>div{min-height:27px;display:flex;align-items:center;justify-content:space-between;color:#525c66;font-size:10px}.order-summary b{color:#202832}.order-summary .grand-total{min-height:43px;margin-top:2px;border-top:1px solid #e5e8eb;color:#303943}.grand-total b{font-size:19px}.payment-section{padding:8px 12px 13px;display:grid;gap:7px}.payment-section label{color:#64707d;font-size:9px;font-weight:600}.payment-section select{height:34px;padding:0 9px;border:1px solid #dfe4e9;border-radius:6px;background:#fff;color:#384351;font-size:10px}.process-payment{min-height:40px;border:0;border-radius:6px;background:#2469e8;color:#fff;font:700 10px 'DM Sans',Arial,sans-serif;cursor:pointer}.process-payment:hover{background:#1759d1}.paid-confirmation{margin:8px 12px 12px;padding:10px;display:flex;align-items:center;justify-content:space-between;border-radius:6px;background:#eaf7ef;color:#27824e;font-size:11px;font-weight:700}.paid-confirmation span{color:#6d8b78;font-size:9px;font-weight:500}.item-notice{margin:0;padding:8px 12px;background:#f0f7f2;color:#43805a;font-size:9px}.order-empty{flex:1;min-height:180px;display:grid;place-content:center;justify-items:center;gap:7px;padding:20px;color:#7b8691;text-align:center}.order-empty>span{font-size:25px;color:#789383}.order-empty b{color:#3c4651;font-size:13px}.order-empty small{max-width:250px;font-size:10px;line-height:1.6}@media(max-width:1120px){.table-grid{grid-template-columns:repeat(3,minmax(120px,1fr))}}@media(max-width:800px){.floor-dashboard{grid-template-columns:minmax(0,1fr) 320px}.table-grid{grid-template-columns:repeat(2,minmax(120px,1fr))}}@media(max-width:680px){.floor-dashboard{display:flex;flex-direction:column}.table-floor{padding:15px 10px}.floor-legend{gap:10px}.table-grid{grid-template-columns:repeat(2,minmax(120px,1fr));gap:9px}.floor-table{min-height:142px}.order-panel{min-height:480px;border-top:1px solid #dfe4e9;border-left:0}.order-lines{max-height:360px}}
.off-table-orders{margin-top:18px;padding:14px;border:1px solid #dce3eb;border-radius:14px;background:#fff;box-shadow:0 4px 12px rgba(30,50,80,.08)}.off-table-heading{margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:10px}.off-table-heading h2{margin:0;color:#27364a;font-size:15px}.off-table-heading>span{color:#78869a;font-size:11px}.off-table-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px}.off-table-order{padding:11px;display:grid;grid-template-columns:1fr auto;gap:4px 10px;border:1px solid #dce3eb;border-radius:10px;background:#fff;color:#344155;text-align:left;cursor:pointer;transition:border-color .18s,box-shadow .18s,transform .18s}.off-table-order:hover{border-color:#98bde8;box-shadow:0 6px 15px rgba(30,50,80,.12);transform:translateY(-1px)}.off-table-order.selected{border-color:#168bf5;box-shadow:0 0 0 2px rgba(22,139,245,.14)}.off-table-order .off-table-type{grid-column:1/-1;color:#75839a;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em}.off-table-order>strong{font-size:12px}.off-table-order>span:not(.off-table-type){color:#68778b;font-size:11px}.off-table-order>b{font-size:12px}.off-table-order>small{grid-column:1/-1;color:#66758a;font-size:11px}</style>
