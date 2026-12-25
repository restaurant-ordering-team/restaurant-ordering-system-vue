<script setup>
import { ref } from 'vue'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
} from 'lucide-vue-next'
import { authApi } from '../../api/authApi'
import { useI18n } from '../../stores/i18n'

const { t, tr } = useI18n()
const form = ref({ name: '', email: '', subject: '', message: '' })
const loading = ref(false)
const error = ref('')
const success = ref('')

async function submitMessage() {
  error.value = ''
  success.value = ''
  loading.value = true
  try {
    const response = await authApi.sendContactMessage(form.value)
    success.value = response.apiMessage || response.data?.message || t('contact.sentFallback')
    form.value = { name: '', email: '', subject: '', message: '' }
  } catch (requestError) {
    error.value = requestError.response?.data?.message || 'We couldn’t send your message. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="w-full space-y-8">
    <div class="max-w-2xl space-y-2">
      <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
        <Sparkles class="h-3.5 w-3.5 text-[#ea580c]" />
        {{ t('contact.eyebrow') }}
      </span>
      <h1 class="font-display text-4xl sm:text-5xl font-bold text-[#1f1612]">
        {{ t('contact.title') }}<span class="text-[#ea580c]">.</span>
      </h1>
      <p class="text-sm sm:text-base leading-relaxed text-[#6b7266]">
        {{ t('contact.desc') }}
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#e8ddd2] bg-[#fffcfa] shadow-xl shadow-[#231915]/6">
      <aside class="lg:col-span-5 relative overflow-hidden bg-[#1f1612] p-7 sm:p-10 text-white flex flex-col justify-between gap-8">
        <div
          class="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#c2410c]/30 blur-2xl"
          aria-hidden="true"
        />

        <div class="relative space-y-4">
          <div class="grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#fb923c]">
            <MessageSquare class="h-6 w-6" />
          </div>
          <h2 class="font-display text-3xl font-bold text-white">{{ t('contact.letsTalk') }}</h2>
          <p class="text-sm leading-relaxed text-[#e5d5c8]">
            {{ t('contact.infoDesc') }}
          </p>
        </div>

        <ul class="relative space-y-4 text-sm text-[#dbe4d6]">
          <li class="flex items-start gap-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#fb923c]">
              <MapPin class="h-4 w-4" />
            </span>
            <div>
              <p class="font-semibold text-white">{{ t('contact.location') }}</p>
              <p class="text-xs text-[#d4c0b2]">{{ t('footer.address') }}</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#fb923c]">
              <Phone class="h-4 w-4" />
            </span>
            <div>
              <p class="font-semibold text-white">{{ t('contact.phone') }}</p>
              <p class="text-xs text-[#d4c0b2]">+1 (555) 234-5678</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#fb923c]">
              <Mail class="h-4 w-4" />
            </span>
            <div>
              <p class="font-semibold text-white">{{ t('contact.email') }}</p>
              <p class="text-xs text-[#d4c0b2]">hello@bistroorder.com</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#fb923c]">
              <Clock class="h-4 w-4" />
            </span>
            <div>
              <p class="font-semibold text-white">{{ t('contact.openingHours') }}</p>
              <p class="text-xs text-[#d4c0b2]">{{ t('contact.hoursCompact') }}</p>
            </div>
          </li>
        </ul>

        <div class="relative rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-[#e5d5c8]">
          <strong class="block text-white font-semibold mb-0.5">{{ t('contact.directTitle') }}</strong>
          {{ t('contact.directDesc') }}
        </div>
      </aside>

      <form class="lg:col-span-7 p-7 sm:p-10 space-y-5" @submit.prevent="submitMessage">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div class="space-y-2">
            <label for="contact-name" class="block text-xs font-bold uppercase tracking-wider text-[#434f3d]">
              {{ t('contact.nameLabel') }}
            </label>
            <input
              id="contact-name"
              v-model.trim="form.name"
              autocomplete="name"
              maxlength="100"
              required
              :placeholder="t('contact.namePlaceholder')"
              class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>

          <div class="space-y-2">
            <label for="contact-email" class="block text-xs font-bold uppercase tracking-wider text-[#434f3d]">
              {{ t('contact.emailLabel') }}
            </label>
            <input
              id="contact-email"
              v-model.trim="form.email"
              type="email"
              autocomplete="email"
              maxlength="254"
              required
              :placeholder="t('contact.emailPlaceholder')"
              class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
            />
          </div>
        </div>

        <div class="space-y-2">
          <label for="contact-subject" class="block text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            {{ t('contact.subjectLabel') }}
          </label>
          <input
            id="contact-subject"
            v-model.trim="form.subject"
            maxlength="150"
            required
            :placeholder="t('contact.subjectPlaceholder')"
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
          />
        </div>

        <div class="space-y-2">
          <label for="contact-message" class="block text-xs font-bold uppercase tracking-wider text-[#434f3d]">
            {{ t('contact.messageLabel') }}
          </label>
          <textarea
            id="contact-message"
            v-model.trim="form.message"
            maxlength="5000"
            rows="5"
            required
            :placeholder="t('contact.messagePlaceholder')"
            class="w-full rounded-xl border border-[#dce0d5] bg-[#faf8f5] px-4 py-3 text-sm text-[#231915] placeholder:text-[#92988c] transition-all focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15 resize-y"
          />
        </div>

        <div
          v-if="error"
          class="flex items-start gap-2.5 rounded-xl border border-[#ecd5ca] bg-[#fff5f0] px-4 py-3 text-sm text-[#8a452d]"
          role="alert"
        >
          <AlertCircle class="h-4 w-4 mt-0.5 shrink-0 text-[#b45a3c]" />
          <span class="break-words">{{ tr(error) }}</span>
        </div>

        <div
          v-if="success"
          class="flex items-start gap-2.5 rounded-xl border border-[#c7dec0] bg-[#edf6ea] px-4 py-3 text-sm text-[#2f5a2d]"
          role="status"
        >
          <CheckCircle2 class="h-4 w-4 mt-0.5 shrink-0 text-[#3c7039]" />
          <span class="break-words">{{ tr(success) }}</span>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#9a3412] hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
        >
          <Send class="h-4 w-4" />
          <span>{{ loading ? t('contact.sendingBtn') : t('contact.sendBtn') }}</span>
        </button>
      </form>
    </div>
  </section>
</template>
