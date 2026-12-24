<script setup>
import { ref, watch } from 'vue'
import { Camera, Check, Loader2, Mail, ShieldCheck, Trash2, User, X } from 'lucide-vue-next'
import { useCurrentUser } from '../../composables/useCurrentUser'
import { useI18n } from '../../stores/i18n'

const props = defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'saved'])

const { user, name, role, initials, avatarUrl, updateProfile } = useCurrentUser()
const { locale } = useI18n()

const displayName = ref('')
const username = ref('')
const email = ref('')
const avatarDraft = ref('')
const avatarFile = ref(null)
const saving = ref(false)
const savedMsg = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    displayName.value = user.value?.displayName || user.value?.name || name.value || ''
    username.value = user.value?.username || ''
    email.value = user.value?.email || ''
    avatarDraft.value = avatarUrl.value || ''
    avatarFile.value = null
    savedMsg.value = ''
  },
  { immediate: true }
)

function handleAvatarFile(event) {
  const file = event.target.files?.[0]
  if (!file) return
  avatarFile.value = file
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      avatarDraft.value = reader.result
    }
  }
  reader.readAsDataURL(file)
}

async function save() {
  saving.value = true
  savedMsg.value = ''
  try {
    await updateProfile({
      displayName: displayName.value,
      username: username.value,
      email: email.value,
      avatarUrl: avatarDraft.value,
      avatarFile: avatarFile.value,
    })
    savedMsg.value = locale.value === 'km' ? 'បានរក្សាទុកព័ត៌មានផ្ទាល់ខ្លួន!' : 'Profile updated!'
    emit('saved')
    setTimeout(() => emit('close'), 550)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[1100] flex items-center justify-center bg-[#1f1612]/45 p-4 backdrop-blur-xs"
      @click.self="emit('close')"
    >
      <div
        class="w-full max-w-md overflow-hidden rounded-2xl border border-[#e8dfd6] bg-[#fffcfa] text-[#231915] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Edit Admin Profile"
      >
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-[#efe7de] px-6 py-4">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
              {{ locale === 'km' ? 'គណនីអ្នកគ្រប់គ្រង' : 'Admin Account' }}
            </span>
            <h2 class="mt-0.5 text-lg font-bold text-[#1f1612]">
              {{ locale === 'km' ? 'កែប្រែព័ត៌មានផ្ទាល់ខ្លួន' : 'Edit Profile' }}
            </h2>
          </div>
          <button
            type="button"
            class="grid h-8 w-8 place-items-center rounded-lg border border-[#e6ddd4] bg-white text-[#6d5b50] hover:bg-[#fff5ee] hover:text-[#c2410c] cursor-pointer"
            aria-label="Close"
            @click="emit('close')"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <!-- Body -->
        <form class="space-y-4 p-6" @submit.prevent="save">
          <!-- Avatar Picker -->
          <div class="flex items-center gap-4 rounded-xl border border-[#efe7de] bg-[#faf7f4] p-3.5">
            <div class="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#fed7aa] bg-[#ffedd5] text-[#9a3412] grid place-items-center font-bold text-base">
              <img v-if="avatarDraft" :src="avatarDraft" alt="Avatar" class="h-full w-full object-cover" />
              <span v-else>{{ initials }}</span>
            </div>
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="flex items-center gap-2">
                <label class="inline-flex items-center gap-1.5 rounded-lg border border-[#e2d7cc] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4a372c] hover:border-[#c2410c] hover:text-[#c2410c] cursor-pointer">
                  <Camera class="h-3.5 w-3.5" />
                  <span>{{ locale === 'km' ? 'ប្តូររូបភាព' : 'Upload photo' }}</span>
                  <input type="file" accept="image/*" class="sr-only" @change="handleAvatarFile" />
                </label>
                <button
                  v-if="avatarDraft"
                  type="button"
                  class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#b91c1c] hover:bg-[#fee2e2] cursor-pointer"
                  @click="avatarDraft = ''"
                >
                  <Trash2 class="h-3.5 w-3.5" />
                </button>
              </div>
              <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#7c695d]">
                <ShieldCheck class="h-3.5 w-3.5 text-[#c2410c]" />
                {{ role }}
              </span>
            </div>
          </div>

          <!-- Display Name -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold uppercase tracking-wider text-[#5a483d]">
              {{ locale === 'km' ? 'ឈ្មោះបង្ហាញ' : 'Display Name' }}
            </label>
            <div class="relative flex items-center">
              <User class="pointer-events-none absolute left-3 h-4 w-4 text-[#9a8679]" />
              <input
                v-model="displayName"
                type="text"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-9 pr-3 text-sm text-[#1f1612] focus:border-[#c2410c] focus:outline-none focus:ring-3 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <!-- Username -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold uppercase tracking-wider text-[#5a483d]">
              {{ locale === 'km' ? 'ឈ្មោះអ្នកប្រើប្រាស់' : 'Username' }}
            </label>
            <div class="relative flex items-center">
              <User class="pointer-events-none absolute left-3 h-4 w-4 text-[#9a8679]" />
              <input
                v-model="username"
                type="text"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-9 pr-3 text-sm text-[#1f1612] focus:border-[#c2410c] focus:outline-none focus:ring-3 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <!-- Email -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold uppercase tracking-wider text-[#5a483d]">
              {{ locale === 'km' ? 'អ៊ីមែល' : 'Email Address' }}
            </label>
            <div class="relative flex items-center">
              <Mail class="pointer-events-none absolute left-3 h-4 w-4 text-[#9a8679]" />
              <input
                v-model="email"
                type="email"
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-2.5 pl-9 pr-3 text-sm text-[#1f1612] focus:border-[#c2410c] focus:outline-none focus:ring-3 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <p
            v-if="savedMsg"
            class="flex items-center gap-2 rounded-xl border border-[#c7dec0] bg-[#edf6ea] px-3 py-2 text-xs font-semibold text-[#2f5a2d]"
          >
            <Check class="h-4 w-4" />
            {{ savedMsg }}
          </p>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-2.5 border-t border-[#efe7de] pt-4">
            <button
              type="button"
              class="rounded-xl border border-[#e2d7cc] bg-white px-4 py-2 text-xs font-semibold text-[#5a483d] hover:bg-[#faf5f0] cursor-pointer"
              @click="emit('close')"
            >
              {{ locale === 'km' ? 'បោះបង់' : 'Cancel' }}
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#c2410c] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#9a3412] disabled:opacity-60 cursor-pointer"
            >
              <Loader2 v-if="saving" class="h-3.5 w-3.5 animate-spin" />
              <span>{{ locale === 'km' ? 'រក្សាទុក' : 'Save Changes' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
