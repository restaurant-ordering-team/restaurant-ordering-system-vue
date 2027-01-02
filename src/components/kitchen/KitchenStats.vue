<script setup>
import { ClipboardList, Clock3, CookingPot, CheckCircle2 } from 'lucide-vue-next'

const props = defineProps({
  counts: { type: Object, required: true },
})

const stats = [
  { title: 'Total orders', key: 'all', detail: 'Across all statuses', icon: ClipboardList, iconClass: 'bg-[#fff1e8] text-[#c2410c]' },
  { title: 'Pending', key: 'pending', detail: 'Waiting to start', icon: Clock3, iconClass: 'bg-amber-50 text-amber-700' },
  { title: 'Preparing', key: 'preparing', detail: 'Being worked on', icon: CookingPot, iconClass: 'bg-orange-50 text-orange-700' },
  { title: 'Ready', key: 'ready', detail: 'Ready to serve', icon: CheckCircle2, iconClass: 'bg-emerald-50 text-emerald-700' },
]
</script>

<template>
  <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Kitchen order summary">
    <article v-for="stat in stats" :key="stat.key" class="rounded-2xl border border-[#e8dfd6] bg-white p-4 shadow-[0_2px_12px_rgba(35,25,21,.05)] sm:p-5">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="mb-2 text-xs font-bold uppercase tracking-[.08em] text-[#8a7669]">{{ stat.title }}</p>
          <p class="mb-0 text-3xl font-bold tracking-tight tabular-nums text-[#231915]">{{ props.counts[stat.key] }}</p>
        </div>
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl" :class="stat.iconClass">
          <component :is="stat.icon" :size="19" />
        </span>
      </div>
      <p class="mb-0 mt-4 border-t border-[#f0eae5] pt-3 text-xs font-medium text-[#786a61]">{{ stat.detail }}</p>
    </article>
  </section>
</template>
