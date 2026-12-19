<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { menuItemApi } from '../../api/menuItemApi'
import { menuItems } from '../../stores/menu'
import { useCartStore } from '../../stores/cart'

const route = useRoute()
const cart = useCartStore()
const item = ref(null)
const loading = ref(true)
const error = ref('')
const quantity = ref(1)
const price = computed(() => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(item.value?.price || 0)))
const image = computed(() => item.value?.imageUrl || item.value?.image || item.value?.imagePath)
onMounted(async () => {
  item.value = menuItems.value.find(row => String(row.id ?? row._id) === String(route.params.id)) || null
  try { const { data } = await menuItemApi.getById(route.params.id); item.value = data?.data || data }
  catch (e) { if (!item.value) error.value = e.response?.data?.message || 'We couldn’t find this dish.' }
  finally { loading.value = false }
})
</script>

<template>
  <div class="breadcrumb"><RouterLink to="/">Home</RouterLink><span>/</span><RouterLink to="/menu">Our menu</RouterLink><span>/</span><span>{{ item?.name || 'Dish' }}</span></div>
  <div v-if="loading" class="loading-state">Bringing this dish to your table…</div>
  <div v-else-if="error" class="detail-error"><p class="error-box">{{ error }}</p><RouterLink to="/menu" class="secondary-button btn btn-outline-success">Back to menu</RouterLink></div>
  <section v-else-if="item" class="detail-layout">
    <div class="detail-photo"><img v-if="image" :src="image" :alt="item.name" /><span v-else>✳</span></div>
    <div class="detail-copy"><span class="eyebrow">{{ item.category?.name || item.categoryName || 'FROM OUR KITCHEN' }}</span><h1>{{ item.name }}</h1><div class="detail-price">{{ price }}</div><p class="detail-description">{{ item.description || 'Prepared fresh with ingredients selected by our kitchen.' }}</p><div class="detail-rule"></div><div class="detail-meta"><span><i>✳</i> Prepared fresh to order</span><span v-if="item.preparationTime">Ready in about {{ item.preparationTime }} min</span></div><div class="detail-actions"><div class="quantity-control"><button aria-label="Decrease quantity" @click="quantity = Math.max(1, quantity - 1)">−</button><span>{{ quantity }}</span><button aria-label="Increase quantity" @click="quantity++">＋</button></div><button class="primary-button btn btn-success add-detail" @click="cart.add(item, quantity)">Add to cart <span>·</span> {{ new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(item.price || 0) * quantity) }}</button></div><RouterLink to="/menu" class="back-link">← Back to the menu</RouterLink></div>
  </section>
</template>

<style scoped>
.breadcrumb{display:flex;align-items:center;gap:10px;margin:0 0 30px;color:#9a9b91;font-size:10px}.breadcrumb a{color:#61765a;text-decoration:none}.detail-layout{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(35px,7vw,95px);align-items:center}.detail-photo{height:480px;border-radius:8px;background:#e7eadf;display:grid;place-items:center;overflow:hidden;color:#9aa68c;font-size:90px}.detail-photo img{width:100%;height:100%;object-fit:cover}.detail-copy{padding:18px 0}.detail-copy h1{margin:13px 0 12px;color:#293d2e;font:600 clamp(36px,4vw,51px)/1.1 'Playfair Display',serif}.detail-price{color:#536c49;font-size:20px;font-weight:700}.detail-description{max-width:460px;margin:20px 0;color:#77796f;font-size:13px;line-height:1.9}.detail-rule{height:1px;background:#e8e8df;margin:26px 0}.detail-meta{display:grid;gap:10px;color:#85877d;font-size:11px}.detail-meta i{font-style:normal;color:#829272;margin-right:8px}.detail-actions{display:flex;gap:12px;margin-top:28px}.quantity-control{display:flex;align-items:center;border:1px solid #dfe2d9;border-radius:5px;background:#fffefa}.quantity-control button{width:38px;height:44px;border:0;background:transparent;color:#536649;cursor:pointer}.quantity-control span{min-width:20px;text-align:center;font-size:12px;font-weight:600}.add-detail{flex:1}.back-link{display:inline-block;margin-top:24px;color:#687b60;text-decoration:none;font-size:11px}.detail-error{max-width:600px;margin:auto}.detail-error .secondary-button{margin-top:15px}@media(max-width:740px){.detail-layout{grid-template-columns:1fr;gap:25px}.detail-photo{height:310px}.detail-copy{padding:0}.detail-copy h1{font-size:39px}.detail-actions{align-items:stretch}.quantity-control button{width:34px}.add-detail{padding:0 12px;font-size:11px}}
</style>
