<script setup>
import { onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '../../stores/cart'
const props = defineProps({ item: { type: Object, required: true }, featured: Boolean })
const cart = useCartStore()
const added = ref(false)
let feedbackTimer
function add() {
  if (!cart.add(props.item)) return
  added.value = true
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => { added.value = false }, 1400)
}
onUnmounted(() => clearTimeout(feedbackTimer))
const unavailable = props.item.available === false || props.item.isAvailable === false
function money(value) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0)) }
const image = props.item.imageUrl || props.item.image || props.item.imagePath
</script>

<template>
  <article class="menu-card card h-100">
    <RouterLink :to="`/menu/${item.id ?? item._id}`" class="menu-card-image" :aria-label="`View ${item.name}`">
      <img v-if="image" :src="image" :alt="item.name" loading="lazy" />
      <span v-else class="food-placeholder" aria-hidden="true">✳</span>
      <span v-if="featured" class="featured-pill">HOUSE FAVORITE</span>
    </RouterLink>
    <div class="menu-card-content card-body">
      <span class="menu-category">{{ item.category?.name || item.categoryName || 'FROM OUR KITCHEN' }}</span>
      <RouterLink :to="`/menu/${item.id ?? item._id}`" class="menu-card-title">{{ item.name }}</RouterLink>
      <p>{{ item.description || 'Thoughtfully prepared with fresh, seasonal ingredients.' }}</p>
      <div class="menu-card-bottom"><strong>{{ money(item.price) }}</strong><button class="btn btn-sm btn-outline-success" type="button" :disabled="unavailable" :aria-label="unavailable ? `${item.name} is unavailable` : `Add ${item.name} to cart`" @click="add">{{ unavailable ? 'Unavailable' : added ? '✓ Added' : '＋ Add' }}</button></div>
    </div>
  </article>
</template>

<style scoped>
.menu-card{overflow:hidden;border:1px solid #e9e9df;border-radius:14px;background:#fffefa;transition:transform .2s,box-shadow .2s,border-color .2s}.menu-card:hover{transform:translateY(-4px);border-color:#d7dfcf;box-shadow:0 18px 32px #30352118}.menu-card-image{height:auto;aspect-ratio:1/1;background:linear-gradient(145deg,#f1f0e7,#e8ecdf);display:grid;place-items:center;position:relative;overflow:hidden}.menu-card-image img{width:100%;height:100%;padding:10px;object-fit:contain;transition:transform .35s}.menu-card:hover .menu-card-image img{transform:scale(1.025)}.food-placeholder{font-size:64px;color:#99a48a}.featured-pill{position:absolute;left:13px;top:13px;background:#fffefaed;border:1px solid #e5e7db;border-radius:99px;padding:7px 10px;color:#526947;font-size:8px;letter-spacing:1.1px;font-weight:700}.menu-card-content{padding:17px 16px 16px}.menu-category{display:block;color:#858d7a;font-size:9px;letter-spacing:1.1px;font-weight:700}.menu-card-title{display:block;margin:7px 0;color:#293c2e;text-decoration:none;font:600 18px/1.25 'Playfair Display',serif}.menu-card-content p{height:38px;margin:0;color:#77796f;font-size:12px;line-height:1.6;overflow:hidden}.menu-card-bottom{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #efefe8}.menu-card-bottom strong{color:#364b36;font-size:15px}.menu-card-bottom button{border:1px solid #d5dfcf;background:#f1f5ed;border-radius:7px;padding:7px 10px;color:#46603f;font-size:12px;font-weight:700;cursor:pointer}.menu-card-bottom button:hover{border-color:#b8c9ad;background:#e6eddf}.menu-card-bottom button:disabled{border-color:#ecece6;background:#f7f7f3;color:#8c8f84;cursor:not-allowed}
</style>
