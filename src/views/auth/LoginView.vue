<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChefHat,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-vue-next'
import heroDishImg from '../../assets/hero-dish.webp'
import LanguageSwitcher from '../../components/common/LanguageSwitcher.vue'
import { authApi } from '../../api/authApi'
import { clearAuthToken, setAuthToken } from '../../api/tokenStorage'
import { useI18n } from '../../stores/i18n'

const route = useRoute()
const router = useRouter()
const { t, tr } = useI18n()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(true)
const loading = ref(false)
const errorMessage = ref('')
const googleButton = ref(null)
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

function normalizeRoles(value) {
  const values = Array.isArray(value) ? value : value ? [value] : []
  return values
    .map((role) =>
      String(typeof role === 'object' ? role.name || role.authority || role.role : role)
        .toUpperCase()
        .replace(/^ROLE_/, '')
        .trim()
    )
    .filter(Boolean)
}

function clearStoredSession() {
  clearAuthToken()
  localStorage.removeItem('user')
}

async function saveLogin(data) {
  const response = data?.data || data
  const user = response?.user || response
  const token = response?.token || response?.accessToken || response?.access_token
  if (!token) {
    throw new Error('The sign-in service returned no login token. Check the deployed API URL and try again.')
  }
  setAuthToken(token, rememberMe.value)
  let roles = normalizeRoles(user?.roles || user?.authorities || user?.role || response?.roles || response?.role)
  if (!roles.length && token) {
    try {
      const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
      roles = normalizeRoles(claims.role || claims.roles || claims.authorities)
    } catch {
      /* Login still succeeds; route guard can use profile fallback. */
    }
  }
  let profile = null
  try {
    const { data: profileData } = await authApi.getProfile()
    profile = profileData?.user || profileData
    const profileRoles = normalizeRoles(profile?.roles || profile?.authorities || profile?.role)
    roles = [...new Set([...roles, ...profileRoles])]
  } catch (error) {
    if (error.response?.status === 401) throw error
    /* Keep the role data returned by login when profile lookup is unavailable. */
  }
  const username = user?.username || user?.email || profile?.username || profile?.email
  if (username) localStorage.setItem('user', JSON.stringify({ ...user, ...profile, username, roles }))
  const roleNames = roles
  const home = roleNames.includes('ADMIN')
    ? '/admin/dashboard'
    : roleNames.includes('KITCHEN_STAFF')
      ? '/kitchen'
      : roleNames.includes('CASHIER')
        ? '/cashier'
        : roleNames.includes('WAITER')
          ? '/waiter/dashboard'
          : roleNames.includes('PUBLIC_USER')
            ? '/orders'
            : '/'
  const requested = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  const safeRequested = requested.startsWith('/') && !requested.startsWith('//')
  const allowed =
    safeRequested &&
    (!requested.startsWith('/admin') || roleNames.includes('ADMIN')) &&
    (!requested.startsWith('/kitchen') || roleNames.includes('KITCHEN_STAFF') || roleNames.includes('ADMIN'))
  const destination = allowed && requested !== '/' ? requested : home
  router.replace(destination)
}

async function handleGoogleCredential(response) {
  errorMessage.value = ''
  clearStoredSession()
  loading.value = true
  try {
    const { data } = await authApi.googleLogin(response.credential)
    await saveLogin(data)
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Google sign in failed. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (!googleClientId) return
  const renderGoogleButton = () => {
    if (!window.google?.accounts?.id || !googleButton.value) return
    window.google.accounts.id.initialize({ client_id: googleClientId, callback: handleGoogleCredential })
    window.google.accounts.id.renderButton(googleButton.value, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'rectangular',
      width: Math.min(380, googleButton.value.clientWidth || 380),
    })
  }
  if (window.google?.accounts?.id) {
    renderGoogleButton()
    return
  }
  const script = document.createElement('script')
  script.src = 'https://accounts.google.com/gsi/client'
  script.async = true
  script.defer = true
  script.onload = renderGoogleButton
  script.onerror = () => {
    errorMessage.value = 'Google sign in could not load. Please try again.'
  }
  document.head.appendChild(script)
})

async function handleSubmit() {
  errorMessage.value = ''
  clearStoredSession()
  loading.value = true
  try {
    const identifier = email.value.trim()
    const credentials = identifier.includes('@')
      ? { email: identifier, password: password.value, rememberMe: rememberMe.value }
      : { username: identifier, password: password.value, rememberMe: rememberMe.value }
    const { data } = await authApi.login(credentials)
    await saveLogin(data)
  } catch (error) {
    if (error.message?.includes('returned no login token')) {
      errorMessage.value = error.message
    } else if (!error.response) {
      errorMessage.value = 'We couldn’t reach the sign-in service. Check that the server is running and try again.'
    } else if (error.response.status === 502 || error.response.status === 503 || error.response.status === 504) {
      errorMessage.value = 'The sign-in service is unavailable. Start or restore the API server, then try again.'
    } else {
      errorMessage.value = error.response.data?.message
        || `Sign in failed (request failed: ${error.response.status}). Check your details and try again.`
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
      <!-- Ambient burnt orange glows -->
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
          Staff access
        </span>

        <h1 class="font-display text-4xl xl:text-[50px] font-bold leading-[1.12] tracking-[-0.025em] text-white">
          {{ t('auth.loginHeroTitle1') }}<br />
          {{ t('auth.loginHeroTitle2') }} <span class="text-[#fb923c]">{{ t('auth.loginHeroHighlight') }}</span>
        </h1>

        <p class="text-[15px] leading-relaxed text-[#d6c5ba] max-w-md">
          {{ t('auth.loginHeroDesc') }}
        </p>

        <!-- Dish Preview Card -->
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
              <span class="rounded-md bg-white/10 px-2 py-0.5">{{ t('auth.heroFeature2') }}</span>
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
      <!-- Top Bar: Back Home + Language Switcher -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <RouterLink
            to="/"
            class="inline-flex items-center gap-2 rounded-xl border border-[#e5ddd4] bg-white px-3.5 py-2 text-xs font-semibold !text-[#4a372c] shadow-xs transition-all hover:border-[#c2410c]/40 hover:bg-[#fff7f2] hover:!text-[#9a3412]"
          >
            <ArrowLeft class="h-3.5 w-3.5" />
            <span>{{ t('auth.backHome') }}</span>
          </RouterLink>
        </div>

        <LanguageSwitcher />
      </div>

      <!-- Main Form Content -->
      <div class="mx-auto w-full max-w-[410px] py-8">
        <div class="mb-7 space-y-2">
          <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2410c]">
            <Sparkles class="h-3.5 w-3.5" />
            Restaurant staff
          </span>
          <h2 class="font-display text-3xl sm:text-4xl font-bold text-[#1f1612]">
            {{ t('auth.welcomeBack') }}<span class="text-[#c2410c]">.</span>
          </h2>
          <p class="text-sm text-[#786a61]">
            {{ t('auth.signInSubtitle') }}
          </p>
        </div>

        <form class="space-y-4" @submit.prevent="handleSubmit">
          <!-- Username / Email -->
          <div class="space-y-1.5">
            <label for="email" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
              {{ t('auth.usernameOrEmail') }}
            </label>
            <div class="relative flex items-center">
              <Mail class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
              <input
                id="email"
                v-model.trim="email"
                type="text"
                autocomplete="username"
                :placeholder="t('auth.usernamePlaceholder')"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-3 pl-10 pr-4 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
              />
            </div>
          </div>

          <!-- Password -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <label for="password" class="block text-xs font-bold uppercase tracking-wider text-[#4a372c]">
                {{ t('auth.password') }}
              </label>
              <RouterLink
                to="/forgot-password"
                class="text-xs font-semibold !text-[#c2410c] hover:!text-[#9a3412] hover:underline"
              >
                {{ t('auth.forgotPassword') }}
              </RouterLink>
            </div>
            <div class="relative flex items-center">
              <Lock class="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9a8679]" />
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                :placeholder="t('auth.passwordPlaceholder')"
                required
                class="w-full rounded-xl border border-[#e3dad0] bg-white py-3 pl-10 pr-11 text-sm text-[#231915] placeholder:text-[#b2a297] transition-all focus:border-[#c2410c] focus:outline-none focus:ring-4 focus:ring-[#c2410c]/15"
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

          <!-- Keep me signed in -->
          <label class="inline-flex items-center gap-2.5 text-xs font-medium text-[#6e5d52] cursor-pointer select-none pt-0.5">
            <input
              v-model="rememberMe"
              type="checkbox"
              class="h-4 w-4 cursor-pointer rounded border-[#d6c9bc] accent-[#c2410c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30"
            />
            <span>{{ t('auth.keepSignedIn') }}</span>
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
            <span>{{ loading ? t('auth.signingInBtn') : t('auth.signInBtn') }}</span>
            <ArrowRight v-if="!loading" class="h-4 w-4" />
          </button>
        </form>

        <div class="mt-5 text-center text-xs text-[#736358]">
          {{ t('auth.newGuest') }}
          <RouterLink
            to="/register"
            class="ml-1 inline-flex items-center gap-0.5 font-bold !text-[#c2410c] hover:!text-[#9a3412] hover:underline"
          >
            {{ t('auth.createAccountLink') }}
            <ArrowUpRight class="h-3.5 w-3.5" />
          </RouterLink>
        </div>

        <!-- Google Sign In -->
        <div v-if="googleClientId" class="mt-5">
          <div class="relative flex items-center justify-center my-4">
            <span class="h-px w-full bg-[#e6ddd4]" />
            <span class="bg-[#faf8f5] px-3 text-[11px] font-medium text-[#8a796e] whitespace-nowrap">
              {{ t('auth.orContinueWith') }}
            </span>
            <span class="h-px w-full bg-[#e6ddd4]" />
          </div>
          <div ref="googleButton" class="flex justify-center min-h-[42px]" aria-label="Sign in with Google" />
        </div>
        <p v-else class="mt-4 text-center text-xs text-[#8e7d72]">
          {{ t('auth.googleNotConfigured') }}
        </p>

        <div class="mt-7 flex items-center justify-center gap-2 text-[11px] font-medium text-[#8e7d72]">
          <span class="h-1.5 w-1.5 rounded-full bg-[#ea580c]" />
          <span>{{ t('auth.nextMealNote') }}</span>
        </div>
      </div>

      <!-- Bottom Footer -->
      <footer class="flex items-center justify-between border-t border-[#ece4db] pt-4 text-[11px] text-[#8d7c71]">
        <span>{{ t('auth.brandName') }}</span>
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
