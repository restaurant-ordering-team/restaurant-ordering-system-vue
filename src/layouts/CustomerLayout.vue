<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  ArrowRight,
  ChefHat,
  Home,
  LogIn,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-vue-next'
import LanguageSwitcher from '../components/common/LanguageSwitcher.vue'
import { useCartStore } from '../stores/cart'
import { useI18n } from '../stores/i18n'

const route = useRoute()
const cart = useCartStore()
const { t, tr } = useI18n()
const currentYear = new Date().getFullYear()
const mobileMenuOpen = ref(false)
const isFullBleedPage = computed(() => route.name === 'home')

const navLinks = computed(() => [
  { to: '/', label: t('nav.home'), icon: Home, match: (name) => name === 'home' },
  {
    to: '/menu',
    label: t('nav.menu'),
    icon: UtensilsCrossed,
    match: (name) => ['menu', 'menu-detail'].includes(name),
  },
  { to: '/orders', label: t('nav.orders'), icon: ReceiptText, match: (name) => name === 'orders' },
  { to: '/contact', label: t('nav.contact'), icon: MessageSquare, match: (name) => name === 'contact' },
])

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false
  }
)
</script>

<template>
  <div translate="no" class="notranslate customer-app min-h-screen overflow-x-clip flex flex-col bg-[#faf8f5] text-[#231915]">
    <!-- ==================== HEADER ==================== -->
    <header
      class="sticky top-0 z-50 border-b border-[#e8dfd6] bg-[#fffcfa]/95 backdrop-blur-md shadow-[0_4px_20px_rgba(35,25,21,0.06)]"
    >
      <div class="mx-auto flex h-[68px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-8 lg:px-12">
        <!-- Brand -->
        <RouterLink
          to="/"
          class="group flex items-center gap-2 sm:gap-3 shrink-0 !text-[#1f1612]"
          aria-label="Grand Central Bistro home"
          @click="scrollToTop"
        >
          <span
            class="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl border border-[#ea580c]/30 bg-[#c2410c] text-white shadow-sm shadow-[#c2410c]/20 transition-all duration-200 group-hover:-rotate-6 group-hover:bg-[#9a3412]"
          >
            <UtensilsCrossed class="h-5 w-5" />
          </span>
          <div class="flex flex-col">
            <span class="font-display text-[15px] sm:text-[19px] font-bold leading-none tracking-[-0.025em] text-[#1f1612]">
              Grand Central Bistro
            </span>
            <span class="hidden sm:block mt-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8a7669]">
              {{ t('brand.tagline') }}
            </span>
          </div>
        </RouterLink>

        <!-- Desktop Navigation -->
        <nav class="hidden lg:flex items-center gap-1 rounded-full border border-[#e6ddd4] bg-[#f5efe8]/90 p-1.5 shadow-[inset_0_1px_2px_rgba(35,25,21,0.04)]" aria-label="Main navigation">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200"
            :class="
              link.match(route.name)
                ? 'bg-[#c2410c] !text-white shadow-sm shadow-[#c2410c]/25'
                : '!text-[#5a483d] hover:bg-[#ebe1d6] hover:!text-[#1f1612]'
            "
            @click="scrollToTop"
          >
            <component :is="link.icon" class="h-3.5 w-3.5 shrink-0" />
            <span>{{ link.label }}</span>
          </RouterLink>
        </nav>

        <!-- Actions -->
        <div class="flex items-center gap-2 sm:gap-2.5">
          <!-- Language Switcher (USA / Cambodia Flag) -->
          <div class="hidden sm:block">
            <LanguageSwitcher />
          </div>

          <RouterLink
            to="/cart"
            class="relative inline-flex items-center gap-2 rounded-xl border border-[#e2d7cc] bg-[#fffcfa] px-3 sm:px-3.5 py-2 text-[13px] font-semibold !text-[#231915] shadow-xs transition-all duration-200 hover:border-[#c2410c]/40 hover:bg-[#fff5ee]"
            :aria-label="t('nav.cart')"
          >
            <ShoppingBag class="h-4 w-4 text-[#c2410c]" />
            <span class="hidden sm:inline">{{ t('nav.cart') }}</span>
            <span
              class="grid min-w-[20px] h-5 place-items-center rounded-full px-1.5 text-[11px] font-bold tabular-nums transition-colors"
              :class="cart.count > 0 ? 'bg-[#c2410c] text-white' : 'bg-[#ffedd5] text-[#9a3412]'"
            >
              {{ cart.count }}
            </span>
          </RouterLink>

          <RouterLink
            to="/login"
            class="hidden sm:inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#23140e] px-3.5 py-2 text-[12px] font-semibold !text-white transition-all duration-200 hover:bg-[#c2410c] hover:-translate-y-0.5 shadow-sm"
          >
            <LogIn class="h-3.5 w-3.5 shrink-0" />
            <span>{{ tr('Staff sign in') }}</span>
          </RouterLink>

          <!-- Mobile menu toggle -->
          <button
            type="button"
            class="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#e2d7cc] bg-[#fffcfa] text-[#231915] hover:bg-[#fff5ee]"
            :aria-label="mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')"
            :aria-expanded="mobileMenuOpen"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" class="h-5 w-5" />
            <Menu v-else class="h-5 w-5" />
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Navigation -->
      <div
        v-if="mobileMenuOpen"
        class="lg:hidden border-t border-[#e8dfd6] bg-[#fffcfa] px-5 py-4 shadow-lg"
      >
        <div class="mb-3 flex items-center justify-between rounded-xl border border-[#e8dfd6] bg-[#faf8f5] px-4 py-2.5 sm:hidden">
          <span class="text-xs font-semibold uppercase tracking-wide text-[#786a61]">{{ tr('Language') }}</span>
          <LanguageSwitcher />
        </div>
        <nav class="flex flex-col gap-1.5" aria-label="Mobile navigation">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors"
            :class="
              link.match(route.name)
                ? 'bg-[#c2410c] !text-white'
                : '!text-[#5a483d] hover:bg-[#fff5ee]'
            "
            @click="scrollToTop"
          >
            <component :is="link.icon" class="h-4 w-4" />
            <span>{{ link.label }}</span>
          </RouterLink>

          <RouterLink
            to="/login"
            class="mt-2 flex items-center justify-center gap-2 rounded-xl border border-[#23140e] bg-[#23140e] px-4 py-3 text-sm font-semibold !text-white hover:bg-[#c2410c]"
            @click="mobileMenuOpen = false"
          >
            <LogIn class="h-4 w-4" />
            <span>{{ tr('Staff sign in') }}</span>
          </RouterLink>
        </nav>
      </div>
    </header>

    <!-- ==================== MAIN CONTENT ==================== -->
    <main
      class="flex-1 w-full"
      :class="isFullBleedPage ? 'pb-16' : 'mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12 py-10 sm:py-14'"
    >
      <RouterView />
    </main>

    <!-- ==================== PROFESSIONAL FOOTER ==================== -->
    <footer class="relative overflow-hidden bg-[#1b110c] text-[#e5d8cf] border-t border-[#342118]">
      <!-- Subtle decorative glow -->
      <div
        class="pointer-events-none absolute -top-28 right-10 h-72 w-72 rounded-full bg-[#c2410c]/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute bottom-0 left-0 h-56 w-56 rounded-full bg-[#ea580c]/12 blur-3xl"
        aria-hidden="true"
      />

      <div class="relative mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12 pt-14 pb-10">
        <!-- Main Footer Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          <!-- Brand Column -->
          <div class="lg:col-span-4 space-y-4">
            <RouterLink to="/" class="inline-flex items-center gap-3 !text-white" @click="scrollToTop">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#c2410c] border border-[#ea580c]/40 text-white shadow-sm">
                <UtensilsCrossed class="h-5 w-5" />
              </span>
              <div>
                <span class="font-display block text-xl font-bold leading-none text-white">
                  Grand Central Bistro
                </span>
                <span class="mt-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fdba74]/80">
                  {{ t('brand.footerTagline') }}
                </span>
              </div>
            </RouterLink>

            <p class="max-w-xs text-sm leading-relaxed text-[#c9b7aa]">
              {{ t('footer.description') }}
            </p>

            <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#fed7aa]">
              <Sparkles class="h-3.5 w-3.5 text-[#fb923c]" />
              <span>{{ t('footer.badge') }}</span>
            </div>
          </div>

          <!-- Explore Links -->
          <div class="lg:col-span-2 space-y-4">
            <h3 class="text-xs font-bold uppercase tracking-[0.14em] text-[#fff3e8]">
              {{ t('footer.explore') }}
            </h3>
            <ul class="space-y-2.5 text-sm">
              <li>
                <RouterLink to="/" class="inline-flex items-center gap-2 !text-[#cbb9ac] transition-colors hover:!text-white" @click="scrollToTop">
                  <ArrowRight class="h-3.5 w-3.5 text-[#fb923c]" />
                  {{ t('nav.home') }}
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/menu" class="inline-flex items-center gap-2 !text-[#cbb9ac] transition-colors hover:!text-white">
                  <ArrowRight class="h-3.5 w-3.5 text-[#fb923c]" />
                  {{ t('nav.menu') }}
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/orders" class="inline-flex items-center gap-2 !text-[#cbb9ac] transition-colors hover:!text-white">
                  <ArrowRight class="h-3.5 w-3.5 text-[#fb923c]" />
                  {{ t('nav.orders') }}
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/cart" class="inline-flex items-center gap-2 !text-[#cbb9ac] transition-colors hover:!text-white">
                  <ArrowRight class="h-3.5 w-3.5 text-[#fb923c]" />
                  {{ t('footer.yourCart') }}
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/contact" class="inline-flex items-center gap-2 !text-[#cbb9ac] transition-colors hover:!text-white">
                  <ArrowRight class="h-3.5 w-3.5 text-[#fb923c]" />
                  {{ t('footer.contactUs') }}
                </RouterLink>
              </li>
            </ul>
          </div>

          <!-- Dining Service -->
          <div class="lg:col-span-3 space-y-4">
            <h3 class="text-xs font-bold uppercase tracking-[0.14em] text-[#fff3e8]">
              {{ tr('Dining Service') }}
            </h3>
            <ul class="space-y-3 text-sm text-[#cbb9ac]">
              <li class="flex items-start gap-2.5">
                <UtensilsCrossed class="h-4 w-4 mt-0.5 shrink-0 text-[#fb923c]" />
                <div>
                  <p class="font-medium text-[#fff3e8]">{{ tr('Order at your table') }}</p>
                  <p class="text-xs text-[#b5a093]">{{ tr('Tell us where you are seated at checkout.') }}</p>
                </div>
              </li>
              <li class="flex items-start gap-2.5">
                <ChefHat class="h-4 w-4 mt-0.5 shrink-0 text-[#fb923c]" />
                <div>
                  <p class="font-medium text-[#fff3e8]">{{ tr('Fresh from our kitchen') }}</p>
                  <p class="text-xs text-[#b5a093]">{{ tr('Your order goes straight to our team.') }}</p>
                </div>
              </li>
            </ul>
          </div>

          <!-- Contact Column -->
          <div class="lg:col-span-3 space-y-4">
            <h3 class="text-xs font-bold uppercase tracking-[0.14em] text-[#fff3e8]">
              {{ t('footer.visit') }}
            </h3>
            <ul class="space-y-3 text-sm text-[#cbb9ac]">
              <li class="flex items-start gap-2.5">
                <MapPin class="h-4 w-4 mt-0.5 shrink-0 text-[#fb923c]" />
                <span>{{ t('footer.address') }}</span>
              </li>
              <li class="flex items-center gap-2.5">
                <Mail class="h-4 w-4 shrink-0 text-[#fb923c]" />
                <RouterLink to="/contact" class="text-[#cbb9ac] underline decoration-white/20 underline-offset-4 hover:text-white">{{ t('footer.contactUs') }}</RouterLink>
              </li>
            </ul>
          </div>
        </div>

        <!-- Bottom Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-xs text-[#ab978a]">
          <p>© {{ currentYear }} {{ t('footer.rights') }}</p>
          <div class="flex items-center gap-5">
            <RouterLink to="/menu" class="!text-[#ab978a] hover:!text-white transition-colors">{{ t('footer.menuShort') }}</RouterLink>
            <RouterLink to="/orders" class="!text-[#ab978a] hover:!text-white transition-colors">{{ t('footer.ordersShort') }}</RouterLink>
            <RouterLink to="/contact" class="!text-[#ab978a] hover:!text-white transition-colors">{{ t('footer.support') }}</RouterLink>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style>
.customer-app {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  letter-spacing: -0.01em;
}

.customer-app .font-display {
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
  letter-spacing: -0.025em;
}

@layer base {
  .customer-app a {
    color: inherit;
    text-decoration: none;
  }

  .customer-app ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .customer-app h1,
  .customer-app h2,
  .customer-app h3,
  .customer-app p {
    margin-top: 0;
    margin-bottom: 0;
  }
}

.customer-app .error-box {
  padding: 13px 16px;
  background: #fff2ee;
  border: 1px solid #f0d2c7;
  border-radius: 12px;
  color: #9e4c38;
  font-size: 14px;
}
</style>
