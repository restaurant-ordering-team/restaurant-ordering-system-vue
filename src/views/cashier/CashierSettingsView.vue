<script setup>
import { ref } from 'vue'

const storageKey = 'restaurant-cashier-settings'
const defaults = { orderType: 'Dine in', paymentMethod: 'Cash', notifications: true, receiptAfterPayment: true }
function readSettings() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || '{}') } } catch { return { ...defaults } }
}
const settings = ref(readSettings())
const saved = ref(false)
function saveSettings() {
  localStorage.setItem(storageKey, JSON.stringify(settings.value))
  saved.value = true
  window.setTimeout(() => { saved.value = false }, 2500)
}
function resetSettings() { settings.value = { ...defaults }; saveSettings() }
</script>

<template>
  <div class="cashier-settings-page">
    <section class="settings-intro"><div><p class="settings-eyebrow">CASHIER WORKSPACE</p><h2>Settings</h2><p>Manage your cashier preferences for new sales and receipts.</p></div><span class="settings-icon" aria-hidden="true">&#x2699;</span></section>
    <form class="settings-card cashier-preferences" @submit.prevent="saveSettings">
      <header><div><h3>Sales preferences</h3><p>Choose the defaults used when starting a new sale.</p></div></header>
      <div class="settings-fields">
        <label>Default order type<select v-model="settings.orderType"><option>Dine in</option><option>Takeaway</option><option>Delivery</option></select></label>
        <label>Default payment method<select v-model="settings.paymentMethod"><option>Cash</option><option>ABA Pay</option><option>Card</option><option>KHQR</option></select></label>
      </div>
      <label class="setting-toggle"><span><b>Order notifications</b><small>Show notifications for new orders.</small></span><input v-model="settings.notifications" type="checkbox" /></label>
      <label class="setting-toggle"><span><b>Print receipt after payment</b><small>Keep receipt printing enabled for completed sales.</small></span><input v-model="settings.receiptAfterPayment" type="checkbox" /></label>
      <footer><span v-if="saved" class="saved-message" role="status">Settings saved.</span><button type="button" class="settings-reset" @click="resetSettings">Restore defaults</button><button type="submit" class="settings-save">Save settings</button></footer>
    </form>
    <section class="settings-card about-card"><div class="about-mark">R</div><div><p class="settings-eyebrow">ABOUT</p><h3>Restaurant Ordering System</h3><p>Cashier workspace for handling sales, payments, and order activity.</p><dl><div><dt>Workspace</dt><dd>Cashier</dd></div><div><dt>Version</dt><dd>1.0</dd></div></dl></div></section>
  </div>
</template>

<style scoped>
.cashier-settings-page{display:grid;gap:18px;color:#263448}.settings-intro{min-height:125px;padding:22px 25px;display:flex;align-items:center;justify-content:space-between;gap:20px;border:1px solid #d9eee7;border-radius:15px;background:linear-gradient(115deg,#e5f4ef,#f9fcfa)}.settings-eyebrow{margin:0 0 6px;color:#488976;font-size:10px;font-weight:800;letter-spacing:.12em}.settings-intro h2{margin:0;color:#203a34;font-size:25px}.settings-intro>div>p:last-child,.settings-card header p,.about-card>div>p:not(.settings-eyebrow){margin:6px 0 0;color:#788796;font-size:12px}.settings-icon{width:46px;height:46px;display:grid;place-items:center;border-radius:13px;background:#d9f0e6;color:#278369;font-size:25px}.settings-card{padding:22px;border:1px solid #e6ebf0;border-radius:14px;background:#fff;box-shadow:0 3px 12px #24324708}.settings-card h3{margin:0;color:#263448;font-size:16px}.settings-card header p{margin:5px 0 0}.settings-fields{margin:20px 0 8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.settings-fields label{display:grid;gap:7px;color:#536176;font-size:11px;font-weight:700}.settings-fields select{height:40px;padding:0 11px;border:1px solid #e0e7ec;border-radius:9px;background:#fff;color:#344155;font:12px 'DM Sans',Arial,sans-serif}.setting-toggle{min-height:57px;display:flex;align-items:center;justify-content:space-between;gap:18px;border-top:1px solid #edf0f3;color:#344155}.setting-toggle span{display:grid;gap:3px}.setting-toggle b{font-size:12px}.setting-toggle small{color:#8491a0;font-size:10px}.setting-toggle input{width:18px;height:18px;accent-color:#379b85}.settings-card footer{margin-top:14px;display:flex;align-items:center;justify-content:flex-end;gap:9px}.settings-save,.settings-reset{min-height:38px;padding:0 13px;border:1px solid #dfe6eb;border-radius:8px;background:#fff;color:#566579;font:700 11px 'DM Sans',Arial,sans-serif;cursor:pointer}.settings-save{border-color:#379b85;background:#379b85;color:#fff}.settings-reset:hover{background:#f5f8f7}.saved-message{margin-right:auto;color:#278369;font-size:11px;font-weight:700}.about-card{display:flex;align-items:flex-start;gap:17px}.about-mark{width:42px;height:42px;flex:0 0 42px;display:grid;place-items:center;border:1px solid #b8d2f0;border-radius:12px;background:#fff;color:#1c5b9d;font-size:22px}.about-card dl{margin:16px 0 0;display:flex;gap:30px}.about-card dl div{display:grid;gap:3px}.about-card dt{color:#8b96a4;font-size:10px}.about-card dd{margin:0;color:#344155;font-size:12px;font-weight:700}@media(max-width:600px){.settings-intro,.settings-card{padding:17px}.settings-fields{grid-template-columns:1fr}.settings-card footer{flex-wrap:wrap}.saved-message{width:100%}}
</style>