<script setup>
import { RouterLink } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-vue-next'
import { useCartStore } from '../../stores/cart'
import { useI18n } from '../../stores/i18n'

const cart = useCartStore()
const { t, tr } = useI18n()
const money = (value) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))
</script>

<template>
  <section class="w-full space-y-8">
    <div class="space-y-2">
      <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
        <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
        {{ t('cart.eyebrow') }}
      </span>
      <h1 class="font-display text-4xl sm:text-5xl font-bold text-[#1f1612]">
        {{ t('cart.title') }}<span class="text-[#ea580c]">.</span>
      </h1>
      <p class="text-sm sm:text-base text-[#6b7266]">
        {{ t('cart.desc') }}
      </p>
    </div>

    <div
      v-if="!cart.items.length"
      class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-16 text-center"
    >
      <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]">
        <ShoppingBag class="h-7 w-7" />
      </div>
      <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#231915]">
        {{ t('cart.emptyTitle') }}
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-[#6f756a]">
        {{ t('cart.emptyDesc') }}
      </p>
      <RouterLink
        to="/menu"
        class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c2410c] px-6 py-3 text-sm font-semibold !text-white shadow-sm transition-all hover:bg-[#9a3412] hover:-translate-y-0.5"
      >
        <UtensilsCrossed class="h-4 w-4" />
        {{ t('home.exploreMenu') }}
        <ArrowRight class="h-4 w-4" />
      </RouterLink>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div class="lg:col-span-8 space-y-4">
        <div class="flex items-center justify-between border-b border-[#e2e5db] pb-3 text-xs font-semibold text-[#6b7266]">
          <span>{{ cart.count }} {{ cart.count === 1 ? t('cart.item') : t('cart.items') }} {{ t('cart.inCart') }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 text-[#9a4d37] transition-colors hover:text-[#783826] cursor-pointer"
            @click="cart.clear()"
          >
            <Trash2 class="h-3.5 w-3.5" />
            {{ t('cart.clearCart') }}
          </button>
        </div>

        <article
          v-for="item in cart.items"
          :key="item.id"
          class="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-4 shadow-xs transition-all hover:border-[#fdba74]"
        >
          <RouterLink
            :to="`/menu/${item.id}`"
            class="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f7ede3] text-[#c2410c]"
          >
            <img v-if="item.image" :src="item.image" :alt="item.name" class="h-full w-full object-cover" />
            <UtensilsCrossed v-else class="h-7 w-7" />
          </RouterLink>

          <div class="min-w-0 flex-1 space-y-1">
            <RouterLink
              :to="`/menu/${item.id}`"
              class="font-display block text-lg font-semibold !text-[#231915] transition-colors hover:!text-[#c2410c] truncate"
            >
              {{ tr(item.name) }}
            </RouterLink>
            <p class="text-xs text-[#767d70] tabular-nums">{{ money(item.price) }} {{ t('cart.each') }}</p>
            <button
              type="button"
              class="inline-flex items-center gap-1 pt-1 text-xs font-medium text-[#9b533c] transition-colors hover:underline cursor-pointer"
              @click="cart.remove(item.id)"
            >
              <Trash2 class="h-3 w-3" />
              {{ t('cart.remove') }}
            </button>
          </div>

          <div class="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#f0f0e8]">
            <div class="inline-flex items-center rounded-xl border border-[#dce2d5] bg-[#faf7f4] p-1">
              <button
                type="button"
                class="grid h-8 w-8 place-items-center rounded-lg text-[#c2410c] transition-colors hover:bg-[#e5ecdf] disabled:opacity-35 cursor-pointer"
                :disabled="item.quantity <= 1"
                @click="cart.setQuantity(item.id, item.quantity - 1)"
              >
                <Minus class="h-3.5 w-3.5" />
              </button>
              <span class="min-w-[28px] text-center text-xs font-bold text-[#231915] tabular-nums">
                {{ item.quantity }}
              </span>
              <button
                type="button"
                class="grid h-8 w-8 place-items-center rounded-lg text-[#c2410c] transition-colors hover:bg-[#e5ecdf] disabled:opacity-35 cursor-pointer"
                :disabled="item.quantity >= 99"
                @click="cart.setQuantity(item.id, item.quantity + 1)"
              >
                <Plus class="h-3.5 w-3.5" />
              </button>
            </div>

            <strong class="min-w-[76px] text-right text-base font-bold text-[#231915] tabular-nums">
              {{ money(item.price * item.quantity) }}
            </strong>
          </div>
        </article>

        <RouterLink
          to="/menu"
          class="inline-flex items-center gap-2 pt-2 text-xs font-semibold !text-[#c2410c] hover:!text-[#231915]"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          {{ t('cart.addSomethingElse') }}
        </RouterLink>
      </div>

      <aside class="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl border border-[#e8ddd2] bg-[#fffcfa] p-6 sm:p-7 shadow-lg shadow-[#231915]/6 space-y-5">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
            {{ t('cart.summaryEyebrow') }}
          </span>
          <h2 class="font-display mt-1 text-2xl font-bold text-[#231915]">
            {{ t('cart.summaryTitle') }}
          </h2>
        </div>

        <div class="space-y-3 text-sm">
          <div class="flex items-center justify-between text-[#6b7266]">
            <span>{{ t('cart.subtotal') }} ({{ cart.count }} {{ cart.count === 1 ? t('cart.item') : t('cart.items') }})</span>
            <b class="font-semibold text-[#231915] tabular-nums">{{ money(cart.subtotal) }}</b>
          </div>
          <div class="flex items-center justify-between text-[#6b7266]">
            <span>{{ t('cart.service') }}</span>
            <span class="font-medium text-[#c2410c]">{{ t('cart.atTable') }}</span>
          </div>
        </div>

        <div class="h-px w-full bg-[#e8eae2]" />

        <div class="flex items-center justify-between">
          <span class="text-sm font-bold text-[#231915]">{{ t('cart.total') }}</span>
          <strong class="text-2xl font-bold text-[#c2410c] tabular-nums">{{ money(cart.subtotal) }}</strong>
        </div>

        <RouterLink
          to="/checkout"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-5 py-3.5 text-sm font-semibold !text-white shadow-sm transition-all hover:bg-[#9a3412] hover:-translate-y-0.5"
        >
          <span>{{ t('cart.checkoutBtn') }}</span>
          <ArrowRight class="h-4 w-4" />
        </RouterLink>

        <div class="flex items-center justify-center gap-2 text-xs text-[#7c8376]">
          <ShieldCheck class="h-4 w-4 text-[#c2410c]" />
          <span>{{ t('cart.taxNote') }}</span>
        </div>
      </aside>
    </div>
  </section>
</template>
