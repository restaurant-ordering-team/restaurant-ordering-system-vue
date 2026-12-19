<script setup>
import { computed, onMounted, ref } from 'vue'
import MenuCard from '../../components/menu/MenuCard.vue'
import { menuItems, categories, menuLoading, menuError, loadMenu } from '../../stores/menu'

const selected = ref('All')
const search = ref('')
const categoryName = category => typeof category === 'string' ? category : category?.name || ''
const visibleItems = computed(() => menuItems.value.filter(item => {
  const category = categoryName(item.category || item.categoryName)
  const matchesCategory = selected.value === 'All' || category === selected.value
  const query = search.value.trim().toLowerCase()
  const matchesSearch = !query || `${item.name} ${item.description || ''} ${category}`.toLowerCase().includes(query)
  return matchesCategory && matchesSearch && item.available !== false && item.isAvailable !== false
}))
onMounted(loadMenu)
</script>

<template>
  <div class="page-heading menu-heading"><span class="eyebrow">STRAIGHT FROM OUR KITCHEN</span><h1>Our menu<span>.</span></h1><p>Seasonal ingredients, thoughtful cooking, and a little something for everyone.</p></div>
  <section class="menu-toolbar" aria-label="Filter menu">
    <div class="category-tabs"><button v-for="name in ['All', ...categories.map(categoryName)]" :key="name" class="btn btn-sm" type="button" :class="{ selected: selected === name }" @click="selected = name">{{ name }}</button></div>
    <label class="search-field"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4.4 4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><input class="form-control" v-model="search" type="search" placeholder="Find a favorite…" aria-label="Search menu" /></label>
  </section>
  <p v-if="menuError" class="error-box">{{ menuError }} <button class="retry-link" @click="loadMenu">Try again</button></p>
  <div v-else-if="menuLoading && !menuItems.length" class="loading-state">Bringing the menu to your table…</div>
  <div v-else-if="visibleItems.length" class="menu-grid row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-4"><MenuCard v-for="item in visibleItems" :key="item.id ?? item._id" :item="item" class="col" /></div>
  <div v-else class="empty-state"><div class="empty-icon">⌕</div><h2>{{ search ? 'Nothing on the menu by that name.' : 'We’re preparing something delicious.' }}</h2><p>{{ search ? 'Try another dish or clear your search.' : 'Check back soon for our seasonal menu.' }}</p><button v-if="search || selected !== 'All'" class="secondary-button btn btn-outline-success" @click="search = ''; selected = 'All'">Clear filters</button></div>
</template>

<style scoped>
.menu-heading{margin-bottom:32px}.menu-heading h1{font-size:48px}.menu-heading h1 span{color:#bd7854}.menu-toolbar{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:25px;padding-bottom:17px;border-bottom:1px solid #e9e8e0}.category-tabs{display:flex;gap:6px;overflow-x:auto}.category-tabs button{white-space:nowrap;border:0;border-radius:4px;background:transparent;padding:9px 13px;color:#77796f;font-size:11px;font-weight:600;cursor:pointer}.category-tabs button:hover{background:#f0f2eb}.category-tabs button.selected{color:#fff;background:#506847}.search-field{height:38px;width:225px;flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:0 11px;border:1px solid #e1e1d9;border-radius:5px;background:#fffefa}.search-field svg{width:16px;height:16px;color:#92948b}.search-field input{min-width:0;width:100%;border:0;outline:0;background:transparent;font-size:11px}.menu-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:19px}.retry-link{border:0;background:none;color:#476641;text-decoration:underline;cursor:pointer}@media(max-width:740px){.menu-heading h1{font-size:39px}.menu-toolbar{align-items:stretch;flex-direction:column}.category-tabs{order:2}.search-field{width:100%;height:42px}.menu-grid{grid-template-columns:1fr;gap:14px}.menu-grid :deep(.menu-card-image){height:225px}}
</style>

<style scoped>
.menu-grid :deep(.menu-card-image) { height: auto; aspect-ratio: 1 / 1; }
</style>

<style scoped>
.menu-grid.row { display: flex; flex-wrap: wrap; gap: 0; }
</style>

<style scoped>
.menu-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
@media (max-width: 1200px) { .menu-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 1000px) { .menu-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 740px) { .menu-grid { grid-template-columns: 1fr; } }
</style>

<style scoped>
.category-tabs .btn { border-radius: 4px; }
.search-field .form-control { min-width: 0; width: 100%; padding: 0; border: 0; background: transparent; box-shadow: none; }
@media (min-width: 741px) and (max-width: 1000px) { .menu-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
