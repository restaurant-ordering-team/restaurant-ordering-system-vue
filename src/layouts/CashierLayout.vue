<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { clearLocalSession } from '../data/localData'

const route = useRoute()
const router = useRouter()
const now = ref(new Date())
const timeLabel = computed(() => now.value.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))
let clockTimer
onMounted(() => { clockTimer = window.setInterval(() => { now.value = new Date() }, 30000) })
onUnmounted(() => window.clearInterval(clockTimer))
function logout() {
  clearLocalSession()
  router.replace('/')
}
</script>

<template>
  <div class="cashier-shell">
    <header class="cashier-topbar">
      <RouterLink to="/" class="cashier-brand" aria-label="Restaurant Ordering System home">
        <span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span class="brand-name">Restaurant <i>Ordering</i> System</span>
      </RouterLink>
      <time class="cashier-clock">{{ timeLabel }}</time>
      <nav class="cashier-tools" aria-label="Cashier tools">
        <RouterLink to="/cashier/order-history" aria-label="Order history" title="Order history"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3.2 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></RouterLink>
        <RouterLink to="/cashier/settings" aria-label="Settings" title="Settings"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 3v4m8-4v4M4 10h16m-10 4 2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></RouterLink>
        <button type="button" aria-label="Logout" title="Logout" @click="logout"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12a8 8 0 1 0 8-8v8H4Z" fill="currentColor"/><path d="M12 3v9h9" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
      </nav>
    </header>
    <main class="cashier-main"><RouterView /></main>
  </div>
</template>

<style>
.cashier-shell,.cashier-shell *{box-sizing:border-box}.cashier-shell{min-height:100vh;background:#edf1f5;color:#242c36;font:14px/1.4 'DM Sans',Arial,sans-serif}.cashier-topbar{height:51px;padding:0 24px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;border-bottom:1px solid #e4e8ec;background:#fff}.cashier-brand{display:inline-flex;align-items:center;gap:10px;color:#283b2d;text-decoration:none;font-size:17px;font-weight:700;letter-spacing:-.6px;line-height:1}.brand-icon{width:39px;height:39px;display:grid;place-items:center;border:1px solid #b8d2f0;border-radius:10px;background:#fff;color:#1c5b9d}.brand-icon svg{width:25px;height:25px}.brand-name i{font-weight:500}.cashier-clock{color:#252d38;font-size:17px;font-weight:600}.cashier-tools{justify-self:end;display:flex;align-items:center;gap:21px}.cashier-tools a,.cashier-tools button{width:24px;height:28px;padding:2px;display:grid;place-items:center;border:0;background:none;color:#293440;cursor:pointer}.cashier-tools svg{width:20px;height:20px}.cashier-tools a:hover,.cashier-tools button:hover{color:#276fe8}.cashier-main{min-height:calc(100vh - 51px)}@media(max-width:600px){.cashier-topbar{height:49px;padding:0 13px;grid-template-columns:1fr auto}.cashier-clock{display:none}.cashier-tools{gap:12px}.cashier-brand{font-size:14px}.brand-icon{width:34px;height:34px}.brand-icon svg{width:22px;height:22px}}
</style>
