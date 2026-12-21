<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '../../api/authApi'

const route = useRoute()
const router = useRouter()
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
  return values.map(role => String(typeof role === 'object' ? role.name || role.authority || role.role : role)
    .toUpperCase().replace(/^ROLE_/, '').trim()).filter(Boolean)
}

function clearStoredSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

async function saveLogin(data) {
  const response = data?.data || data
  const user = response?.user || response
  const token = response?.token || response?.accessToken || response?.access_token
  if (!token) {
    throw new Error('The sign-in service returned no login token. Check the deployed API URL and try again.')
  }
  localStorage.setItem('token', token)
  let roles = normalizeRoles(user?.roles || user?.authorities || user?.role || response?.roles || response?.role)
  if (!roles.length && token) {
    try {
      const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
      roles = normalizeRoles(claims.role || claims.roles || claims.authorities)
    } catch { /* Login still succeeds; route guard can use profile fallback. */ }
  }
  let profile = null
  try {
    const { data: profileData } = await authApi.getProfile()
    profile = profileData?.user || profileData
    const profileRoles = normalizeRoles(profile?.roles || profile?.authorities || profile?.role)
    roles = [...new Set([...roles, ...profileRoles])]
  } catch { /* Keep the role data returned by login when profile lookup is unavailable. */ }
  const username = user?.username || user?.email || profile?.username || profile?.email
  if (username) localStorage.setItem('user', JSON.stringify({ ...user, ...profile, username, roles }))
  const roleNames = roles
  const home = roleNames.includes('ADMIN') ? '/admin/dashboard' : roleNames.includes('KITCHEN_STAFF') ? '/kitchen' : '/'
  const requested = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  const safeRequested = requested.startsWith('/') && !requested.startsWith('//')
  const allowed = safeRequested && (!requested.startsWith('/admin') || roleNames.includes('ADMIN'))
    && (!requested.startsWith('/kitchen') || roleNames.includes('KITCHEN_STAFF') || roleNames.includes('ADMIN'))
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
      type: 'standard', theme: 'outline', size: 'large', text: 'signin_with',
      shape: 'rectangular', width: Math.min(360, googleButton.value.clientWidth || 360),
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
  script.onerror = () => { errorMessage.value = 'Google sign in could not load. Please try again.' }
  document.head.appendChild(script)
})

async function handleSubmit() {
  errorMessage.value = ''
  clearStoredSession()
  loading.value = true

  try {
    const identifier = email.value.trim()
    const credentials = identifier.includes('@')
      ? { email: identifier, password: password.value }
      : { username: identifier, password: password.value }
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
  <main class="login-page">
    <section class="welcome-panel" aria-label="Restaurant Ordering System">
      <div class="welcome-grain"></div>
      <a class="brand" href="/" aria-label="Restaurant Ordering System home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <span>Restaurant <i>Ordering</i> System</span>
      </a>

      <div class="welcome-copy">
        <span class="eyebrow"><span></span> GUEST ACCESS</span>
        <h1>Your next meal<br />starts <em>right</em><br />here.</h1>
        <p>Sign in to browse the menu, check table availability, and continue your visit.</p>
      </div>

      <div class="table-art" aria-hidden="true">
        <div class="plate plate-outer"></div>
        <div class="plate plate-inner"></div>
        <div class="plate plate-center">
          <span class="art-leaf leaf-one"></span><span class="art-leaf leaf-two"></span>
          <span class="art-leaf leaf-three"></span><span class="art-leaf leaf-four"></span>
          <span class="art-tomato tomato-one"></span><span class="art-tomato tomato-two"></span>
          <span class="art-herb"></span>
        </div>
        <span class="sparkle sparkle-one">✳</span><span class="sparkle sparkle-two">✳</span>
        <span class="art-caption">MADE WITH CARE · SERVED WITH JOY</span>
      </div>

      <div class="welcome-footer"><span>MENU</span><b>·</b><span>TABLES</span><b>·</b><span>YOUR RESTAURANT</span></div>
    </section>

    <section class="form-panel">
      <a class="mobile-brand brand" href="/" aria-label="Restaurant Ordering System home">
        <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span>Restaurant <i>Ordering</i> System</span>
      </a>
      <div class="form-content">
        <div class="form-heading">
          <span class="form-kicker">GUEST ACCOUNT</span>
          <h2>Welcome back<span>.</span></h2>
          <p>Sign in to continue to the restaurant.</p>
        </div>

        <form @submit.prevent="handleSubmit">
          <label class="field-label" for="email">Username or email</label>
          <div class="input-wrap">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3" stroke="currentColor" stroke-width="1.6"/><path d="m5 7 7 5.5L19 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <input class="form-control" id="email" v-model.trim="email" type="text" autocomplete="username" placeholder="your username or email" required />
          </div>

          <div class="password-label-row">
            <label class="field-label" for="password">Password</label>
            <RouterLink class="forgot-link" to="/forgot-password">Forgot password?</RouterLink>
          </div>
          <div class="input-wrap">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <input class="form-control" id="password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Enter your password" required />
            <button class="visibility-button" type="button" :aria-label="showPassword ? 'Hide password' : 'Show password'" @click="showPassword = !showPassword">
              <svg v-if="!showPassword" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 12s3.2-6 9.2-6 9.2 6 9.2 6-3.2 6-9.2 6-9.2-6-9.2-6Z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.6"/></svg>
              <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 3 18 18M10.6 6.2A9.5 9.5 0 0 1 12 6c6 0 9.2 6 9.2 6a15 15 0 0 1-2.8 3.4M6.2 6.3C3.9 8 2.8 12 2.8 12s3.2 6 9.2 6c1.1 0 2.1-.2 3-.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </button>
          </div>

          <label class="remember-row"><input v-model="rememberMe" type="checkbox" /><span class="custom-check"><svg viewBox="0 0 12 10" fill="none"><path d="m1.5 5 3 3 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>Keep me signed in</span></label>
          <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
          <button class="submit-button btn btn-primary" type="submit" :disabled="loading">
            <span>{{ loading ? 'Signing you in…' : 'Sign in' }}</span>
            <svg v-if="!loading" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span v-else class="spinner" aria-hidden="true"></span>
          </button>
        </form>

        <div v-if="googleClientId" class="google-signin" ref="googleButton" aria-label="Sign in with Google"></div>
        <p v-else class="google-config-note">Google sign in is not configured.</p>

        <div class="signup-prompt">New guest? <a href="/register">Create an account <span aria-hidden="true">↗</span></a></div>
        <div class="form-note"><span></span> Your next meal is just a few steps away.</div>
      </div>
      <footer class="panel-footer"><span>Restaurant Ordering System</span><a href="#help">Need a hand?</a></footer>
    </section>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

:root { font-family: 'DM Sans', sans-serif; color: #25271f; font-synthesis: none; }
* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; }
button, input { font: inherit; }
.login-page { min-height: 100vh; display: grid; grid-template-columns: minmax(420px, 1fr) minmax(480px, 0.92fr); background: #fffefa; }
.google-signin { display: flex; justify-content: center; min-height: 40px; margin-top: 18px; }
.google-config-note { margin: 18px 0 0; color: #74776f; text-align: center; font-size: 12px; }
.welcome-panel { position: relative; overflow: hidden; min-height: 100vh; padding: 38px clamp(36px, 6vw, 90px) 30px; color: #fffdf4; background: #273b2e; display: flex; flex-direction: column; }
.welcome-grain { position: absolute; inset: 0; opacity: .12; pointer-events: none; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.3'/%3E%3C/svg%3E"); }
.brand { display: inline-flex; align-items: center; gap: 11px; width: fit-content; color: inherit; text-decoration: none; position: relative; z-index: 1; font-family: 'DM Sans', sans-serif; font-size: 18px; font-weight: 700; letter-spacing: -.5px; }
.brand i { color: #3677bd; font-style: normal; font-weight: 700; }
.brand-mark { display: grid; place-items: center; width: 38px; height: 38px; border: 1px solid #b8d2f0; border-radius: 10px; color: #1c5b9d; background: #fff; }
.brand-mark svg { width: 24px; height: 24px; }
.welcome-copy { position: relative; z-index: 1; margin-top: clamp(50px, 9vh, 100px); max-width: 460px; }
.eyebrow, .form-kicker { font-size: 10px; font-weight: 700; letter-spacing: 2.3px; }
.eyebrow { color: #3677bd; display: flex; align-items: center; gap: 10px; }
.eyebrow span { width: 20px; height: 2px; background: #3677bd; }
.welcome-copy h1 { margin: 24px 0 16px; font: 700 clamp(43px, 5.2vw, 70px)/1.08 'DM Sans', sans-serif; letter-spacing: -2.6px; }
.welcome-copy h1 em { color: #3377bd; font-style: normal; font-weight: 700; }
.welcome-copy p { margin: 0; color: #5d6e83; font-size: 14px; line-height: 1.8; max-width: 340px; }
.table-art { position: absolute; left: 50%; bottom: 6%; width: min(58%, 360px); aspect-ratio: 1; transform: translateX(-50%); }
.plate { position: absolute; border-radius: 50%; left: 50%; top: 50%; transform: translate(-50%,-50%); }
.plate-outer { width: 100%; height: 100%; background: #e2d8c4; box-shadow: 0 18px 45px #0c1911a6, inset 0 0 0 13px #d8ceb9, inset 0 0 0 15px #c2b79f; }
.plate-inner { width: 73%; height: 73%; background: #f6f0e3; box-shadow: inset 0 0 0 2px #e4dccd; }
.plate-center { width: 62%; height: 62%; overflow: hidden; background: #e5dcc6; box-shadow: inset 0 0 0 8px #f3ecdc; }
.art-leaf { position: absolute; width: 31%; height: 19%; background: #47684a; border-radius: 100% 5% 100% 5%; box-shadow: inset -5px -3px 0 #39583d; }
.leaf-one { left: 20%; top: 32%; transform: rotate(-27deg); }.leaf-two { left: 47%; top: 26%; transform: rotate(28deg) scaleX(-1); background:#62805a; }.leaf-three { left: 28%; top: 54%; transform: rotate(16deg); background:#63805a; }.leaf-four { left: 52%; top: 52%; transform: rotate(-34deg) scaleX(-1); }
.art-tomato { position: absolute; width: 19%; height: 19%; border-radius: 50%; background: #c76c48; box-shadow: inset -5px -4px 0 #ad5538, inset 3px 3px 0 #d77a54; }
.tomato-one { left: 39%; top: 39%; }.tomato-two { left: 59%; top: 42%; width: 13%; height: 13%; background:#d18a59; }
.art-herb { position: absolute; left: 43%; top: 57%; width: 16%; height: 4%; border-radius: 50%; background: #b88d51; transform: rotate(-28deg); }
.sparkle { position: absolute; color: #d1a975; font-size: 20px; }.sparkle-one { top: 10%; right: 4%; }.sparkle-two { left: 2%; bottom: 22%; font-size: 14px; }
.art-caption { position: absolute; bottom: -27px; width: 100%; text-align: center; color: #c1b9a3; font-size: 8px; letter-spacing: 2.6px; }
.welcome-footer { position: relative; z-index: 1; margin-top: auto; display: flex; gap: 12px; align-items: center; color: #63768c; font-size: 8px; letter-spacing: 1.3px; white-space: nowrap; }
.welcome-footer b { color: #3377bd; font-size: 12px; }
.form-panel { position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; padding: 64px clamp(40px, 8vw, 126px) 82px; background: #fffefa; }
.form-content { position: relative; z-index: 1; width: 100%; max-width: 400px; margin: 0 auto; }
.form-heading { margin-bottom: 38px; }
.form-kicker { color: #3677bd; }
.form-heading h2 { margin: 13px 0 8px; color: #1e3048; font: 700 clamp(32px, 3vw, 39px)/1.2 'DM Sans', sans-serif; letter-spacing: -.8px; }
.form-heading h2 span { color: #3377bd; }
.form-heading p { color: #898a82; margin: 0; font-size: 13px; }
.field-label { display: block; margin: 0 0 9px; color: #40433b; font-size: 12px; font-weight: 600; }
.input-wrap { height: 52px; margin-bottom: 23px; display: flex; align-items: center; gap: 12px; border: 1px solid #d6e0eb; border-radius: 8px; padding: 0 15px; background: #fff; transition: border-color .18s, box-shadow .18s; }
.input-wrap:focus-within { border-color: #4386c5; box-shadow: 0 0 0 3px #4386c51a; }
.field-icon { width: 18px; height: 18px; flex: 0 0 auto; color: #999a8f; }
.input-wrap input { width: 100%; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; color: #30332c; background: transparent; font-size: 13px; }
.input-wrap input::placeholder { color: #b5b5ad; }
.role-wrap select { width: 100%; height: 100%; border: 0; outline: 0; color: #30332c; background: transparent; font-size: 13px; cursor: pointer; }
.password-label-row { display: flex; justify-content: space-between; align-items: baseline; }
.forgot-link, .signup-prompt a, .panel-footer a { color: #286cab; text-decoration: none; }
.forgot-link { font-size: 11px; font-weight: 600; margin-bottom: 9px; }
.forgot-link:hover, .signup-prompt a:hover, .panel-footer a:hover { color: #194f87; text-decoration: underline; }
.visibility-button { border: 0; padding: 4px; display: grid; place-items: center; color: #999a8f; cursor: pointer; background: transparent; }
.visibility-button svg { width: 18px; height: 18px; }
.remember-row { width: fit-content; margin: -1px 0 28px; display: flex; align-items: center; gap: 9px; color: #77796f; font-size: 12px; cursor: pointer; }
.remember-row input { position: absolute; opacity: 0; }
.custom-check { width: 16px; height: 16px; display: grid; place-items: center; border: 1px solid #d8d8cf; border-radius: 4px; color: white; background: white; transition: .15s; }
.custom-check svg { width: 10px; height: 9px; opacity: 0; }
.remember-row input:checked + .custom-check { border-color: #3377bd; background: #3377bd; }
.remember-row input:checked + .custom-check svg { opacity: 1; }
.remember-row input:focus-visible + .custom-check { outline: 3px solid #76896a44; }
.submit-button { width: 100%; min-height: 52px; padding: 0 19px; border: 0; border-radius: 8px; display: flex; justify-content: center; align-items: center; gap: 11px; color: #fff; background: #2467a9; font-size: 13px; font-weight: 600; cursor: pointer; transition: background .18s, transform .18s; }
.submit-button svg { width: 17px; height: 17px; transition: transform .18s; }
.submit-button:hover:not(:disabled) { background: #194f87; transform: translateY(-1px); }.submit-button:hover:not(:disabled) svg { transform: translateX(3px); }.submit-button:disabled { opacity: .72; cursor: wait; }
.spinner { width: 16px; height: 16px; border: 2px solid #ffffff66; border-top-color: white; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-message { margin: -15px 0 15px; color: #a14032; font-size: 12px; line-height: 1.5; }
.signup-prompt { margin-top: 27px; text-align: center; color: #898a82; font-size: 12px; }.signup-prompt a { margin-left: 3px; font-weight: 600; }
.form-note { margin-top: 48px; display: flex; align-items: center; justify-content: center; gap: 9px; color: #8593a2; font-family: 'DM Sans', sans-serif; font-size: 11px; }.form-note span { width: 6px; height: 6px; border-radius: 50%; background: #4b91d1; }
.panel-footer { position: absolute; left: clamp(40px, 8vw, 126px); right: clamp(40px, 8vw, 126px); bottom: 27px; display: flex; justify-content: space-between; color: #a3a398; font-size: 10px; }.panel-footer a { color: #777b6e; }
.mobile-brand { display: none; }
@media (min-width: 1450px) { .table-art { bottom: 8%; } }
@media (max-height: 780px) and (min-width: 901px) { .welcome-copy { margin-top: 6vh; }.table-art { width: min(52%, 300px); bottom: 5%; }.form-content { transform: translateY(-5px); }.form-note { margin-top: 32px; } }
@media (max-width: 900px) { .login-page { grid-template-columns: minmax(300px, .85fr) minmax(390px, 1fr); }.welcome-panel { padding-inline: 35px; }.welcome-copy h1 { font-size: clamp(42px, 6vw, 58px); }.table-art { width: 64%; bottom: 7%; }.welcome-footer { gap: 8px; font-size: 7px; }.form-panel { padding-inline: 44px; }.panel-footer { left: 44px; right: 44px; } }
@media (max-width: 760px) { .login-page { display: block; min-height: 100vh; }.welcome-panel { display: none; }.form-panel { min-height: 100vh; justify-content: flex-start; padding: 28px 25px 76px; }.mobile-brand { display: inline-flex; margin: 0 auto 72px; color: #203853; }.mobile-brand .brand-mark { border-color: #b8d2f0; }.form-content { max-width: 410px; }.form-heading { margin-bottom: 32px; }.form-heading h2 { font-size: 34px; }.panel-footer { left: 25px; right: 25px; bottom: 22px; }.form-note { margin-top: 43px; } }
@media (max-width: 380px) { .form-panel { padding-inline: 20px; }.mobile-brand { margin-bottom: 56px; }.form-heading h2 { font-size: 31px; }.panel-footer { left: 20px; right: 20px; } }
</style>
