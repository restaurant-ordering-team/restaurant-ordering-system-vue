<script setup>
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const cart = useCartStore()
const title = computed(() => route.name === 'home' ? 'Good food, good mood.' : '')
</script>

<template>
  <div class="customer-app">
    <header class="site-header">
      <div class="header-inner">
        <RouterLink to="/" class="site-brand" aria-label="Restaurant Ordering System home"><span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="brand-name">Restaurant <i>Ordering</i> System</span></RouterLink>
        <nav class="main-nav" aria-label="Main navigation">
          <RouterLink to="/" :class="{ active: route.name === 'home' }">Home</RouterLink>
          <RouterLink to="/menu" :class="{ active: ['menu','menu-detail'].includes(route.name) }">Our menu</RouterLink>
          <RouterLink to="/orders" :class="{ active: route.name === 'orders' }">My orders</RouterLink>
        </nav>
        <div class="header-actions">
          <RouterLink to="/cart" class="cart-link" aria-label="View cart"><svg viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.1 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L21 9H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1" fill="currentColor"/><circle cx="18" cy="20" r="1" fill="currentColor"/></svg><span>Cart</span><b>{{ cart.count }}</b></RouterLink>
          <RouterLink to="/admin/login" class="admin-account-link">Admin login</RouterLink>
          <RouterLink to="/login" class="account-link">Sign in <span>↗</span></RouterLink>
        </div>
      </div>
    </header>
    <main class="customer-main" :class="{ 'home-main': route.name === 'home' }">
      <RouterView />
    </main>
    <footer class="site-footer"><RouterLink to="/" class="footer-brand">Restaurant <i>Ordering</i> System</RouterLink><p>Good food is better when shared.</p><div><RouterLink to="/menu">Explore the menu</RouterLink><span>© 2025 Restaurant Ordering System</span></div></footer>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');
:root{font-family:'DM Sans',sans-serif;color:#282a22;background:#faf9f5;font-synthesis:none}*{box-sizing:border-box}body{margin:0;min-width:320px}button,input,textarea,select{font:inherit}.customer-app{min-height:100vh;display:flex;flex-direction:column}.site-header{height:82px;background:#fffefa;border-bottom:1px solid #eeece4;position:sticky;top:0;z-index:10}.header-inner{max-width:1180px;height:100%;margin:auto;padding:0 28px;display:flex;align-items:center;justify-content:space-between;gap:28px}.site-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#283b2d;font-size:21px;font-weight:700;letter-spacing:-.8px;line-height:1}.site-brand small{display:block;margin-top:6px;color:#99998e;font-size:8px;letter-spacing:1.4px;font-weight:600}.brand-icon{display:grid;place-items:center;width:39px;height:39px;border-radius:12px;background:#e8eee3;color:#4c6a4c;font-size:24px}.brand-dot,.footer-brand span{color:#c27653}.main-nav{display:flex;align-items:center;gap:34px;height:100%}.main-nav a{height:100%;display:flex;align-items:center;position:relative;color:#74766e;text-decoration:none;font-size:13px;font-weight:600}.main-nav a:hover,.main-nav a.active{color:#314934}.main-nav a.active:after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;background:#607b57}.header-actions{display:flex;align-items:center;gap:20px}.cart-link{display:flex;align-items:center;gap:7px;text-decoration:none;color:#34372f;font-size:13px;font-weight:600}.cart-link svg{width:19px;height:19px}.cart-link b{display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border-radius:50px;background:#e9eee4;color:#3f5b3d;font-size:10px}.account-link{border:1px solid #d8ddd2;border-radius:6px;padding:10px 14px;color:#3d533e;text-decoration:none;font-size:12px;font-weight:600}.account-link:hover{background:#f1f4ed}.account-link span{margin-left:8px;color:#82917b}.customer-main{width:100%;max-width:1180px;padding:48px 28px 72px;margin:0 auto;flex:1}.home-main{max-width:none;padding:0 0 72px}.site-footer{padding:26px max(28px,calc((100vw - 1124px)/2));background:#283b2d;color:#d8dfd3;display:flex;align-items:center;gap:24px;font-size:11px}.footer-brand{color:#fffefa;text-decoration:none;font:600 21px 'Playfair Display',serif}.site-footer p{margin:0;color:#aebbad}.site-footer>div{display:flex;gap:22px;margin-left:auto}.site-footer a:not(.footer-brand){color:#d8dfd3;text-decoration:none}.site-footer>div span{color:#aebbad}.page-heading{margin:0 0 30px}.eyebrow{color:#788a6d;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase}.page-heading h1,.section-title{font:600 clamp(32px,4vw,46px)/1.12 'Playfair Display',serif;color:#283b2d;letter-spacing:-.8px;margin:10px 0}.page-heading p{color:#85867e;font-size:14px;margin:0}.primary-button,.secondary-button{min-height:46px;padding:0 21px;border:0;border-radius:6px;background:#486442;color:white;text-decoration:none;display:inline-flex;justify-content:center;align-items:center;gap:9px;font-size:12px;font-weight:700;cursor:pointer;transition:.18s}.primary-button:hover{background:#354e32;transform:translateY(-1px)}.secondary-button{background:#fff;border:1px solid #dce0d6;color:#4b6045}.secondary-button:hover{background:#f3f5ef}.primary-button:disabled{opacity:.6;cursor:wait}.muted{color:#85867e}.error-box{padding:13px 16px;background:#fff2ee;border:1px solid #f0d2c7;border-radius:7px;color:#9e4c38;font-size:13px}.empty-state{padding:60px 24px;text-align:center;border:1px dashed #d9ded3;border-radius:10px;background:#fffefa}.empty-state .empty-icon{font-size:34px;color:#73876a}.empty-state h2{font:600 25px 'Playfair Display',serif;color:#283b2d;margin:12px 0 7px}.empty-state p{max-width:360px;margin:0 auto 20px;color:#85867e;font-size:13px;line-height:1.7}.loading-state{text-align:center;padding:60px;color:#777}.form-field{display:grid;gap:8px;margin:0 0 17px}.form-field label{font-size:12px;font-weight:600;color:#474a40}.form-field input,.form-field textarea,.form-field select{width:100%;border:1px solid #ddded6;border-radius:6px;background:white;padding:12px 13px;color:#32352d;outline:0;font-size:13px}.form-field input:focus,.form-field textarea:focus,.form-field select:focus{border-color:#7d9874;box-shadow:0 0 0 3px #718d691b}.form-field textarea{min-height:86px;resize:vertical}@media(max-width:740px){.site-header{height:auto;position:static}.header-inner{min-height:72px;padding:0 18px;gap:12px;flex-wrap:wrap}.site-brand{font-size:18px}.site-brand small{font-size:7px}.brand-icon{width:34px;height:34px}.main-nav{order:3;width:100%;height:42px;justify-content:center;gap:35px;border-top:1px solid #f1efe9}.main-nav a{font-size:12px}.header-actions{gap:12px;margin-left:auto}.account-link{display:none}.customer-main{padding:32px 18px 52px}.home-main{padding:0 0 52px}.site-footer{padding:23px 18px;flex-wrap:wrap;gap:9px}.site-footer p{width:100%;order:2}.site-footer>div{width:100%;margin:6px 0 0;justify-content:space-between;order:3;font-size:10px}.page-heading h1{font-size:35px}}
</style>

<style>
.site-brand{color:#273b2e;font-size:16px;letter-spacing:-.4px;white-space:nowrap}
.site-brand i,.footer-brand i{color:#3377bd;font-style:normal}
.brand-icon{width:39px;height:39px;border:1px solid #b8d2f0;border-radius:10px;background:#fff;color:#1c5b9d;font-size:initial}
.brand-icon svg{width:25px;height:25px}
.footer-brand{color:#fffefa;font:700 14px 'DM Sans',sans-serif;letter-spacing:-.3px;white-space:nowrap}
.admin-account-link{color:#607b57;text-decoration:none;font-size:12px;font-weight:600;white-space:nowrap}.admin-account-link:hover{text-decoration:underline}
@media(max-width:740px){.site-brand{font-size:14px}.brand-icon{width:34px;height:34px}.brand-icon svg{width:22px;height:22px}}
</style>
