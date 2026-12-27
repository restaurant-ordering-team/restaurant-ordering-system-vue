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
import { menuItemImage } from '../../utils/menuItemImage'

const cart = useCartStore()
const { items, count, subtotal } = cart
const { t, tr } = useI18n()
const money = (value) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0))
</script>

<template>
  <section class="mx-auto w-full max-w-6xl space-y-8 pb-8">
    <header class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div class="space-y-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
          <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
          {{ t('cart.eyebrow') }}
        </span>
        <h1 class="font-display text-4xl font-bold text-[#1f1612] sm:text-5xl">
          {{ t('cart.title') }}<span class="text-[#ea580c]">.</span>
        </h1>
        <p class="text-sm text-[#6b7266] sm:text-base">{{ t('cart.desc') }}</p>
      </div>
      <RouterLink
        to="/menu"
        class="inline-flex items-center gap-2 self-start rounded-xl border border-[#e8ddd2] bg-[#fffcfa] px-4 py-2.5 text-sm font-semibold !text-[#8a3d24] shadow-xs transition hover:border-[#fdba74] hover:bg-[#fff7f1] sm:self-auto"
      >
        <ArrowLeft class="h-4 w-4" />
        {{ tr('Keep browsing') }}
      </RouterLink>
    </header>

    <div
      v-if="!items.length"
      class="rounded-3xl border border-dashed border-[#fdba74] bg-[#fffcfa] px-6 py-16 text-center shadow-sm"
    >
      <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#fff3eb] text-[#c2410c]">
        <ShoppingBag class="h-7 w-7" />
      </div>
      <h2 class="font-display text-2xl font-bold text-[#231915] sm:text-3xl">{{ t('cart.emptyTitle') }}</h2>
      <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6f756a]">{{ t('cart.emptyDesc') }}</p>
      <RouterLink
        to="/menu"
        class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c2410c] px-6 py-3 text-sm font-semibold !text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#9a3412]"
      >
        <UtensilsCrossed class="h-4 w-4" />
        {{ t('home.exploreMenu') }}
        <ArrowRight class="h-4 w-4" />
      </RouterLink>
    </div>

    <div v-else class="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-9">
      <div class="space-y-4 lg:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eee5dc] bg-[#fffcfa] px-4 py-3.5 sm:px-5">
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#fff3eb] text-[#c2410c]">
              <ShoppingBag class="h-4.5 w-4.5" />
            </span>
            <div>
              <strong class="block text-sm font-bold text-[#231915]">
                {{ count }} {{ count === 1 ? t('cart.item') : t('cart.items') }}
              </strong>
              <span class="text-xs text-[#7b8375]">{{ tr('Ready when you are') }}</span>
            </div>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#9b533c] transition hover:bg-[#fff3eb] hover:text-[#783826]"
            @click="cart.clear()"
          >
            <Trash2 class="h-3.5 w-3.5" />
            {{ t('cart.clearCart') }}
          </button>
        </div>

        <article
          v-for="item in items"
          :key="item.id"
          class="group grid grid-cols-[76px_minmax(0,1fr)] gap-3.5 rounded-2xl border border-[#e8ddd2] bg-[#fffcfa] p-3.5 shadow-xs transition hover:border-[#fdba74] hover:shadow-md sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:p-4"
        >
          <RouterLink
            :to="`/menu/${item.id}`"
            class="row-span-2 grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-xl bg-[#f7ede3] text-[#c2410c] sm:row-span-1 sm:h-24 sm:w-24"
          >
            <img v-if="menuItemImage(item)" :src="menuItemImage(item)" :alt="item.name" class="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            <UtensilsCrossed v-else class="h-7 w-7" />
          </RouterLink>

          <div class="min-w-0 self-center">
            <RouterLink
              :to="`/menu/${item.id}`"
              class="block truncate font-display text-base font-semibold !text-[#231915] transition hover:!text-[#c2410c] sm:text-lg"
            >
              {{ tr(item.name) }}
            </RouterLink>
            <p v-if="item.description" class="mt-1 line-clamp-2 text-xs leading-relaxed text-[#7a8075]">
              {{ tr(item.description) }}
            </p>
            <p class="mt-1.5 text-xs text-[#767d70] tabular-nums">{{ money(item.price) }} {{ t('cart.each') }}</p>
          </div>

          <div class="col-span-2 flex items-center justify-between gap-3 border-t border-[#f0f0e8] pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center sm:gap-2 sm:border-0 sm:pt-0">
            <div class="inline-flex items-center rounded-xl border border-[#e3ddd4] bg-[#faf7f4] p-1">
              <button
                type="button"
                :aria-label="`${tr('Decrease')} ${tr(item.name)} quantity`"
                class="grid h-8 w-8 place-items-center rounded-lg text-[#9a3412] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                :disabled="item.quantity <= 1"
                @click="cart.setQuantity(item.id, item.quantity - 1)"
              >
                <Minus class="h-3.5 w-3.5" />
              </button>
              <span class="min-w-8 text-center text-xs font-bold text-[#231915] tabular-nums">{{ item.quantity }}</span>
              <button
                type="button"
                :aria-label="`${tr('Increase')} ${tr(item.name)} quantity`"
                class="grid h-8 w-8 place-items-center rounded-lg text-[#9a3412] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                :disabled="item.quantity >= 99"
                @click="cart.setQuantity(item.id, item.quantity + 1)"
              >
                <Plus class="h-3.5 w-3.5" />
              </button>
            </div>
            <div class="flex items-center gap-3">
              <strong class="min-w-[76px] text-right text-sm font-bold text-[#231915] tabular-nums sm:text-base">
                {{ money(item.price * item.quantity) }}
              </strong>
              <button
                type="button"
                :aria-label="`${tr('Remove')} ${tr(item.name)} ${tr('from cart')}`"
                class="grid h-8 w-8 place-items-center rounded-lg text-[#a36a57] transition hover:bg-[#fff0eb] hover:text-[#a2381e]"
                @click="cart.remove(item.id)"
              >
                <Trash2 class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </article>

        <RouterLink
          to="/menu"
          class="inline-flex items-center gap-2 px-1 pt-1 text-sm font-semibold !text-[#c2410c] transition hover:!text-[#231915]"
        >
          <ArrowLeft class="h-4 w-4" />
          {{ t('cart.addSomethingElse') }}
        </RouterLink>
      </div>

      <aside class="space-y-5 rounded-3xl border border-[#e8ddd2] bg-[#fffcfa] p-5 shadow-lg shadow-[#231915]/6 sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">{{ t('cart.summaryEyebrow') }}</span>
          <h2 class="mt-1 font-display text-2xl font-bold text-[#231915]">{{ t('cart.summaryTitle') }}</h2>
        </div>

        <div class="space-y-3 border-y border-[#eee5dc] py-4 text-sm">
          <div class="flex items-center justify-between text-[#6b7266]">
            <span>{{ tr('Food subtotal') }}</span>
            <b class="font-semibold text-[#231915] tabular-nums">{{ money(subtotal) }}</b>
          </div>
          <div class="flex items-start justify-between gap-3 text-[#6b7266]">
            <span>{{ tr('Tax and service') }}</span>
            <span class="max-w-32 text-right text-xs leading-relaxed text-[#8a796d]">{{ t('cart.atTable') }}</span>
          </div>
        </div>

        <div class="flex items-end justify-between gap-4">
          <div>
            <span class="block text-sm font-bold text-[#231915]">{{ t('cart.total') }}</span>
            <span class="mt-1 block text-[11px] text-[#7c8376]">{{ tr('Before tax and service') }}</span>
          </div>
          <strong class="text-2xl font-bold text-[#c2410c] tabular-nums">{{ money(subtotal) }}</strong>
        </div>

        <RouterLink
          to="/checkout"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-5 py-3.5 text-sm font-semibold !text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#9a3412]"
        >
          <span>{{ t('cart.checkoutBtn') }}</span>
          <ArrowRight class="h-4 w-4" />
        </RouterLink>

        <div class="flex items-start gap-2.5 rounded-xl bg-[#f6f7f2] p-3.5 text-xs leading-relaxed text-[#70776b]">
          <ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-[#66834b]" />
          <span>{{ tr('You can confirm the final bill with your server before paying.') }}</span>
        </div>
      </aside>
    </div>
  </section>
</template>
