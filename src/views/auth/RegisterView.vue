<script setup>
import { ref } from 'vue'
<<<<<<< HEAD
import { registerLocalUser } from '../../data/localData'
=======
import { RouterLink } from 'vue-router'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChefHat,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
  UtensilsCrossed,
} from 'lucide-vue-next'
import heroDishImg from '../../assets/hero-dish.jpg'
import LanguageSwitcher from '../../components/common/LanguageSwitcher.vue'
import { authApi } from '../../api/authApi'
import { useI18n } from '../../stores/i18n'

const { t, tr } = useI18n()
>>>>>>> origin/main

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const acceptedTerms = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  if (password.value !== confirmPassword.value) {
    errorMessage.value = t('auth.passwordMismatch')
    return
  }
  if (!acceptedTerms.value) {
    errorMessage.value = t('auth.acceptTermsError')
    return
  }

  loading.value = true
  try {
<<<<<<< HEAD
    const user = registerLocalUser({ name: name.value.trim(), email: email.value, password: password.value })
    localStorage.setItem('token', `local-${user.role}-session`)
    localStorage.setItem('user', JSON.stringify(user))
    window.location.href = '/'
=======
    await authApi.getRegister({
      username: name.value.trim(),
      email: email.value.trim(),
      password: password.value,
    })
    window.location.href = '/login'
>>>>>>> origin/main
  } catch (error) {
    if (!error.response) {
      errorMessage.value =
        'We couldn’t reach the account service. Check that the server is running and try again.'
    } else {
      const responseMessage = error.response.data?.message
      errorMessage.value =
        responseMessage ||
        `We couldn’t create your account (request failed: ${error.response.status}). Please try again.`
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main translate="no" class="notranslate auth-app min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#faf8f5] text-[#231915]">
    <!-- ==================== LEFT DARK ORANGE / ESPRESSO SHOWCASE ==================== -->
    <section
      class="hidden lg:flex lg:col-span-6 relative overflow-hidden flex-col justify-between bg-gradient-to-br from-[#23140e] via-[#1b110c] to-[#2e160c] px-12 xl:px-16 py-10 text-[#fffaf5]"
      aria-label="Restaurant Ordering System"
    >
      <div
        class="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#c2410c]/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-[#9a3412]/25 blur-3xl"
        aria-hidden="true"
      />

      <!-- Brand -->
      <div class="relative z-10 flex items-center justify-between">
        <RouterLink to="/" class="group inline-flex items-center gap-3 !text-white">
          <span class="grid h-10 w-10 place-items-center rounded-xl border border-[#ea580c]/40 bg-[#c2410c] text-white shadow-lg shadow-[#c2410c]/25 transition-transform duration-200 group-hover:-rotate-6">
            <UtensilsCrossed class="h-5 w-5" />
          </span>
          <div class="flex flex-col">
            <span class="font-display text-lg font-bold leading-none tracking-tight text-white">
              Bistro<span class="text-[#fb923c]">.</span>Order
            </span>
            <span class="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fdba74]/80">
              {{ t('brand.tagline') }}
            </span>
          </div>
        </RouterLink>
      </div>

      <!-- Copy + Visual Showcase -->
      <div class="relative z-10 my-auto py-8 space-y-7 max-w-lg">
        <span class="inline-flex items-center gap-2 rounded-full border border-[#fb923c]/25 bg-[#c2410c]/20 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#fdba74]">
          <Sparkles class="h-3.5 w-3.5 text-[#fb923c]" />
          Authorized staff
        </span>

        <h1 class="font-display text-4xl xl:text-[50px] font-bold leading-[1.12] tracking-[-0.025em] text-white">
          {{ t('auth.registerHeroTitle1') }}<br />
          <span class="text-[#fb923c]">{{ t('auth.registerHeroHighlight') }}</span> {{ t('auth.registerHeroTitle2') }}
        </h1>

        <p class="text-[15px] leading-relaxed text-[#d6c5ba] max-w-md">
          {{ t('auth.registerHeroDesc') }}
        </p>

        <div class="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-md shadow-xl">
          <img
            :src="heroDishImg"
            :alt="t('home.heroDishName')"
            class="h-20 w-20 shrink-0 rounded-xl object-cover border border-white/15"
          />
          <div class="min-w-0 space-y-1.5">
            <span class="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#fb923c]">
              <ChefHat class="h-3.5 w-3.5" />
              {{ t('home.chefsFeature') }}
            </span>
            <p class="text-sm font-bold text-white truncate">{{ t('home.heroDishName') }}</p>
            <div class="flex flex-wrap gap-2 text-[11px] text-[#e7d6cb]">
              <span class="rounded-md bg-white/10 px-2 py-0.5">{{ t('auth.heroFeature1') }}</span>
              <span class="rounded-md bg-white/10 px-2 py-0.5">{{ t('auth.heroFeature3') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Tag -->
      <div class="relative z-10 flex items-center justify-between text-xs font-medium text-[#b5a093]">
        <span>{{ t('auth.footerTag') }}</span>
        <span class="h-1.5 w-1.5 rounded-full bg-[#ea580c]" />
      </div>
    </section>

    <!-- ==================== RIGHT FORM PANEL ==================== -->
    <section class="lg:col-span-6 flex flex-col justify-between px-5 sm:px-10 lg:px-14 xl:px-20 py-7 sm:py-9">
      <!-- Top Bar -->
      <div class="flex items-center justify-between gap-3">
        <RouterLink
          to="/"
          class="inline-flex items-center gap-2 rounded-xl border border-[#e5ddd4] bg-white px-3.5 py-2 text-xs font-semibold !text-[#4a372c] shadow-xs transition-all hover:border-[#c2410c]/40 hover:bg-[#fff7f2] hover:!text-[#9a3412]"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>{{ t('auth.backHome') }}</span>
        </RouterLink>

        <LanguageSwitcher />
      </div>

      <!-- Form Content -->
      <div class="mx-auto w-full max-w-[420px] py-6">
        <div class="mb-6 space-y-1.5">
          <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
            <Sparkles class="h-3.5 w-3.5" />
            Restaurant member
          </span>
          <h2 class="font-display text-3xl sm:text-4xl font-bold text-[#1f1612]">
            {{ t('auth.createAccountTitle') }}<span class="text-[#c2410c]">.</span>
          </h2>
          <p class="text-sm text-[#786a61]">
            {{ t('auth.createAccountSubtitle') }}
          </p>
        </div>

        <form class="space-y-3.5" @submit.prevent="handleSubmit">
          <!-- Name -->
          <div class="space-y-1.5">
            <label for="register-name" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
              {{ t('auth.yourName') }}
            </label>
            <div class="relative flex items-center">
              <User class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
              <input
                id="register-name"
                v-model.trim="name"
                type="text"
                autocomplete="name"
                :placeholder="t('auth.namePlaceholder')"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <!-- Email -->
          <div class="space-y-1.5">
            <label for="register-email" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
              {{ t('auth.emailAddress') }}
            </label>
            <div class="relative flex items-center">
              <Mail class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
              <input
                id="register-email"
                v-model.trim="email"
                type="email"
                autocomplete="email"
                :placeholder="t('auth.emailPlaceholder')"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <!-- Password -->
          <div class="space-y-1.5">
            <label for="register-password" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
              {{ t('auth.createPassword') }}
            </label>
            <div class="relative flex items-center">
              <Lock class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
              <input
                id="register-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                minlength="8"
                :placeholder="t('auth.min8Chars')"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-10 pr-11 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
              />
              <button
                type="button"
                class="absolute right-2.5 grid h-8 w-8 place-items-center rounded-lg text-[#8c796d] transition-colors hover:bg-[#fff3eb] hover:text-[#c2410c] cursor-pointer"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="h-4 w-4" />
                <Eye v-else class="h-4 w-4" />
              </button>
            </div>
          </div>

          <!-- Confirm Password -->
          <div class="space-y-1.5">
            <label for="register-confirm" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
              {{ t('auth.confirmPassword') }}
            </label>
            <div class="relative flex items-center">
              <Lock class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
              <input
                id="register-confirm"
                v-model="confirmPassword"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('auth.confirmPlaceholder')"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <!-- Terms -->
          <label class="inline-flex items-center gap-2.5 text-xs font-medium text-[#6e5d52] cursor-pointer select-none pt-1">
            <span class="relative grid h-4.5 w-4.5 shrink-0 place-items-center">
              <input v-model="acceptedTerms" type="checkbox" class="peer sr-only" />
              <span class="h-4.5 w-4.5 rounded-md border border-[#d6c9bc] bg-white transition-all peer-checked:border-[#c2410c] peer-checked:bg-[#c2410c]" />
              <Check class="pointer-events-none absolute h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" />
            </span>
            <span>
              {{ t('auth.agreePrefix') }}
              <a href="#terms" class="font-semibold !text-[#c2410c] hover:underline">{{ t('auth.terms') }}</a>
              {{ t('auth.and') }}
              <a href="#privacy" class="font-semibold !text-[#c2410c] hover:underline">{{ t('auth.privacy') }}</a>
            </span>
          </label>

          <!-- Error -->
          <div
            v-if="errorMessage"
            class="flex items-start gap-2.5 rounded-xl border border-[#f2c4b3] bg-[#fff3ee] px-3.5 py-3 text-xs font-medium text-[#9a3412]"
            role="alert"
          >
            <AlertCircle class="h-4 w-4 mt-0.5 shrink-0 text-[#c2410c]" />
            <span>{{ tr(errorMessage) }}</span>
          </div>

          <!-- Submit Button (Dark Orange) -->
          <button
            type="submit"
            :disabled="loading"
            class="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#c2410c]/20 transition-all duration-200 hover:bg-[#9a3412] hover:-translate-y-0.5 disabled:opacity-65 disabled:cursor-wait cursor-pointer"
          >
            <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
            <span>{{ loading ? t('auth.creatingAccountBtn') : t('auth.createAccountBtn') }}</span>
            <ArrowRight v-if="!loading" class="h-4 w-4" />
          </button>
        </form>

        <!-- Sign in Link -->
        <div class="mt-5 text-center text-xs text-[#736358]">
          {{ t('auth.alreadyRegistered') }}
          <RouterLink
            to="/login"
            class="ml-1 inline-flex items-center gap-0.5 font-bold !text-[#c2410c] hover:!text-[#9a3412] hover:underline"
          >
            {{ t('auth.signInBtn') }}
            <ArrowUpRight class="h-3.5 w-3.5" />
          </RouterLink>
        </div>

        <div class="mt-6 flex items-center justify-center gap-2 text-[11px] font-medium text-[#8e7d72]">
          <span class="h-1.5 w-1.5 rounded-full bg-[#ea580c]" />
          <span>{{ t('auth.nextMealNote') }}</span>
        </div>
      </div>

      <footer class="flex items-center justify-between border-t border-[#ece4db] pt-4 text-[11px] text-[#8d7c71]">
        <span>Bistro.Order</span>
        <RouterLink to="/contact" class="!text-[#746358] hover:!text-[#c2410c]">
          {{ t('auth.needHand') }}
        </RouterLink>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.auth-app a {
  text-decoration: none;
}
.auth-app h1,
.auth-app h2,
.auth-app p {
  margin: 0;
}
</style>
