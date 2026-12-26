<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  CakeSlice,
  Check,
  Clock,
  Coffee,
  CupSoda,
  Flame,
  Pizza,
  Plus,
  Salad,
  Soup,
  Sparkles,
  Utensils,
} from 'lucide-vue-next'
import { useCartStore } from '../../stores/cart'
import { useI18n } from '../../stores/i18n'
import { menuItemImage } from '../../utils/menuItemImage'

const props = defineProps({
  item: { type: Object, required: true },
  featured: Boolean,
})

const cart = useCartStore()
const { t, tr } = useI18n()
const added = ref(false)
let feedbackTimer

const itemId = computed(() => props.item?.id ?? props.item?._id)
const unavailable = computed(() => props.item?.available === false || props.item?.isAvailable === false)
const image = computed(() => menuItemImage(props.item))
const categoryLabel = computed(() => props.item?.category?.name || props.item?.categoryName || t('detail.kitchenSpecial'))

const categoryIcon = computed(() => {
  const n = String(categoryLabel.value || '').toLowerCase()
  if (n.includes('appet') || n.includes('start') || n.includes('salad')) return Salad
  if (n.includes('soup') || n.includes('ramen') || n.includes('bowl')) return Soup
  if (n.includes('drink') || n.includes('bever') || n.includes('juice') || n.includes('bar')) return CupSoda
  if (n.includes('coffee') || n.includes('tea') || n.includes('cafe')) return Coffee
  if (n.includes('dessert') || n.includes('sweet') || n.includes('cake') || n.includes('pastry')) return CakeSlice
  if (n.includes('pizza') || n.includes('pasta') || n.includes('italian')) return Pizza
  if (n.includes('grill') || n.includes('steak') || n.includes('main') || n.includes('entree') || n.includes('bbq')) return Flame
  return Utensils
})

function money(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))
}

function add() {
  if (unavailable.value || !cart.add(props.item)) return
  added.value = true
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => {
    added.value = false
  }, 1500)
}

onUnmounted(() => clearTimeout(feedbackTimer))
</script>

<template>
  <article
    class="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface transition-all duration-300 hover:-translate-y-1 hover:border-brand-highlight hover:shadow-xl hover:shadow-brand-ink/10"
  >
    <RouterLink
      :to="`/menu/${itemId}`"
      class="relative block aspect-4/3 overflow-hidden bg-gradient-to-br from-[#f7ede3] to-[#eedcc9]"
      :aria-label="item.name"
    >
      <img
        v-if="image"
        :src="image"
        :alt="item.name"
        loading="lazy"
        class="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-2 text-[#9a7e6e]"
      >
        <div class="grid h-14 w-14 place-items-center rounded-2xl border border-brand-border bg-white/75 shadow-xs">
          <component :is="categoryIcon" class="h-7 w-7 text-brand-accent" />
        </div>
        <span class="text-[11px] font-semibold uppercase tracking-wide text-[#8a7265]">
          {{ tr(categoryLabel) }}
        </span>
      </div>

      <span
        v-if="featured"
        class="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-[#e2e5da] bg-[#fffcfa]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9a3412] shadow-xs backdrop-blur-xs"
      >
        <Sparkles class="h-3 w-3 text-[#ea580c]" />
        {{ t('home.popular') }}
      </span>

      <span
        v-if="unavailable"
        class="absolute top-3 right-3 rounded-full bg-[#3f2c26]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs"
      >
        {{ t('home.soldOut') }}
      </span>
      <span
        v-else-if="item.preparationTime || item.prepTime"
        class="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#1f1612]/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs"
      >
        <Clock class="h-3 w-3 text-[#d5e0cb]" />
        {{ item.preparationTime || item.prepTime }}m
      </span>
    </RouterLink>

    <div class="flex flex-1 flex-col p-5">
      <span class="text-[10px] font-bold uppercase tracking-[0.12em] text-brand-muted">
        {{ tr(categoryLabel) }}
      </span>

      <RouterLink
        :to="`/menu/${itemId}`"
        class="font-display mt-1.5 line-clamp-1 text-lg font-semibold leading-snug !text-brand-ink transition-colors group-hover:!text-brand-accent"
      >
        {{ tr(item.name) }}
      </RouterLink>

      <p class="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-brand-muted sm:text-[13px]">
        {{ item.description ? tr(item.description) : t('home.defaultDishDesc') }}
      </p>

      <div class="mt-4 flex items-center justify-between gap-2 border-t border-brand-border pt-3.5">
        <strong class="text-lg font-bold text-brand-ink tabular-nums">
          {{ money(item.price) }}
        </strong>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-55"
          :class="
            unavailable
              ? 'border border-[#e4e4dc] bg-[#f4f4ef] text-[#888b80]'
              : added
                ? 'border border-[#c2410c] bg-[#c2410c] text-white'
                : 'border border-brand-highlight bg-brand-accent-soft text-brand-accent-hover hover:border-brand-accent hover:bg-brand-accent hover:text-white'
          "
          :disabled="unavailable"
          :aria-label="unavailable ? `${item.name} ${t('home.unavailable')}` : `${t('home.add')} ${item.name}`"
          @click="add"
        >
          <Check v-if="added" class="h-3.5 w-3.5" />
          <Plus v-else-if="!unavailable" class="h-3.5 w-3.5" />
          <span>{{ unavailable ? t('home.unavailable') : added ? t('home.added') : t('home.add') }}</span>
        </button>
      </div>
    </div>
  </article>
</template>
