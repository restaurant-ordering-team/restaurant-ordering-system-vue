<script setup>
import { computed } from "vue";
import { CakeSlice, Clock, Coffee, CupSoda, Flame, Pizza, Plus, Salad, Soup, Utensils } from "lucide-vue-next";

const props = defineProps({ product: { type: Object, required: true } });
defineEmits(["add"]);

const categoryIcon = computed(() => {
  const name = String(props.product.category || "").toLowerCase();
  if (name.includes("appet") || name.includes("start") || name.includes("salad")) return Salad;
  if (name.includes("soup") || name.includes("ramen") || name.includes("bowl")) return Soup;
  if (name.includes("drink") || name.includes("bever") || name.includes("juice") || name.includes("bar")) return CupSoda;
  if (name.includes("coffee") || name.includes("tea") || name.includes("cafe")) return Coffee;
  if (name.includes("dessert") || name.includes("sweet") || name.includes("cake") || name.includes("pastry")) return CakeSlice;
  if (name.includes("pizza") || name.includes("pasta") || name.includes("italian")) return Pizza;
  if (name.includes("grill") || name.includes("steak") || name.includes("main") || name.includes("entree") || name.includes("bbq")) return Flame;
  return Utensils;
});
</script>

<template>
  <article class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] transition-all duration-300 hover:-translate-y-1 hover:border-[#f0b78f] hover:shadow-xl hover:shadow-[#231915]/10">
    <div class="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#f7ede3] to-[#eedcc9]">
      <img v-if="product.image" :src="product.image" :alt="product.name" loading="lazy" class="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
      <div v-else class="flex h-full flex-col items-center justify-center gap-2 text-[#9a7e6e]"><div class="grid h-14 w-14 place-items-center rounded-2xl border border-[#e8ddd2] bg-white/75 shadow-sm"><component :is="categoryIcon" class="h-7 w-7 text-[#c2410c]" /></div><span class="text-[11px] font-semibold uppercase tracking-wide">{{ product.category }}</span></div>
      <span v-if="product.preparationTime" class="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#1f1612]/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur"><Clock class="h-3 w-3 text-[#d5e0cb]" />{{ product.preparationTime }}m</span>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <span class="text-[10px] font-bold uppercase tracking-[0.12em] text-[#81776d]">{{ product.category }}</span>
      <h2 class="mt-1.5 line-clamp-1 text-lg font-semibold leading-snug text-[#231915]">{{ product.name }}</h2>
      <p class="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#77766c] sm:text-[13px]">{{ product.description || 'Prepared fresh by our kitchen.' }}</p>
      <div class="mt-4 flex items-center justify-between gap-2 border-t border-[#e8ddd2] pt-3.5">
        <strong class="text-lg font-bold tabular-nums text-[#231915]">${{ Number(product.price).toFixed(2) }}</strong>
        <button type="button" @click="$emit('add', product)" :disabled="!product.available" class="inline-flex items-center gap-1.5 rounded-xl border border-[#f2c9ad] bg-[#fff1e7] px-3.5 py-2 text-xs font-semibold text-[#9a3412] transition hover:border-[#c2410c] hover:bg-[#c2410c] hover:text-white disabled:cursor-not-allowed disabled:border-[#e4e4dc] disabled:bg-[#f4f4ef] disabled:text-[#888b80]">
          <Plus v-if="product.available" class="h-3.5 w-3.5" />{{ product.available ? 'Add to order' : 'Unavailable' }}
        </button>
      </div>
    </div>
  </article>
</template>
