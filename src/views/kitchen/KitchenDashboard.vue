<script setup>
import { computed, inject } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, CookingPot, Flame } from 'lucide-vue-next'
import KitchenStats from '../../components/kitchen/KitchenStats.vue'

const counts = inject('kitchenCounts')
const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

const statusRows = computed(() => [
  { label: 'Pending', value: counts.value.pending, icon: Clock3, tone: 'amber', bar: 'bg-amber-500' },
  { label: 'Preparing', value: counts.value.preparing, icon: CookingPot, tone: 'orange', bar: 'bg-[#c2410c]' },
  { label: 'Ready to serve', value: counts.value.ready, icon: CheckCircle2, tone: 'green', bar: 'bg-emerald-500' },
].map((row) => ({ ...row, percent: counts.value.all ? Math.round((row.value / counts.value.all) * 100) : 0 })))
</script>

<template>
  <div class="kitchen-dashboard grid gap-7">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.13em] text-[#8a7669]">
          <span class="h-2 w-2 rounded-full bg-emerald-500" /> Kitchen overview
        </p>
        <h1 class="m-0 text-3xl font-bold tracking-tight text-[#231915] sm:text-[34px]">Dashboard</h1>
        <p class="mb-0 mt-2 text-sm text-[#786a61]">A live view of today’s kitchen workload.</p>
      </div>
      <div class="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e8dfd6] bg-white px-3.5 py-2.5 text-sm font-medium text-[#5a483d] shadow-sm">
        <CalendarDays :size="16" class="text-[#c2410c]" /> {{ today }}
      </div>
    </header>

    <KitchenStats :counts="counts" />

    <section class="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
      <article class="rounded-2xl border border-[#e8dfd6] bg-white p-5 shadow-[0_2px_12px_rgba(35,25,21,.05)] sm:p-6">
        <header class="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 class="m-0 text-lg font-bold text-[#231915]">Order status</h2>
            <p class="mb-0 mt-1 text-sm text-[#786a61]">Where each kitchen ticket is right now.</p>
          </div>
          <span class="rounded-full bg-[#fff1e8] px-3 py-1 text-xs font-bold text-[#9a3412]">{{ counts.all }} total</span>
        </header>

        <div class="grid gap-5">
          <div v-for="row in statusRows" :key="row.label" class="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5">
            <span
              class="row-icon grid h-10 w-10 place-items-center rounded-xl"
              :class="{
                'bg-amber-50 text-amber-700': row.tone === 'amber',
                'bg-[#fff1e8] text-[#c2410c]': row.tone === 'orange',
                'bg-emerald-50 text-emerald-700': row.tone === 'green',
              }"
            ><component :is="row.icon" :size="18" /></span>
            <span class="min-w-0">
              <span class="block text-sm font-semibold text-[#3d3029]">{{ row.label }}</span>
              <span class="mt-1 block h-2 overflow-hidden rounded-full bg-[#f1ede9]">
                <span class="block h-full rounded-full transition-[width] duration-500" :class="row.bar" :style="{ width: `${row.percent}%` }" />
              </span>
            </span>
            <span class="text-lg font-bold tabular-nums text-[#231915]">{{ row.value }}</span>
          </div>
        </div>
      </article>

      <article class="flex flex-col overflow-hidden rounded-2xl bg-[#9a3412] text-white shadow-[0_10px_28px_rgba(154,52,18,.18)]">
        <div class="flex flex-1 flex-col p-5 sm:p-6">
          <span class="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-white/15"><Flame :size="21" /></span>
          <p class="mb-1 text-sm font-semibold text-white/75">Kitchen workload</p>
          <p class="mb-0 text-5xl font-bold tracking-tight tabular-nums">{{ counts.pending + counts.preparing }}</p>
          <p class="mb-0 mt-2 text-sm text-white/75">orders need attention</p>
          <div class="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
            <div><span class="block text-xs text-white/65">Pending</span><b class="mt-1 block text-lg">{{ counts.pending }}</b></div>
            <div><span class="block text-xs text-white/65">Preparing</span><b class="mt-1 block text-lg">{{ counts.preparing }}</b></div>
          </div>
          <RouterLink to="/kitchen/pending" class="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#9a3412] transition hover:bg-[#fff1e8]">
            Review pending orders <ArrowRight :size="16" />
          </RouterLink>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.kitchen-dashboard { padding-bottom: .5rem; }
</style>
