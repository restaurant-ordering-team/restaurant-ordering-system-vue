<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { clearLocalSession, createOrder, getMenuItems, getOrders } from '../../data/localData'

const router = useRouter()
function readCashierPreferences() {
  try { return JSON.parse(localStorage.getItem('restaurant-cashier-settings') || '{}') } catch { return {} }
}
const menu = ref(getMenuItems())
const allOrders = ref(getOrders())
const search = ref('')
const category = ref('All')
const orderType = ref(readCashierPreferences().orderType || 'Dine in')
const customer = ref('')
const table = ref('')
const payment = ref(readCashierPreferences().paymentMethod || 'Cash')
const cash = ref('')
const discount = ref(0)
const notice = ref('')
const cart = ref([])
const categories = computed(() => ['All', ...new Set(menu.value.map(item => item.category).filter(Boolean))])
const visibleItems = computed(() => menu.value.filter(item => item.available !== false && item.isAvailable !== false && (category.value === 'All' || item.category === category.value) && `${item.name} ${item.category}`.toLowerCase().includes(search.value.toLowerCase())))
const subtotal = computed(() => cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0))
const discountAmount = computed(() => Number((subtotal.value * Math.min(100, Math.max(0, Number(discount.value) || 0)) / 100).toFixed(2)))
const tax = computed(() => Number(((subtotal.value - discountAmount.value) * 0.1).toFixed(2)))
const fee = 0
const total = computed(() => Math.max(0, subtotal.value - discountAmount.value + tax.value + fee))
const change = computed(() => Math.max(0, Number(cash.value || 0) - total.value))
const itemCount = computed(() => cart.value.reduce((sum, item) => sum + item.quantity, 0))
const salesTotal = computed(() => allOrders.value.reduce((sum, order) => sum + Number(order.totalAmount ?? order.total ?? 0), 0))
const pendingOrders = computed(() => allOrders.value.filter(order => ['pending', 'preparing', 'in-kitchen'].includes(String(order.status || '').toLowerCase().replaceAll('_', '-'))).length)
const completedOrders = computed(() => allOrders.value.filter(order => String(order.status || '').toLowerCase() === 'completed').length)
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0)
const itemIcon = category => ({ Starters: String.fromCodePoint(0x1F957), Mains: String.fromCodePoint(0x1F35B), Drinks: String.fromCodePoint(0x1F964), Desserts: String.fromCodePoint(0x1F9C1) }[category] || String.fromCodePoint(0x1F37D))
const paymentIcon = method => ({ Cash: String.fromCodePoint(0x1F4B5), 'ABA Pay': 'QR', Card: String.fromCodePoint(0x1F4B3), KHQR: 'QR' }[method])

function add(item) {
  const line = cart.value.find(entry => entry.menuItemId === item.id)
  if (line) line.quantity += 1
  else cart.value.push({ menuItemId: item.id, name: item.name, price: Number(item.price) || 0, imageUrl: item.imageUrl, quantity: 1 })
}
function updateQuantity(line, amount) {
  if (!line) return
  line.quantity += amount
  if (line.quantity <= 0) cart.value = cart.value.filter(item => item !== line)
}
function quantityFor(item) { return cart.value.find(line => line.menuItemId === item.id)?.quantity || 0 }
function removeLine(line) { cart.value = cart.value.filter(item => item !== line) }
function clearOrder() { cart.value = []; discount.value = 0; cash.value = ''; notice.value = '' }
function startNewSale() { const preferences = readCashierPreferences(); clearOrder(); customer.value = ''; table.value = ''; orderType.value = preferences.orderType || 'Dine in'; payment.value = preferences.paymentMethod || 'Cash' }
function logout() { clearLocalSession(); router.replace('/') }
function charge() {
  notice.value = ''
  if (!cart.value.length) return
  if (payment.value === 'Cash' && Number(cash.value || 0) < total.value) { notice.value = 'Cash received must cover the total.'; return }
  const order = createOrder({
    customerName: customer.value.trim() || 'Walk-in Guest',
    tableNumber: orderType.value === 'Dine in' ? (table.value.trim() || 'Counter') : orderType.value,
    orderType: orderType.value,
    paymentMethod: payment.value,
    paymentStatus: 'paid',
    discountAmount: discountAmount.value,
    taxAmount: tax.value,
    additionalFee: fee,
    items: cart.value.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
  })
  allOrders.value = getOrders()
  notice.value = `Order ${order.id} confirmed.`
  cart.value = []; discount.value = 0; cash.value = ''; customer.value = ''; table.value = ''
}
function printReceipt() { window.print() }
</script>

<template>
  <main class="cashier-page pos-page">
    <div class="cashier-stage pos-stage">
      <aside class="cashier-pos-sidebar pos-sidebar">
        <RouterLink to="/" class="pos-sidebar-brand" aria-label="Restaurant Ordering System home"><span class="pos-brand-icon"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="pos-brand-name">Restaurant <i>Ordering</i> System</span></RouterLink>
        <nav class="pos-sidebar-nav" aria-label="Cashier navigation">
          <RouterLink class="selected" to="/cashier/dashboard"><span class="side-icon">&#x2302;</span>Cashier Dashboard</RouterLink>
          <RouterLink to="/cashier/order-history"><span class="side-icon">&#x25A6;</span>Order History</RouterLink>
          <RouterLink to="/cashier/settings"><span class="side-icon">&#x2699;</span>Settings</RouterLink>
          <button type="button" @click="logout"><span class="side-icon">&#x21AA;</span>Logout</button>
        </nav>
        
      </aside>

      <section class="cashier-app pos-app">
        <header class="pos-toolbar">
          <button class="menu-toggle" type="button" aria-label="Toggle navigation">&#x2630;</button>
          <label class="toolbar-search"><span aria-hidden="true">&#x2315;</span><input v-model="search" placeholder="Search food..." aria-label="Search food" /></label>
          <div class="toolbar-actions"><span class="cashier-role"><span class="role-avatar">C</span><b>Cashier</b><span aria-hidden="true">&#x2304;</span></span><button class="notification-button" type="button" aria-label="Notifications">&#x1F514;<i>2</i></button><button class="new-sale-button" type="button" @click="startNewSale">&#xFF0B; New Sale</button></div>
        </header>

        <div class="pos-content">
          <div class="pos-heading"><div><small>FRONT DESK</small><h1>Cashier Dashboard</h1></div><span class="today-label">Today</span></div>

          <section class="pos-metrics" aria-label="Order summary">
            <article><span class="metric-icon cart-icon">&#x1F6D2;</span><div><small>Total Orders</small><strong>{{ allOrders.length }}</strong><em>All orders</em></div></article>
            <article><span class="metric-icon money-icon">$</span><div><small>Total Sales</small><strong>{{ money(salesTotal) }}</strong><em>Recorded sales</em></div></article>
            <article><span class="metric-icon pending-icon">&#x25F7;</span><div><small>Pending Orders</small><strong>{{ pendingOrders }}</strong><em>In progress</em></div></article>
            <article><span class="metric-icon complete-icon">&#x2713;</span><div><small>Completed Orders</small><strong>{{ completedOrders }}</strong><em>Successfully served</em></div></article>
          </section>

          <div class="pos-main-grid">
            <section class="pos-panel menu-panel">
              <header class="pos-panel-heading"><h2><span aria-hidden="true">&#x1F374;</span>Menu Items</h2><div class="menu-filters"><select v-model="category" aria-label="Filter by category"><option v-for="item in categories" :key="item" :value="item">{{ item === 'All' ? 'All Category' : item }}</option></select><label class="panel-search"><span aria-hidden="true">&#x2315;</span><input v-model="search" placeholder="Search food..." aria-label="Search menu items" /></label></div></header>
              <div class="pos-product-grid">
                <article v-for="item in visibleItems" :key="item.id" class="pos-product-card">
                  <button class="pos-product-image" type="button" :aria-label="`Add ${item.name}`" @click="add(item)"><img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" /><span v-else>{{ itemIcon(item.category) }}</span></button>
                  <div class="pos-product-info"><div><b>{{ item.name }}</b><strong>{{ money(item.price) }}</strong></div><button type="button" @click="add(item)">Add <span>+</span></button></div>
                </article>
                <p v-if="!visibleItems.length" class="pos-empty">No available menu items found.</p>
              </div>
            </section>

            <section class="pos-panel current-order-panel">
              <header class="pos-panel-heading"><h2><span aria-hidden="true">&#x1F6D2;</span>Current Order</h2><button type="button" class="clear-order" :disabled="!cart.length" @click="clearOrder">&#x1F5D1; Clear All</button></header>
              <div class="pos-cart-list">
                <div v-if="!cart.length" class="pos-cart-empty">Your order will appear here.</div>
                <article v-for="line in cart" :key="line.menuItemId" class="pos-cart-row"><img v-if="line.imageUrl" :src="line.imageUrl" :alt="line.name" /><span v-else class="pos-cart-placeholder">{{ itemIcon(menu.find(item => item.id === line.menuItemId)?.category) }}</span><div class="pos-cart-name"><b>{{ line.name }}</b><small>{{ money(line.price) }}</small></div><div class="pos-quantity"><button type="button" aria-label="Remove one" @click="updateQuantity(line, -1)">-</button><b>{{ line.quantity }}</b><button type="button" aria-label="Add one" @click="updateQuantity(line, 1)">+</button></div><strong>{{ money(line.price * line.quantity) }}</strong><button type="button" class="remove-line" aria-label="Remove item" @click="removeLine(line)">&#xD7;</button></article>
              </div>
              <div class="pos-totals"><div><span>Subtotal</span><b>{{ money(subtotal) }}</b></div><div class="discount-row"><label for="discount">Discount</label><input id="discount" v-model.number="discount" type="number" min="0" max="100" aria-label="Discount percentage" /><span>%</span><b>-{{ money(discountAmount) }}</b></div><div><span>Tax (10%)</span><b>{{ money(tax) }}</b></div><div class="total-row"><strong>Total Amount</strong><b>{{ money(total) }}</b></div></div>
            </section>
          </div>

          <div class="pos-bottom-grid">
            <section class="pos-panel customer-panel"><h2><span aria-hidden="true">&#x1F464;</span>Customer Information</h2><div class="pos-customer-fields"><label>Customer Name<input v-model.trim="customer" placeholder="Enter customer name..." /></label><label>Table Number<input v-if="orderType === 'Dine in'" v-model.trim="table" placeholder="Table 1" /><select v-else v-model="orderType"><option>Takeaway</option><option>Delivery</option></select></label><label>Order Type<select v-model="orderType"><option>Dine in</option><option>Takeaway</option><option>Delivery</option></select></label></div></section>
            <section class="pos-panel payment-panel"><h2><span aria-hidden="true">&#x1F4B3;</span>Payment Method</h2><div class="payment-options"><button v-for="method in ['Cash', 'ABA Pay', 'Card', 'KHQR']" :key="method" type="button" :class="{ chosen: payment === method }" @click="payment = method"><span>{{ paymentIcon(method) }}</span>{{ method }}</button></div><div v-if="payment === 'Cash' && total" class="cash-received"><label>Cash received<input v-model.number="cash" type="number" min="0" step="0.01" placeholder="0.00" /></label><span>Change {{ money(change) }}</span></div><p v-if="notice" class="pos-notice" role="status">{{ notice }}</p><div class="payment-actions"><button type="button" class="process-payment" :disabled="!cart.length" @click="charge"><span>&#x2713;</span>Process Payment</button><button type="button" class="print-receipt" @click="printReceipt"><span>&#x1F5A8;</span>Print Receipt</button></div></section>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<style>
.pos-page{min-height:100vh;height:100vh;padding:0;display:block;background:#f2f5f3;color:#202a35;font:13px/1.4 'DM Sans',Arial,sans-serif}.pos-stage{width:100%;height:100%;min-height:0;padding:0;display:grid;grid-template-columns:190px minmax(0,1fr);place-items:stretch;gap:0;border-radius:0;background:#fff}.pos-sidebar{width:190px;height:100%;padding:18px 13px;display:flex;flex-direction:column;border:0;border-right:1px solid #eef1ef;border-radius:0;background:#fff;color:#253444}.pos-sidebar-brand{width:auto;height:auto;margin:0 0 34px 5px;padding:0;display:flex;align-items:center;gap:10px;border:0;color:#253444}.pos-sidebar-brand>span:first-child{width:42px;height:42px;border-radius:50%;background:#e4f5ec;color:#168346;font-size:24px;font-weight:500}.pos-sidebar-brand>span:last-child{display:grid;gap:1px}.pos-sidebar-brand b{font-size:12px}.pos-sidebar-brand small{font-size:11px}.pos-sidebar-nav{display:grid;flex:1;align-content:start;gap:7px}.pos-sidebar-nav a,.pos-sidebar-nav button{width:100%;min-height:42px;padding:0 10px;display:flex;align-items:center;gap:10px;border:0;border-radius:10px;background:transparent;color:#536277;text-align:left;text-decoration:none;font:600 12px 'DM Sans',Arial,sans-serif;cursor:pointer}.pos-sidebar-nav a:hover,.pos-sidebar-nav button:hover{background:#edf7f1;color:#168346}.pos-sidebar-nav a.selected{background:#168346;color:#fff;box-shadow:0 7px 15px #16834625}.pos-sidebar-nav .side-icon{width:20px;text-align:center;color:#168346;font-size:17px}.pos-sidebar-nav a.selected .side-icon{color:#fff}.pos-sidebar-nav button{margin-top:auto}.pos-app{width:100%;height:100%;min-height:0;padding:0;overflow:auto;border:0;border-radius:0;background:#f7f9f8;box-shadow:none}.pos-toolbar{height:66px;padding:0 22px;display:flex;align-items:center;gap:14px;border-bottom:1px solid #edf0ee;background:#fff}.menu-toggle{width:38px;height:38px;border:0;border-radius:12px;background:#f5f7f6;color:#394755;font-size:19px}.toolbar-search,.panel-search{height:38px;padding:0 12px;display:flex;align-items:center;gap:9px;border:1px solid #e8edeb;border-radius:99px;background:#fff;color:#273744}.toolbar-search{width:min(460px,38vw)}.toolbar-search>span,.panel-search>span{font-size:20px}.toolbar-search input,.panel-search input{width:100%;border:0;outline:0;background:transparent;color:#243247;font:12px 'DM Sans',Arial,sans-serif}.toolbar-search input::placeholder,.panel-search input::placeholder{color:#919aa5}.toolbar-actions{margin-left:auto;display:flex;align-items:center;gap:16px}.cashier-role{min-height:40px;padding:4px 12px 4px 4px;display:flex;align-items:center;gap:9px;border:1px solid #e9eeeb;border-radius:99px;background:#fff;color:#394655;font-size:12px}.role-avatar{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:#e0f3e9;color:#168346;font-weight:700}.notification-button{position:relative;width:40px;height:40px;border:0;border-radius:50%;background:#f6f8f7;font-size:18px}.notification-button i{position:absolute;top:-3px;right:-2px;width:17px;height:17px;display:grid;place-items:center;border-radius:50%;background:#dc4036;color:#fff;font-size:10px;font-style:normal}.new-sale-button{min-height:40px;padding:0 18px;border:0;border-radius:99px;background:#168346;color:#fff;font:700 12px 'DM Sans',Arial,sans-serif;cursor:pointer}.new-sale-button:hover,.process-payment:hover:not(:disabled){background:#0e713b}.pos-content{max-width:1700px;margin:0 auto;padding:18px 24px 24px}.pos-heading{margin-bottom:14px;display:flex;align-items:flex-end;justify-content:space-between}.pos-heading small{color:#657286;font-size:10px;font-weight:700;letter-spacing:.1em}.pos-heading h1{margin:3px 0 0;color:#233143;font-size:24px;letter-spacing:-.035em}.today-label{padding:6px 11px;border:1px solid #e3e9e6;border-radius:8px;background:#fff;color:#718093;font-size:11px}.pos-metrics{margin-bottom:14px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:11px}.pos-metrics article{min-height:82px;padding:12px;display:flex;align-items:center;gap:12px;border:1px solid #edf0ef;border-radius:15px;background:linear-gradient(145deg,#fff,#fbfdfc);box-shadow:0 4px 13px #25344408}.metric-icon{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;border-radius:50%;background:#dff4e8;color:#168346;font-size:20px;font-weight:700}.money-icon{background:#168346;color:white}.pending-icon{background:#fff4dd;color:#b77c1d}.complete-icon{background:#dff4e8;color:#168346}.pos-metrics article>div{display:grid;gap:1px}.pos-metrics small{color:#687587;font-size:11px}.pos-metrics strong{color:#253243;font-size:20px}.pos-metrics em{color:#168346;font-size:10px;font-style:normal}.pos-main-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(350px,.9fr);gap:12px}.pos-panel{min-width:0;border:1px solid #e9eeeb;border-radius:16px;background:#fff;box-shadow:0 4px 14px #25344408}.menu-panel,.current-order-panel{min-height:340px;padding:14px}.pos-panel-heading{margin-bottom:11px;display:flex;align-items:center;justify-content:space-between;gap:12px}.pos-panel-heading h2,.customer-panel h2,.payment-panel h2{margin:0;color:#263448;font-size:15px}.pos-panel-heading h2 span,.customer-panel h2 span,.payment-panel h2 span{margin-right:8px;color:#168346}.menu-filters{display:flex;align-items:center;gap:8px}.menu-filters select{height:35px;padding:0 10px;border:1px solid #e5ebe8;border-radius:99px;background:#fff;color:#58677b;font:11px 'DM Sans',Arial,sans-serif}.panel-search{width:155px;height:35px}.panel-search>span{font-size:18px}.pos-product-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.pos-product-card{min-width:0;padding:4px;border:1px solid #edf1ef;border-radius:13px;background:#fff;box-shadow:0 3px 9px #26344808}.pos-product-image{width:100%;height:95px;padding:0;overflow:hidden;display:grid;place-items:center;border:0;border-radius:10px;background:#f3f5f4;cursor:pointer}.pos-product-image img{width:100%;height:100%;object-fit:cover}.pos-product-image>span{font-size:30px}.pos-product-info{padding:7px 4px 1px;display:flex;align-items:center;justify-content:space-between;gap:4px}.pos-product-info>div{min-width:0;display:grid;gap:2px}.pos-product-info b{overflow:hidden;color:#263448;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.pos-product-info strong{color:#253448;font-size:11px}.pos-product-info>button{padding:5px 8px;border:0;border-radius:99px;background:#168346;color:#fff;font:700 10px 'DM Sans',Arial,sans-serif;white-space:nowrap;cursor:pointer}.pos-product-info>button:hover{background:#0e713b}.pos-product-info>button span{font-size:12px}.pos-empty{grid-column:1/-1;padding:25px;color:#8290a0;text-align:center}.current-order-panel{display:flex;flex-direction:column}.clear-order{padding:7px 10px;border:0;border-radius:99px;background:#e4f5eb;color:#168346;font:700 10px 'DM Sans',Arial,sans-serif;cursor:pointer}.clear-order:disabled{opacity:.5;cursor:not-allowed}.pos-cart-list{min-height:80px;max-height:210px;overflow:auto}.pos-cart-empty{padding:28px 8px;border:1px solid #edf1ef;border-radius:12px;color:#8995a2;text-align:center;font-size:12px}.pos-cart-row{min-height:62px;padding:6px 3px;display:grid;grid-template-columns:46px minmax(0,1fr) auto auto 22px;align-items:center;gap:8px;border-bottom:1px solid #eff2f0}.pos-cart-row>img,.pos-cart-placeholder{width:44px;height:44px;display:grid;place-items:center;object-fit:cover;border-radius:10px;background:#f2f5f3;font-size:19px}.pos-cart-name{min-width:0;display:grid;gap:2px}.pos-cart-name b{overflow:hidden;color:#263448;font-size:11px;text-overflow:ellipsis;white-space:nowrap}.pos-cart-name small{color:#7e8997;font-size:10px}.pos-quantity{display:flex;align-items:center;gap:7px;padding:4px 7px;border:1px solid #edf0ee;border-radius:99px}.pos-quantity button{width:18px;height:18px;border:0;border-radius:50%;background:#f3f6f4;color:#475569;cursor:pointer}.pos-quantity b{min-width:10px;text-align:center;font-size:11px}.pos-cart-row>strong{font-size:11px;white-space:nowrap}.remove-line{border:0;background:none;color:#86919e;font-size:18px;cursor:pointer}.pos-totals{margin-top:auto;padding-top:8px}.pos-totals>div{min-height:26px;display:flex;align-items:center;justify-content:space-between;color:#556477;font-size:11px}.pos-totals>div>b{color:#263448;font-weight:600}.discount-row{gap:7px}.discount-row input{width:48px;height:26px;border:1px solid #e4eae7;border-radius:7px;text-align:center;font:11px 'DM Sans',Arial,sans-serif}.discount-row>b{margin-left:auto}.pos-totals .total-row{min-height:42px;margin-top:5px;padding:0 12px;border-radius:10px;background:#e3f5ea;color:#203c2d;font-size:14px}.pos-totals .total-row b{color:#16743d;font-size:18px}.pos-bottom-grid{margin-top:12px;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(350px,.9fr);gap:12px}.customer-panel,.payment-panel{padding:14px}.customer-panel h2,.payment-panel h2{margin-bottom:12px}.pos-customer-fields{display:grid;grid-template-columns:1.2fr .8fr .8fr;gap:10px}.pos-customer-fields label,.cash-received label{display:grid;gap:6px;color:#48576a;font-size:10px;font-weight:600}.pos-customer-fields input,.pos-customer-fields select,.cash-received input{width:100%;height:35px;padding:0 11px;border:1px solid #e5ebe8;border-radius:10px;background:#fff;color:#334155;font:11px 'DM Sans',Arial,sans-serif}.payment-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.payment-options button{min-height:48px;padding:5px;border:1px solid #e8eeeb;border-radius:12px;background:#fff;color:#465568;font:600 10px 'DM Sans',Arial,sans-serif;cursor:pointer}.payment-options button>span{margin-right:4px;color:#168346}.payment-options button.chosen{border-color:#b7e4cb;background:#e4f6eb;color:#16743d;box-shadow:0 3px 9px #16834615}.cash-received{margin:8px 0;display:flex;align-items:flex-end;gap:10px}.cash-received label{flex:1;grid-template-columns:auto 1fr;align-items:center}.cash-received input{height:30px}.cash-received>span{padding-bottom:7px;color:#168346;font-size:10px}.pos-notice{margin:7px 0;color:#b3453f;font-size:11px}.payment-actions{margin-top:8px;display:grid;grid-template-columns:1fr .65fr;gap:9px}.payment-actions button{min-height:39px;border:0;border-radius:10px;font:700 11px 'DM Sans',Arial,sans-serif;cursor:pointer}.process-payment{background:#168346;color:#fff}.process-payment:disabled{opacity:.5;cursor:not-allowed}.print-receipt{background:#f0f3f1;color:#334155}.cashier-page:not(.pos-page){display:none}@media(max-width:1160px){.pos-product-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.pos-main-grid,.pos-bottom-grid{grid-template-columns:minmax(0,1.2fr) minmax(330px,1fr)}}@media(max-width:900px){.pos-page{height:auto;min-height:100vh}.pos-stage{height:auto;min-height:100vh;grid-template-columns:170px minmax(0,1fr)}.pos-sidebar{width:170px;padding:14px 9px}.pos-sidebar-brand>span:last-child{font-size:10px}.pos-sidebar-nav a,.pos-sidebar-nav button{font-size:10px}.pos-toolbar{padding:0 13px}.toolbar-search{width:min(300px,34vw)}.toolbar-actions{gap:8px}.cashier-role{padding-right:8px}.pos-main-grid,.pos-bottom-grid{grid-template-columns:1fr}.menu-panel{min-height:0}.current-order-panel{min-height:250px}.pos-product-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:620px){.pos-stage{grid-template-columns:1fr}.pos-sidebar{width:100%;height:auto;min-height:0;padding:8px 10px;border-right:0;border-bottom:1px solid #e8eeeb}.pos-sidebar-brand{margin:0 0 7px 3px}.pos-sidebar-brand>span:first-child{width:32px;height:32px;font-size:19px}.pos-sidebar-nav{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.pos-sidebar-nav a,.pos-sidebar-nav button{min-height:45px;padding:4px;flex-direction:column;justify-content:center;gap:2px;text-align:center;font-size:9px}.pos-sidebar-nav .side-icon{font-size:15px}.pos-sidebar-nav button{margin:0}pos-toolbar{height:auto;min-height:58px;flex-wrap:wrap;padding:8px 10px}.menu-toggle{width:33px;height:33px}.toolbar-search{width:calc(100% - 48px);height:34px}.toolbar-actions{width:100%;justify-content:space-between;margin:0}.cashier-role{min-height:34px}.notification-button{width:34px;height:34px}.new-sale-button{min-height:34px;padding:0 12px}.pos-content{padding:13px 10px 20px}.pos-heading h1{font-size:20px}.today-label{display:none}.pos-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pos-metrics article{min-height:73px;padding:9px;gap:8px}.metric-icon{width:38px;height:38px;flex-basis:38px;font-size:16px}.pos-metrics strong{font-size:16px}.pos-metrics small{font-size:10px}.pos-metrics em{font-size:9px}.menu-panel,.current-order-panel,.customer-panel,.payment-panel{padding:10px}.pos-panel-heading{align-items:flex-start;flex-direction:column}.menu-filters{width:100%}.menu-filters select{max-width:45%}.panel-search{flex:1;width:auto}.pos-product-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.pos-product-image{height:88px}.pos-cart-row{grid-template-columns:38px minmax(0,1fr) auto 18px;gap:5px}.pos-cart-row>img,.pos-cart-placeholder{width:36px;height:36px}.pos-cart-row>strong{grid-column:2;grid-row:2;font-size:10px}.pos-quantity{gap:4px;padding:3px}.pos-quantity button{width:16px;height:16px}.remove-line{grid-column:4;grid-row:1}.pos-customer-fields{grid-template-columns:1fr 1fr}.pos-customer-fields label:first-child{grid-column:1/-1}.payment-options{gap:5px}.payment-options button{font-size:9px}.payment-actions{grid-template-columns:1fr .8fr}.process-payment,.print-receipt{font-size:10px}}
</style><style>
.pos-sidebar-brand{justify-content:flex-start;gap:8px}.pos-brand-icon{width:39px;height:39px;flex:0 0 39px;display:grid;place-items:center;border:0;border-radius:12px;background:#e8eee3;color:#4c6a4c}.pos-brand-icon svg{width:24px;height:24px}.pos-brand-name{max-width:110px;color:#283b2d;font-size:11px;font-weight:700;line-height:1.2;white-space:normal}.pos-brand-name i{color:inherit;font-style:italic}
</style>
<style>
.pos-sidebar-brand>span:first-child.pos-brand-icon{width:39px;height:39px;border:1px solid #b8d2f0;border-radius:10px;background:#fff;color:#1c5b9d;font-size:initial}
</style>
