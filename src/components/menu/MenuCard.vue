<script setup>
import { RouterLink } from 'vue-router'
import { useCartStore } from '../../stores/cart'
const props = defineProps({ item: { type: Object, required: true }, featured: Boolean })
const cart = useCartStore()
function add() { cart.add(props.item) }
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
      <div class="menu-card-bottom"><strong>{{ money(item.price) }}</strong><button class="btn btn-sm btn-outline-success" type="button" :aria-label="`Add ${item.name} to cart`" @click="add">＋ <span>Add</span></button></div>
    </div>
  </article>
</template>

<style scoped>
.menu-card{overflow:hidden;border:1px solid #eeece4;border-radius:9px;background:#fffefa;transition:transform .2s,box-shadow .2s}.menu-card:hover{transform:translateY(-3px);box-shadow:0 12px 30px #30352112}.menu-card-image{height:205px;background:#e9eadd;display:grid;place-items:center;position:relative;overflow:hidden}.menu-card-image img{width:100%;height:100%;object-fit:cover;transition:transform .35s}.menu-card:hover img{transform:scale(1.04)}.food-placeholder{font-size:64px;color:#99a48a}.featured-pill{position:absolute;left:13px;top:13px;background:#fffefaeb;border-radius:3px;padding:7px 9px;color:#526947;font-size:8px;letter-spacing:1.1px;font-weight:700}.menu-card-content{padding:17px 18px 16px}.menu-category{display:block;color:#858d7a;font-size:8px;letter-spacing:1.2px;font-weight:700}.menu-card-title{display:block;margin:7px 0;color:#293c2e;text-decoration:none;font:600 20px 'Playfair Display',serif}.menu-card-content p{height:36px;margin:0;color:#85867e;font-size:11px;line-height:1.6;overflow:hidden}.menu-card-bottom{display:flex;justify-content:space-between;align-items:center;margin-top:15px}.menu-card-bottom strong{color:#364b36;font-size:15px}.menu-card-bottom button{border:1px solid #dbe1d5;background:#f3f5ef;border-radius:5px;padding:7px 10px;color:#46603f;font-size:14px;cursor:pointer}.menu-card-bottom button:hover{background:#e6eddf}.menu-card-bottom button span{font-size:10px;font-weight:700}
</style>
