<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, ChevronDown, Loader2 } from 'lucide-vue-next'
import { useI18n } from '../../stores/i18n'

defineProps({
  compact: { type: Boolean, default: false },
})

const { locale, isTranslating, setLocale } = useI18n()
const open = ref(false)
const wrapperRef = ref(null)

const languages = [
  { code: 'en', short: 'US', label: 'English', sublabel: 'United States' },
  { code: 'km', short: 'KH', label: 'ភាសាខ្មែរ', sublabel: 'Cambodia' },
]

function choose(code) {
  setLocale(code)
  open.value = false
}

function handleClickOutside(event) {
  if (wrapperRef.value && !wrapperRef.value.contains(event.target)) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div ref="wrapperRef" class="relative inline-block">
    <button
      type="button"
      class="inline-flex items-center gap-2 rounded-xl border border-[#e2d7cc] bg-[#fffcfa] px-2.5 sm:px-3 py-2 text-[12.5px] font-semibold text-[#231915] shadow-xs transition-all duration-200 hover:border-[#c2410c]/40 hover:bg-[#fff5ee] cursor-pointer"
      :aria-expanded="open"
      aria-haspopup="listbox"
      aria-label="Select language"
      @click="open = !open"
    >
      <!-- Active Flag SVG -->
      <span class="relative grid h-[18px] w-[26px] shrink-0 overflow-hidden rounded-[4px] border border-black/10 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
        <!-- USA Flag -->
        <svg v-if="locale === 'en'" viewBox="0 0 60 40" class="h-full w-full" aria-hidden="true">
          <rect width="60" height="40" fill="#B22234" />
          <g fill="#FFFFFF">
            <rect y="3.08" width="60" height="3.08" />
            <rect y="9.23" width="60" height="3.08" />
            <rect y="15.38" width="60" height="3.08" />
            <rect y="21.54" width="60" height="3.08" />
            <rect y="27.69" width="60" height="3.08" />
            <rect y="33.85" width="60" height="3.08" />
          </g>
          <rect width="26" height="21.54" fill="#3C3B6E" />
          <g fill="#FFFFFF">
            <circle cx="4" cy="3.6" r="1.15" />
            <circle cx="9.2" cy="3.6" r="1.15" />
            <circle cx="14.4" cy="3.6" r="1.15" />
            <circle cx="19.6" cy="3.6" r="1.15" />
            <circle cx="6.6" cy="7.2" r="1.15" />
            <circle cx="11.8" cy="7.2" r="1.15" />
            <circle cx="17" cy="7.2" r="1.15" />
            <circle cx="22.2" cy="7.2" r="1.15" />
            <circle cx="4" cy="10.8" r="1.15" />
            <circle cx="9.2" cy="10.8" r="1.15" />
            <circle cx="14.4" cy="10.8" r="1.15" />
            <circle cx="19.6" cy="10.8" r="1.15" />
            <circle cx="6.6" cy="14.4" r="1.15" />
            <circle cx="11.8" cy="14.4" r="1.15" />
            <circle cx="17" cy="14.4" r="1.15" />
            <circle cx="22.2" cy="14.4" r="1.15" />
            <circle cx="4" cy="18" r="1.15" />
            <circle cx="9.2" cy="18" r="1.15" />
            <circle cx="14.4" cy="18" r="1.15" />
            <circle cx="19.6" cy="18" r="1.15" />
          </g>
        </svg>

        <!-- Cambodia Flag with Angkor Wat silhouette -->
        <svg v-else viewBox="0 0 60 40" class="h-full w-full" aria-hidden="true">
          <rect width="60" height="40" fill="#032EA1" />
          <rect y="10" width="60" height="20" fill="#E00025" />
          <g fill="#FFFFFF">
            <!-- Base platform -->
            <rect x="17" y="25.8" width="26" height="2" rx="0.4" />
            <rect x="19" y="24" width="22" height="2" rx="0.3" />
            <!-- Main temple wall -->
            <rect x="20.5" y="20.5" width="19" height="3.8" />
            <!-- Doorways -->
            <g fill="#E00025">
              <rect x="28.7" y="21.6" width="2.6" height="2.7" rx="0.4" />
              <rect x="23.2" y="22.1" width="1.8" height="2.2" rx="0.3" />
              <rect x="35" y="22.1" width="1.8" height="2.2" rx="0.3" />
            </g>
            <!-- Left tower -->
            <path d="M21 20.5 L21.7 15.8 L22.9 14.3 L24.1 15.8 L24.8 20.5 Z" />
            <!-- Center tallest tower -->
            <path d="M26.8 20.5 L27.8 14.6 L30 11.8 L32.2 14.6 L33.2 20.5 Z" />
            <!-- Right tower -->
            <path d="M35.2 20.5 L35.9 15.8 L37.1 14.3 L38.3 15.8 L39 20.5 Z" />
          </g>
        </svg>
      </span>

      <span v-if="!compact" class="hidden sm:inline font-semibold">
        {{ locale === 'en' ? 'EN' : 'ខ្មែរ' }}
      </span>

      <Loader2 v-if="isTranslating" class="h-3.5 w-3.5 animate-spin text-[#c2410c]" />
      <ChevronDown
        v-else
        class="h-3.5 w-3.5 text-[#8a7669] transition-transform duration-200"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <!-- Dropdown Menu -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100 translate-y-0"
      leave-to-class="opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="open"
        role="listbox"
        class="absolute right-0 mt-2 w-52 origin-top-right overflow-hidden rounded-2xl border border-[#dfe4d8] bg-[#fffefa] p-1.5 shadow-xl shadow-[#1f3023]/12 z-50"
      >
        <button
          v-for="lang in languages"
          :key="lang.code"
          type="button"
          role="option"
          :aria-selected="locale === lang.code"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer"
          :class="
            locale === lang.code
              ? 'bg-[#fff3eb] text-[#9a3412]'
              : 'text-[#4a372c] hover:bg-[#faf6f2]'
          "
          @click="choose(lang.code)"
        >
          <span class="grid h-[20px] w-[28px] shrink-0 overflow-hidden rounded-[4px] border border-black/10 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
            <!-- USA Flag -->
            <svg v-if="lang.code === 'en'" viewBox="0 0 60 40" class="h-full w-full" aria-hidden="true">
              <rect width="60" height="40" fill="#B22234" />
              <g fill="#FFFFFF">
                <rect y="3.08" width="60" height="3.08" />
                <rect y="9.23" width="60" height="3.08" />
                <rect y="15.38" width="60" height="3.08" />
                <rect y="21.54" width="60" height="3.08" />
                <rect y="27.69" width="60" height="3.08" />
                <rect y="33.85" width="60" height="3.08" />
              </g>
              <rect width="26" height="21.54" fill="#3C3B6E" />
              <g fill="#FFFFFF">
                <circle cx="4" cy="3.6" r="1.15" />
                <circle cx="9.2" cy="3.6" r="1.15" />
                <circle cx="14.4" cy="3.6" r="1.15" />
                <circle cx="19.6" cy="3.6" r="1.15" />
                <circle cx="6.6" cy="7.2" r="1.15" />
                <circle cx="11.8" cy="7.2" r="1.15" />
                <circle cx="17" cy="7.2" r="1.15" />
                <circle cx="22.2" cy="7.2" r="1.15" />
                <circle cx="4" cy="10.8" r="1.15" />
                <circle cx="9.2" cy="10.8" r="1.15" />
                <circle cx="14.4" cy="10.8" r="1.15" />
                <circle cx="19.6" cy="10.8" r="1.15" />
                <circle cx="6.6" cy="14.4" r="1.15" />
                <circle cx="11.8" cy="14.4" r="1.15" />
                <circle cx="17" cy="14.4" r="1.15" />
                <circle cx="22.2" cy="14.4" r="1.15" />
                <circle cx="4" cy="18" r="1.15" />
                <circle cx="9.2" cy="18" r="1.15" />
                <circle cx="14.4" cy="18" r="1.15" />
                <circle cx="19.6" cy="18" r="1.15" />
              </g>
            </svg>

            <!-- Cambodia Flag -->
            <svg v-else viewBox="0 0 60 40" class="h-full w-full" aria-hidden="true">
              <rect width="60" height="40" fill="#032EA1" />
              <rect y="10" width="60" height="20" fill="#E00025" />
              <g fill="#FFFFFF">
                <rect x="17" y="25.8" width="26" height="2" rx="0.4" />
                <rect x="19" y="24" width="22" height="2" rx="0.3" />
                <rect x="20.5" y="20.5" width="19" height="3.8" />
                <g fill="#E00025">
                  <rect x="28.7" y="21.6" width="2.6" height="2.7" rx="0.4" />
                  <rect x="23.2" y="22.1" width="1.8" height="2.2" rx="0.3" />
                  <rect x="35" y="22.1" width="1.8" height="2.2" rx="0.3" />
                </g>
                <path d="M21 20.5 L21.7 15.8 L22.9 14.3 L24.1 15.8 L24.8 20.5 Z" />
                <path d="M26.8 20.5 L27.8 14.6 L30 11.8 L32.2 14.6 L33.2 20.5 Z" />
                <path d="M35.2 20.5 L35.9 15.8 L37.1 14.3 L38.3 15.8 L39 20.5 Z" />
              </g>
            </svg>
          </span>

          <span class="min-w-0 flex-1">
            <span
              class="block text-[13px] font-semibold leading-tight"
              :style="lang.code === 'km' ? 'font-family: Battambang, Khmer OS Battambang, sans-serif;' : ''"
            >
              {{ lang.label }}
            </span>
            <span class="block text-[10.5px] text-[#788470]">{{ lang.sublabel }}</span>
          </span>

          <Check v-if="locale === lang.code" class="h-4 w-4 shrink-0 text-[#c2410c]" />
        </button>

        <div class="mt-1 border-t border-[#eceee7] px-3 py-1.5 text-[10px] font-medium text-[#84907c]">
          Powered by Google Translate API
        </div>
      </div>
    </Transition>
  </div>
</template>
