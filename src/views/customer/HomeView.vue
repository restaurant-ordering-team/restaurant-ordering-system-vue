<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import MenuCard from '../../components/menu/MenuCard.vue'
import { menuItems, menuLoading, menuError, loadMenu } from '../../stores/menu'

const featured = computed(() => menuItems.value.filter(item => item.available !== false && item.isAvailable !== false).slice(0, 4))
onMounted(loadMenu)
</script>

<template>
  <section class="hero">
    <div class="hero-inner container-xl row g-4 align-items-center">
      <div class="hero-copy col-12 col-lg-6"><span class="hero-label"><i></i> A LITTLE SOMETHING FRESH</span><h1>Gather around<br />something <em>good.</em></h1><p>Seasonal plates, familiar favorites, and a seat saved just for you.</p><RouterLink to="/menu" class="primary-button btn btn-success">Explore the menu <span>↗</span></RouterLink><div class="hero-note"><span>✳</span> Made fresh, every day</div></div>
      <div class="hero-art col-12 col-lg-6" role="img" aria-label="A freshly prepared seasonal dish"><div class="sun-shape"></div><div class="hero-dish"><div class="dish-greens"></div><div class="dish-tomato"></div><div class="dish-herbs">✳</div><div class="dish-ribbon"></div></div><span class="art-sparkle sparkle-a">✳</span><span class="art-sparkle sparkle-b">✳</span><span class="art-stamp">FRESH<br />FROM<br />OUR KITCHEN</span></div>
    </div>
    <div class="hero-bottom"><span>GOOD FOOD · GOOD COMPANY</span><span>SCROLL TO DISCOVER ↓</span></div>
  </section>
  <section class="featured-section container-xl">
    <div class="section-heading"><div><span class="eyebrow">A FEW THINGS WE LOVE</span><h2 class="section-title">Made for sharing.</h2><p>Meet a few favorites from our kitchen.</p></div><RouterLink to="/menu" class="text-link">See the full menu <span>→</span></RouterLink></div>
    <p v-if="menuError" class="error-box">{{ menuError }}</p>
    <div v-else-if="menuLoading && !menuItems.length" class="loading-state">Setting the table…</div>
    <div v-else-if="featured.length" class="featured-grid row row-cols-1 row-cols-md-2 row-cols-xl-4 g-4"><MenuCard v-for="(item,index) in featured" :key="item.id ?? item._id" :item="item" :featured="index === 0" class="col" /></div>
    <div v-else class="feature-empty"><span>✳</span><p>Our menu is getting ready. Come back soon or explore the full menu.</p><RouterLink to="/menu" class="secondary-button btn btn-outline-success">Browse menu</RouterLink></div>
  </section>
  <section class="visit-banner container-xl"><div><span class="eyebrow">GOOD THINGS ARE BETTER TOGETHER</span><h2>There’s a place<br />for you here.</h2><p>Find your next favorite, then let us take care of the rest.</p><RouterLink to="/menu" class="light-button btn btn-light">Find something delicious <span>→</span></RouterLink></div><div class="banner-mark" aria-hidden="true">✳</div><span class="banner-caption">GATHER · EAT WELL · BE WELL</span></section>
</template>

<style scoped>
.hero{min-height:520px;background:#edf0e7;position:relative;overflow:hidden}.hero-inner{max-width:1180px;min-height:488px;margin:auto;padding:56px 28px 40px;display:grid;grid-template-columns:1fr 1fr;align-items:center}.hero-copy{position:relative;z-index:1;padding:5px 0 12px 5%}.hero-label{display:flex;align-items:center;gap:9px;color:#79876f;font-size:9px;font-weight:700;letter-spacing:1.8px}.hero-label i{width:18px;height:2px;background:#8b9c7b}.hero-copy h1{margin:23px 0 15px;color:#293d2e;font:600 clamp(47px,6vw,70px)/1.05 'Playfair Display',serif;letter-spacing:-1.7px}.hero-copy h1 em{color:#a86143;font-weight:500}.hero-copy p{max-width:360px;margin:0 0 24px;color:#72776c;font-size:13px;line-height:1.8}.hero-note{margin-top:25px;color:#858b7c;font-size:10px;letter-spacing:.3px}.hero-note span{color:#b97954;margin-right:7px}.hero-art{width:min(100%,440px);aspect-ratio:1;justify-self:center;position:relative}.sun-shape{position:absolute;inset:6% 6% 4% 4%;border-radius:50%;background:#d9dfcd}.hero-dish{position:absolute;inset:15%;border-radius:50%;background:#f5f1e5;box-shadow:0 17px 30px #34402c27,inset 0 0 0 13px #e6e0d0,inset 0 0 0 16px #d2c8b4;overflow:hidden}.dish-greens{position:absolute;left:22%;top:25%;width:57%;height:54%;background:radial-gradient(ellipse at 30% 50%,#597650 0 15%,transparent 16%),radial-gradient(ellipse at 60% 32%,#728a61 0 18%,transparent 19%),radial-gradient(ellipse at 58% 65%,#3e6145 0 21%,transparent 22%),radial-gradient(ellipse at 35% 65%,#8b9b66 0 14%,transparent 15%);transform:rotate(-18deg)}.dish-tomato{position:absolute;left:42%;top:42%;width:18%;height:18%;border-radius:50%;background:#c5714f;box-shadow:24px 14px 0 -4px #d59665,-31px 28px 0 -8px #d19169}.dish-herbs{position:absolute;left:45%;top:31%;color:#c9a670;font-size:25px}.dish-ribbon{position:absolute;left:36%;top:57%;width:33%;height:5px;border-radius:50%;background:#d5b57d;transform:rotate(-33deg)}.art-sparkle{position:absolute;color:#b98a5a;font-size:23px}.sparkle-a{top:8%;right:7%}.sparkle-b{left:2%;bottom:24%;font-size:15px}.art-stamp{position:absolute;right:0;bottom:7%;width:80px;height:80px;border:1px solid #89977c;border-radius:50%;display:grid;place-content:center;text-align:center;color:#65765d;font-size:8px;line-height:1.6;letter-spacing:1px;transform:rotate(11deg)}.hero-bottom{max-width:1124px;margin:auto;padding:13px 28px;border-top:1px solid #dce1d4;display:flex;justify-content:space-between;color:#929687;font-size:8px;letter-spacing:1.4px}.featured-section{max-width:1180px;margin:auto;padding:68px 28px 76px}.section-heading{display:flex;align-items:end;justify-content:space-between;margin-bottom:25px}.section-title{font-size:37px;margin:8px 0}.section-heading p{margin:0;color:#8a8b82;font-size:12px}.text-link{margin-bottom:7px;color:#4c6545;text-decoration:none;font-weight:700;font-size:11px}.text-link span{margin-left:7px}.featured-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.feature-empty{text-align:center;padding:42px;border:1px dashed #d8ddcf;border-radius:8px;color:#7e8975}.feature-empty>span{font-size:28px;color:#9baa8b}.feature-empty p{font-size:13px}.visit-banner{max-width:1124px;margin:0 auto 10px;min-height:260px;padding:40px 58px;background:#344b38;border-radius:9px;color:#fffefa;position:relative;overflow:hidden}.visit-banner .eyebrow{color:#b5c0a9}.visit-banner h2{font:600 35px/1.12 'Playfair Display',serif;margin:12px 0}.visit-banner p{color:#c5cdbf;font-size:12px;margin:0 0 18px}.light-button{display:inline-flex;gap:12px;align-items:center;color:#334831;background:#f5f1e5;text-decoration:none;padding:12px 16px;border-radius:5px;font-size:10px;font-weight:700}.banner-mark{position:absolute;right:15%;top:50%;transform:translateY(-50%);font-size:210px;color:#ffffff0d}.banner-caption{position:absolute;right:30px;bottom:26px;color:#bbc6b5;font-size:8px;letter-spacing:1.5px}@media(max-width:740px){.hero-inner{padding:45px 22px 20px;grid-template-columns:1fr;min-height:0}.hero-copy{padding:0}.hero-copy h1{font-size:50px}.hero-art{width:min(88%,360px);margin:28px auto 6px}.hero-bottom{padding:12px 20px;font-size:7px}.featured-section{padding:47px 18px}.section-heading{align-items:start;gap:15px}.section-title{font-size:31px}.text-link{white-space:nowrap;margin-top:22px;font-size:10px}.featured-grid{grid-template-columns:1fr;gap:14px}.featured-grid :deep(.menu-card-image){height:225px}.visit-banner{margin:0 18px 10px;padding:31px 25px}.visit-banner h2{font-size:31px}.banner-mark{right:-6%;font-size:160px}.banner-caption{right:17px;bottom:13px;font-size:7px}}
</style>

<style scoped>
.featured-grid :deep(.menu-card-image) { height: auto; aspect-ratio: 1 / 1; }
</style>

<style scoped>
.hero-inner.row { display: flex; flex-wrap: wrap; }
.featured-grid.row { display: flex; flex-wrap: wrap; gap: 0; }
</style>

<style scoped>
.featured-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
@media (max-width: 1200px) { .featured-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 991px) { .featured-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 740px) { .featured-grid { grid-template-columns: 1fr; } }
</style>

<style scoped>
.hero .btn-success { --bs-btn-bg: #486442; --bs-btn-border-color: #486442; --bs-btn-hover-bg: #354e32; --bs-btn-hover-border-color: #354e32; }
@media (max-width: 991px) { .featured-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 991px) { .hero-inner { grid-template-columns: 1fr; }.hero-art { width: min(88%, 440px); margin-inline: auto; } }
@media (max-width: 740px) { .hero-art { width: min(88%, 360px); } }
.hero-inner.container-xl,.featured-section.container-xl,.visit-banner.container-xl{width:100%;max-width:none}
.hero-inner.container-xl,.featured-section.container-xl{padding-inline:clamp(20px,4vw,64px)}
.visit-banner.container-xl{margin-inline:0;border-radius:0;padding-inline:clamp(24px,6vw,96px)}
</style>
