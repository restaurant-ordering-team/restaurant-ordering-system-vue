<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-vue-next'
import LanguageSwitcher from '../../components/common/LanguageSwitcher.vue'
import { authApi } from '../../api/authApi'
import { useI18n } from '../../stores/i18n'

const { t, tr } = useI18n()

const email = ref('')
const otp = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const codeSent = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function requestCode() {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true
  try {
    const response = await authApi.forgotPassword({ email: email.value.trim() })
    codeSent.value = true
    successMessage.value = response.apiMessage || response.data?.message || t('auth.codeSentFallback')
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      'We couldn’t send a verification code. Check the email and try again.'
  } finally {
    loading.value = false
  }
}

async function resetPassword() {
  errorMessage.value = ''
  successMessage.value = ''
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = t('auth.passwordMismatch')
    return
  }
  loading.value = true
  try {
    const response = await authApi.resetPassword({
      email: email.value.trim(),
      otp: otp.value.trim(),
      newPassword: newPassword.value,
    })
    successMessage.value = response.apiMessage || response.data?.message || t('auth.resetSuccessFallback')
    otp.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      'We couldn’t reset your password. Check the code and try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main translate="no" class="notranslate auth-app min-h-screen flex flex-col justify-between bg-[#faf8f5] text-[#231915] px-5 sm:px-8 py-7">
    <!-- Top Bar -->
    <div class="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
      <RouterLink to="/" class="group inline-flex items-center gap-2.5 !text-[#231915]">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-[#c2410c] text-white shadow-sm transition-transform group-hover:-rotate-6">
          <UtensilsCrossed class="h-4.5 w-4.5" />
        </span>
        <span class="font-display text-base font-bold">
          Bistro<span class="text-[#c2410c]">.</span>Order
        </span>
      </RouterLink>

      <LanguageSwitcher />
    </div>

    <!-- Recovery Card -->
    <section class="mx-auto my-8 w-full max-w-[440px] rounded-3xl border border-[#e6ddd4] bg-white p-7 sm:p-9 shadow-xl shadow-[#231915]/6 space-y-6">
      <div class="space-y-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
          <Sparkles class="h-3.5 w-3.5" />
          {{ t('auth.accountRecovery') }}
        </span>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-[#1f1612]">
          {{ codeSent ? t('auth.resetTitle') : t('auth.forgotTitle') }}
        </h1>
        <p class="text-sm leading-relaxed text-[#786a61]">
          {{ codeSent ? t('auth.resetIntro') : t('auth.forgotIntro') }}
        </p>
      </div>

      <form v-if="!codeSent" class="space-y-4" @submit.prevent="requestCode">
        <div class="space-y-1.5">
          <label for="recovery-email" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
            {{ t('auth.emailAddress') }}
          </label>
          <div class="relative flex items-center">
            <Mail class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
            <input
              id="recovery-email"
              v-model.trim="email"
              type="email"
              autocomplete="email"
              :placeholder="t('auth.emailPlaceholder')"
              required
              class="w-full rounded-xl border border-[#e3dad0] bg-[#faf8f5] py-3 pl-10 pr-4 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#c2410c]/20 transition-all hover:bg-[#9a3412] disabled:opacity-65 cursor-pointer"
        >
          <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
          <span>{{ loading ? t('auth.sendingCodeBtn') : t('auth.sendCodeBtn') }}</span>
          <ArrowRight v-if="!loading" class="h-4 w-4" />
        </button>
      </form>

      <form v-else class="space-y-3.5" @submit.prevent="resetPassword">
        <div class="space-y-1.5">
          <label for="recovery-email-confirm" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
            {{ t('auth.emailAddress') }}
          </label>
          <div class="relative flex items-center">
            <Mail class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
            <input
              id="recovery-email-confirm"
              v-model.trim="email"
              type="email"
              autocomplete="email"
              required
              class="w-full rounded-xl border border-[#e3dad0] bg-[#faf8f5] py-2.5 pl-10 pr-4 text-sm text-[#231915] focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="recovery-code" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
            {{ t('auth.verificationCode') }}
          </label>
          <div class="relative flex items-center">
            <KeyRound class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
            <input
              id="recovery-code"
              v-model.trim="otp"
              inputmode="numeric"
              autocomplete="one-time-code"
              pattern="[0-9]{6}"
              maxlength="6"
              :placeholder="t('auth.codePlaceholder')"
              required
              class="w-full rounded-xl border border-[#e3dad0] bg-[#faf8f5] py-2.5 pl-10 pr-4 text-sm text-[#231915] focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="new-password" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
            {{ t('auth.newPassword') }}
          </label>
          <div class="relative flex items-center">
            <Lock class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
            <input
              id="new-password"
              v-model="newPassword"
              type="password"
              autocomplete="new-password"
              minlength="8"
              :placeholder="t('auth.min8Chars')"
              required
              class="w-full rounded-xl border border-[#e3dad0] bg-[#faf8f5] py-2.5 pl-10 pr-4 text-sm text-[#231915] focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="confirm-password" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
            {{ t('auth.confirmNewPassword') }}
          </label>
          <div class="relative flex items-center">
            <Lock class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
            <input
              id="confirm-password"
              v-model="confirmPassword"
              type="password"
              autocomplete="new-password"
              minlength="8"
              :placeholder="t('auth.confirmAgainPlaceholder')"
              required
              class="w-full rounded-xl border border-[#e3dad0] bg-[#faf8f5] py-2.5 pl-10 pr-4 text-sm text-[#231915] focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#c2410c]/20 transition-all hover:bg-[#9a3412] disabled:opacity-65 cursor-pointer"
        >
          <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
          <span>{{ loading ? t('auth.resettingBtn') : t('auth.resetBtn') }}</span>
        </button>

        <button
          type="button"
          :disabled="loading"
          class="w-full rounded-xl border border-[#e3dad0] bg-transparent px-4 py-2.5 text-xs font-semibold text-[#5a4538] hover:bg-[#faf8f5] cursor-pointer"
          @click="requestCode"
        >
          {{ t('auth.sendNewCode') }}
        </button>
      </form>

      <div
        v-if="errorMessage"
        class="flex items-start gap-2.5 rounded-xl border border-[#f2c4b3] bg-[#fff3ee] px-3.5 py-3 text-xs font-medium text-[#9a3412]"
        role="alert"
      >
        <AlertCircle class="h-4 w-4 mt-0.5 shrink-0 text-[#c2410c]" />
        <span>{{ tr(errorMessage) }}</span>
      </div>

      <div
        v-if="successMessage"
        class="flex items-start gap-2.5 rounded-xl border border-[#c7dec0] bg-[#edf6ea] px-3.5 py-3 text-xs font-medium text-[#2f5a2d]"
        role="status"
      >
        <CheckCircle2 class="h-4 w-4 mt-0.5 shrink-0 text-[#3c7039]" />
        <span>{{ tr(successMessage) }}</span>
      </div>

      <RouterLink
        to="/login"
        class="inline-flex items-center gap-1.5 text-xs font-semibold !text-[#c2410c] hover:!text-[#9a3412] hover:underline"
      >
        <ArrowLeft class="h-3.5 w-3.5" />
        {{ t('auth.backToSignIn') }}
      </RouterLink>
    </section>

    <div class="text-center text-[11px] text-[#8d7c71]">
      {{ t('auth.brandName') }}
    </div>
  </main>
</template>

<style scoped>
.auth-app a {
  text-decoration: none;
}
.auth-app h1,
.auth-app p {
  margin: 0;
}
</style>
