<script setup>
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const currentYear = new Date().getFullYear()
function openSignIn() {
  if (localStorage.getItem('token')) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  router.push('/login')
}
</script>

<template>
  <div class="customer-app">
    <header class="site-header">
      <div class="header-inner container-xl">
        <RouterLink to="/" class="site-brand" aria-label="Restaurant Ordering System home"><span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="brand-name">Restaurant <i>Ordering</i> System</span></RouterLink>
        <nav class="main-nav nav" aria-label="Main navigation">
          <RouterLink to="/" :class="{ active: route.name === 'home' }">Home</RouterLink>
          <RouterLink to="/menu" :class="{ active: ['menu','menu-detail'].includes(route.name) }">Our menu</RouterLink>
          <RouterLink to="/orders" :class="{ active: route.name === 'orders' }">My orders</RouterLink>
          <RouterLink to="/contact" :class="{ active: route.name === 'contact' }">Contact</RouterLink>
        </nav>
        <div class="header-actions">
          <RouterLink to="/cart" class="cart-link" aria-label="View cart"><svg viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.1 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L21 9H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1" fill="currentColor"/><circle cx="18" cy="20" r="1" fill="currentColor"/></svg><span>Cart</span><b>{{ cart.count }}</b></RouterLink>
          <RouterLink to="/login" class="account-link" @click.prevent="openSignIn">Sign in <span>↗</span></RouterLink>
        </div>
      </div>
    </header>
    <main class="customer-main container-xl" :class="{ 'home-main': route.name === 'home' }">
      <RouterView />
    </main>
    <footer class="site-footer"><RouterLink to="/" class="footer-brand">Restaurant <i>Ordering</i> System</RouterLink><p>Good food is better when shared.</p><div class="container-xl"><RouterLink to="/menu">Explore the menu</RouterLink><RouterLink to="/contact">Contact us</RouterLink><span>© {{ currentYear }} Restaurant Ordering System</span></div></footer>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');
:root{font-family:'DM Sans',sans-serif;color:#282a22;background:#faf9f5;font-synthesis:none}*{box-sizing:border-box}body{margin:0;min-width:320px}button,input,textarea,select{font:inherit}.customer-app{min-height:100vh;display:flex;flex-direction:column}.site-header{height:82px;background:#fffefa;border-bottom:1px solid #eeece4;position:sticky;top:0;z-index:10}.header-inner{max-width:1180px;height:100%;margin:auto;padding:0 28px;display:flex;align-items:center;justify-content:space-between;gap:28px}.site-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#283b2d;font-size:21px;font-weight:700;letter-spacing:-.8px;line-height:1}.site-brand small{display:block;margin-top:6px;color:#99998e;font-size:8px;letter-spacing:1.4px;font-weight:600}.brand-icon{display:grid;place-items:center;width:39px;height:39px;border-radius:12px;background:#e8eee3;color:#4c6a4c;font-size:24px}.brand-dot,.footer-brand span{color:#c27653}.main-nav{display:flex;align-items:center;gap:34px;height:100%}.main-nav a{height:100%;display:flex;align-items:center;position:relative;color:#74766e;text-decoration:none;font-size:13px;font-weight:600}.main-nav a:hover,.main-nav a.active{color:#314934}.main-nav a.active:after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;background:#607b57}.header-actions{display:flex;align-items:center;gap:20px}.cart-link{display:flex;align-items:center;gap:7px;text-decoration:none;color:#34372f;font-size:13px;font-weight:600}.cart-link svg{width:19px;height:19px}.cart-link b{display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border-radius:50px;background:#e9eee4;color:#3f5b3d;font-size:10px}.account-link{border:1px solid #d8ddd2;border-radius:6px;padding:10px 14px;color:#3d533e;text-decoration:none;font-size:12px;font-weight:600}.account-link:hover{background:#f1f4ed}.account-link span{margin-left:8px;color:#82917b}.customer-main{width:100%;max-width:1180px;padding:48px 28px 72px;margin:0 auto;flex:1}.home-main{max-width:none;padding:0 0 72px}.site-footer{padding:26px max(28px,calc((100vw - 1124px)/2));background:#283b2d;color:#d8dfd3;display:flex;align-items:center;gap:24px;font-size:11px}.footer-brand{color:#fffefa;text-decoration:none;font:600 21px 'Playfair Display',serif}.site-footer p{margin:0;color:#aebbad}.site-footer>div{display:flex;gap:22px;margin-left:auto}.site-footer a:not(.footer-brand){color:#d8dfd3;text-decoration:none}.site-footer>div span{color:#aebbad}.page-heading{margin:0 0 30px}.eyebrow{color:#788a6d;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase}.page-heading h1,.section-title{font:600 clamp(32px,4vw,46px)/1.12 'Playfair Display',serif;color:#283b2d;letter-spacing:-.8px;margin:10px 0}.page-heading p{color:#85867e;font-size:14px;margin:0}.primary-button,.secondary-button{min-height:46px;padding:0 21px;border:0;border-radius:6px;background:#486442;color:white;text-decoration:none;display:inline-flex;justify-content:center;align-items:center;gap:9px;font-size:12px;font-weight:700;cursor:pointer;transition:.18s}.primary-button:hover{background:#354e32;transform:translateY(-1px)}.secondary-button{background:#fff;border:1px solid #dce0d6;color:#4b6045}.secondary-button:hover{background:#f3f5ef}.primary-button:disabled{opacity:.6;cursor:wait}.muted{color:#85867e}.error-box{padding:13px 16px;background:#fff2ee;border:1px solid #f0d2c7;border-radius:7px;color:#9e4c38;font-size:13px}.empty-state{padding:60px 24px;text-align:center;border:1px dashed #d9ded3;border-radius:10px;background:#fffefa}.empty-state .empty-icon{font-size:34px;color:#73876a}.empty-state h2{font:600 25px 'Playfair Display',serif;color:#283b2d;margin:12px 0 7px}.empty-state p{max-width:360px;margin:0 auto 20px;color:#85867e;font-size:13px;line-height:1.7}.loading-state{text-align:center;padding:60px;color:#777}.form-field{display:grid;gap:8px;margin:0 0 17px}.form-field label{font-size:12px;font-weight:600;color:#474a40}.form-field input,.form-field textarea,.form-field select{width:100%;border:1px solid #ddded6;border-radius:6px;background:white;padding:12px 13px;color:#32352d;outline:0;font-size:13px}.form-field input:focus,.form-field textarea:focus,.form-field select:focus{border-color:#7d9874;box-shadow:0 0 0 3px #718d691b}.form-field textarea{min-height:86px;resize:vertical}@media(max-width:740px){.site-header{height:auto;position:static}.header-inner{min-height:72px;padding:0 18px;gap:12px;flex-wrap:wrap}.site-brand{font-size:18px}.site-brand small{font-size:7px}.brand-icon{width:34px;height:34px}.main-nav{order:3;width:100%;height:42px;justify-content:center;gap:35px;border-top:1px solid #f1efe9}.main-nav a{font-size:12px}.header-actions{gap:12px;margin-left:auto}.account-link{display:none}.customer-main{padding:32px 18px 52px}.home-main{padding:0 0 52px}.site-footer{padding:23px 18px;flex-wrap:wrap;gap:9px}.site-footer p{width:100%;order:2}.site-footer>div{width:100%;margin:6px 0 0;justify-content:space-between;order:3;font-size:10px}.page-heading h1{font-size:35px}}
</style>

<style>
.site-header{background:#fffefaed;backdrop-filter:saturate(150%) blur(14px);box-shadow:0 8px 22px #263a2810}
.header-inner{gap:clamp(14px,2.2vw,30px)}
.main-nav{gap:clamp(18px,2.6vw,34px)}
.main-nav a{font-size:12px;letter-spacing:.01em}
.cart-link b{font-variant-numeric:tabular-nums}
.page-heading{max-width:760px}
.page-heading p{line-height:1.7}
.primary-button,.secondary-button{min-height:46px;border-radius:8px;transition:transform .18s ease,background-color .18s ease,border-color .18s ease,box-shadow .18s ease}
.primary-button:hover,.secondary-button:hover{transform:translateY(-1px);box-shadow:0 7px 16px #283b2d15}
.empty-state{border-radius:14px}
.form-field input,.form-field textarea,.form-field select{border-radius:8px}
.form-field input:focus,.form-field textarea:focus,.form-field select:focus{border-color:#718b67;box-shadow:0 0 0 4px #718b671c}
.site-footer{min-height:112px}
@media(max-width:740px){.main-nav a{font-size:11px}.site-footer{min-height:0}}
</style>


<style>
.site-brand{color:#273b2e;font-size:16px;letter-spacing:-.4px;white-space:nowrap}
.site-brand i{color:#a86143;font-style:normal}
.footer-brand i{color:#d6a27c;font-style:normal}
.brand-icon{width:39px;height:39px;border:1px solid #d6e0ce;border-radius:12px;background:#edf2e9;color:#486442;font-size:initial;transition:transform .2s ease,background .2s ease}
.site-brand:hover .brand-icon{transform:rotate(-5deg);background:#e4ecdd}
.brand-icon svg{width:25px;height:25px}
.footer-brand{color:#fffefa;font:700 14px 'DM Sans',sans-serif;letter-spacing:-.3px;white-space:nowrap}
@media(max-width:740px){.site-header{position:sticky;top:0}.site-brand{font-size:14px}.brand-icon{width:34px;height:34px}.brand-icon svg{width:22px;height:22px}}
</style>
<style>
.header-inner.container-xl,.customer-main.container-xl,.site-footer>.container-xl{width:100%;max-width:none}
.header-inner.container-xl{padding-inline:clamp(20px,4vw,64px)}
.customer-main.container-xl:not(.home-main){padding-inline:clamp(20px,4vw,64px)}
@media(max-width:740px){.main-nav{justify-content:space-between;gap:clamp(10px,4vw,28px)}.header-inner{gap:8px}.site-brand{font-size:13px}.header-actions{gap:5px}.cart-link{padding:6px 7px}}
@media(max-width:360px){.site-brand{font-size:12px}.brand-icon{width:31px;height:31px}.brand-icon svg{width:20px;height:20px}}
.main-nav a{transition:color .18s ease}
.main-nav a.active:after{height:3px;border-radius:3px 3px 0 0}
.cart-link{padding:8px 10px;border:1px solid transparent;border-radius:8px;transition:background .18s ease,border-color .18s ease}
.cart-link:hover{border-color:#e1e8dc;background:#f4f6f1}
.cart-link b{background:#e7eee2;color:#3f5b3d}
.account-link{transition:background .18s ease,border-color .18s ease}
.account-link:hover{border-color:#bfceb5;background:#eef2e9}
</style>

<style>
.customer-app .eyebrow{font-size:11px;letter-spacing:1.4px}
.customer-app .page-heading p{font-size:15px;line-height:1.65}
.customer-app .empty-state p{font-size:15px;line-height:1.65}
.customer-app .loading-state{font-size:16px}
.customer-app .primary-button,.customer-app .secondary-button{font-size:14px}
.customer-app .main-nav a,.customer-app .cart-link{font-size:14px}
.customer-app .site-footer{font-size:13px;line-height:1.6}
.customer-app .site-footer>div{flex-wrap:wrap;gap:10px 22px}
.customer-app .site-footer>div span{font-size:12px}
.customer-app .menu-card .menu-category{font-size:11px;letter-spacing:.9px}
.customer-app .menu-card .menu-card-title{font-size:20px;line-height:1.3}
.customer-app .menu-card .menu-card-title{display:-webkit-box;min-height:2.6em;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.customer-app .menu-card .menu-card-content p{height:auto;min-height:45px;font-size:14px;line-height:1.55}
.customer-app .menu-card .menu-card-content{display:flex;flex-direction:column}
.customer-app .menu-card .menu-card-content p{display:-webkit-box;min-height:4.65em;max-height:4.65em;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.customer-app .menu-card .menu-card-bottom{margin-top:auto;padding-top:14px}
.customer-app .menu-card:focus-within{border-color:#b6c7ab;box-shadow:0 0 0 3px #718b671c}
.customer-app .menu-card .menu-card-bottom strong{font-size:17px}
.customer-app .menu-card .menu-card-bottom button{font-size:13px}
.customer-app .menu-toolbar .category-tabs button{font-size:14px}
.customer-app .search-field input{font-size:14px}
.customer-app .hero-label{font-size:11px}
.customer-app .hero-copy p{font-size:16px;line-height:1.75}
.customer-app .hero-art{margin-inline:auto}
.customer-app .hero-note{font-size:12px}
.customer-app .hero-bottom{font-size:10px;letter-spacing:1px}
.customer-app .section-heading p{font-size:14px}
.customer-app .text-link{font-size:13px}
.customer-app .visit-banner p{font-size:14px;line-height:1.6}
.customer-app .light-button{font-size:13px}
.customer-app .breadcrumb{font-size:12px}
.customer-app .detail-description{font-size:16px;line-height:1.75}
.customer-app .detail-meta,.customer-app .back-link{font-size:13px}
.customer-app .cart-list-heading{font-size:14px}
.customer-app .cart-thumb{width:88px;height:auto;aspect-ratio:1;border-radius:10px}
.customer-app .cart-thumb img{object-fit:contain;padding:6px}
.customer-app .summary-card{border-radius:14px;box-shadow:0 14px 36px #283b2d0c}
.customer-app .cart-item-info p,.customer-app .quantity-stepper span,.customer-app .row-total{font-size:14px}
.customer-app .cart-item-info .remove-link,.customer-app .cart-list-heading button{font-size:12px}
.customer-app .summary-line{gap:12px;font-size:14px}
.customer-app .summary-card>p,.customer-app .fresh-note{font-size:12px;line-height:1.5}
.customer-app .section-intro{font-size:14px;line-height:1.6}
.customer-app .order-line{font-size:13px;line-height:1.5}
.customer-app .order-line span{min-width:0;overflow-wrap:anywhere}
.customer-app .back-to-cart{font-size:13px}
.customer-app .contact-info p,.customer-app .contact-info small{font-size:14px;line-height:1.65}
.customer-app .response-note strong{font-size:14px}
.customer-app .response-note small{font-size:13px}
.customer-app .contact-form .form-field label{font-size:14px}
.customer-app .contact-form .form-control{font-size:15px}
.customer-app .success-box,.customer-app .error-box{font-size:14px;line-height:1.55}
.customer-app .orders-heading .secondary-button{font-size:13px}
.customer-app .orders-heading{max-width:none}
.customer-app .order-card{border-radius:12px;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
.customer-app .order-card:hover{transform:translateY(-2px);border-color:#d6dfcf;box-shadow:0 10px 26px #283b2d10}
.customer-app .order-reference{font-size:11px}
.customer-app .order-card-top p{font-size:12px}
.customer-app .status-pill{font-size:11px}
.customer-app .order-dishes{font-size:13px}
.customer-app .order-note{font-size:12px}
@media(max-width:740px){.customer-app .main-nav a{font-size:12px}.customer-app .menu-card .menu-card-content p{min-height:0}.customer-app .detail-description{font-size:15px}.customer-app .hero-bottom{font-size:8px;letter-spacing:.7px}.customer-app .site-footer>div span{width:100%}}
@keyframes customer-rise-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes customer-art-in{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
.customer-app .hero-copy{animation:customer-rise-in .65s cubic-bezier(.2,.7,.2,1) both}
.customer-app .hero-art{animation:customer-art-in .8s .08s cubic-bezier(.2,.7,.2,1) both}
.customer-app .page-heading,.customer-app .section-heading{animation:customer-rise-in .5s cubic-bezier(.2,.7,.2,1) both}
.customer-app .menu-card{animation:customer-rise-in .48s cubic-bezier(.2,.7,.2,1) both}
.customer-app .menu-card:nth-child(4n+1){animation-delay:.03s}
.customer-app .menu-card:nth-child(4n+2){animation-delay:.08s}
.customer-app .menu-card:nth-child(4n+3){animation-delay:.13s}
.customer-app .menu-card:nth-child(4n){animation-delay:.18s}
.customer-app .order-card,.customer-app .contact-layout,.customer-app .cart-layout,.customer-app .checkout-layout{animation:customer-rise-in .48s cubic-bezier(.2,.7,.2,1) both}
.customer-app .dish-greens{animation:customer-dish-drift 8s ease-in-out infinite alternate}
@keyframes customer-dish-drift{from{transform:rotate(-18deg) translateY(0)}to{transform:rotate(-15deg) translateY(-3px)}}
@media(prefers-reduced-motion:reduce){.customer-app .hero-copy,.customer-app .hero-art,.customer-app .page-heading,.customer-app .section-heading,.customer-app .menu-card,.customer-app .order-card,.customer-app .contact-layout,.customer-app .cart-layout,.customer-app .checkout-layout,.customer-app .dish-greens{animation:none!important}}
</style>
