<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { orderApi } from '../../api/orderApi'
import { useCartStore } from '../../stores/cart'

const cart = useCartStore()
const router = useRouter()
const name = ref(JSON.parse(localStorage.getItem('user') || '{}')?.name || '')
const phone = ref('')
const tableNumber = ref('')
const notes = ref('')
const paymentMethod = ref('at-counter')
const loading = ref(false)
const error = ref('')
const money = value => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(value)
const total = computed(() => cart.subtotal)

async function submitOrder() {
  error.value = ''
  if (!cart.items.length) { error.value = 'Your cart is empty.'; return }
  loading.value = true
  try {
    const payload = { customerName: name.value.trim(), phone: phone.value.trim(), tableNumber: tableNumber.value.trim(), notes: notes.value.trim(), paymentMethod: paymentMethod.value, items: cart.items.map(item => ({ menuItemId: item.id, quantity: item.quantity })) }
    const { data } = await orderApi.create(payload)
    const order = data?.data || data
    const id = order?.id ?? order?._id
    cart.clear()
    router.push({ name: 'orders', query: { placed: id || '1' } })
  } catch (e) { error.value = e.response?.data?.message || 'We couldn’t place your order. Please check your details and try again.' }
  finally { loading.value = false }
}
</script>

<template>
  <div class="page-heading"><span class="eyebrow">ALMOST TIME TO EAT</span><h1>Checkout<span>.</span></h1><p>Tell us a little about your visit and we’ll take it from here.</p></div>
  <div v-if="!cart.items.length" class="empty-state"><div class="empty-icon">♧</div><h2>Nothing to check out yet.</h2><p>Your cart is empty. Let’s find something delicious.</p><RouterLink to="/menu" class="primary-button">Browse the menu</RouterLink></div>
  <form v-else class="checkout-layout" @submit.prevent="submitOrder"><section class="checkout-form"><h2>Your details</h2><p class="section-intro">We’ll use these details for your order.</p><div class="form-field"><label for="guest-name">Name</label><input id="guest-name" v-model="name" autocomplete="name" placeholder="Name for the order" required /></div><div class="form-field"><label for="phone">Phone number</label><input id="phone" v-model="phone" autocomplete="tel" type="tel" placeholder="How can we reach you?" required /></div><div class="form-field"><label for="table">Table number</label><input id="table" v-model="tableNumber" placeholder="e.g. 4" required /></div><div class="form-field"><label for="notes">Anything we should know? <span>(optional)</span></label><textarea id="notes" v-model="notes" placeholder="Allergies or special requests"></textarea></div><h2 class="payment-title">Payment</h2><label class="payment-option"><input v-model="paymentMethod" type="radio" value="at-counter" /><span><b>Pay at the counter</b><small>Settle your bill when you’re ready.</small></span><i></i></label><label class="payment-option"><input v-model="paymentMethod" type="radio" value="cash" /><span><b>Cash at the table</b><small>We’ll bring the bill to you.</small></span><i></i></label><p v-if="error" class="error-box" role="alert">{{ error }}</p><button class="primary-button place-order" type="submit" :disabled="loading">{{ loading ? 'Placing your order…' : 'Place my order' }} <span v-if="!loading">→</span></button><RouterLink to="/cart" class="back-to-cart">← Back to cart</RouterLink></section><aside class="summary-card"><span class="eyebrow">YOUR ORDER</span><h2>On the table</h2><div v-for="item in cart.items" :key="item.id" class="order-line"><span><b>{{ item.quantity }}×</b> {{ item.name }}</span><strong>{{ money(item.price * item.quantity) }}</strong></div><div class="summary-divider"></div><div class="summary-line"><span>Subtotal</span><b>{{ money(total) }}</b></div><div class="summary-line"><span>Tax & service</span><span>Included at payment</span></div><div class="summary-divider"></div><div class="summary-line total"><span>Due at restaurant</span><b>{{ money(total) }}</b></div><div class="fresh-note"><span>✳</span> Prepared fresh when you order</div></aside></form>
</template>

<style scoped>
.page-heading h1 span{color:#bd7854}.checkout-layout{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:55px;align-items:start}.checkout-form{max-width:620px}.checkout-form h2,.summary-card h2{margin:0;color:#2e4232;font:600 23px 'Playfair Display',serif}.section-intro{margin:7px 0 24px;color:#85867e;font-size:11px}.form-field label span{color:#999a91;font-weight:400}.payment-title{margin:28px 0 14px!important}.payment-option{min-height:64px;margin-bottom:9px;padding:12px 14px;display:flex;align-items:center;gap:12px;position:relative;border:1px solid #e3e5dc;border-radius:6px;background:#fffefa;cursor:pointer}.payment-option input{accent-color:#526c49}.payment-option span{display:grid;gap:4px}.payment-option b{color:#3d4738;font-size:11px}.payment-option small{color:#888a81;font-size:10px}.payment-option i{width:8px;height:8px;margin-left:auto;border-radius:50%;background:#c0c5b8}.payment-option input:checked~i{background:#68845e;box-shadow:0 0 0 4px #e8eee4}.place-order{min-width:205px;margin:15px 16px 0 0}.back-to-cart{color:#738269;text-decoration:none;font-size:11px}.summary-card{padding:24px;border:1px solid #e7e8df;border-radius:8px;background:#fffefa}.summary-card h2{margin:8px 0 20px}.order-line{display:flex;justify-content:space-between;gap:10px;margin:13px 0;color:#77796f;font-size:10px}.order-line b{color:#637658;margin-right:4px}.order-line strong{white-space:nowrap;color:#515b49}.summary-divider{height:1px;margin:18px 0;background:#e9e9e2}.summary-line{display:flex;justify-content:space-between;margin:14px 0;color:#77796f;font-size:10px}.summary-line b{color:#4b5944}.summary-line.total{font-weight:700;color:#343c31;font-size:11px}.summary-line.total b{color:#3c5837;font-size:16px}.fresh-note{margin-top:21px;padding-top:15px;border-top:1px solid #eeeee7;color:#78866f;font-size:9px}.fresh-note span{color:#b17d50;margin-right:6px}@media(max-width:740px){.checkout-layout{grid-template-columns:1fr;gap:28px}.checkout-form{order:2}.summary-card{order:1}.place-order{min-width:180px}}
</style>
