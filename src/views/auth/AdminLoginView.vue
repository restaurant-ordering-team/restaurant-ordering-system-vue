<script setup>
import { ref } from 'vue'
import { authApi } from '../../api/authApi'

const username = ref('admin')
const password = ref('admin')
const showPassword = ref(false)
const rememberMe = ref(true)
const loading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  loading.value = true
  try {
    const { data } = await authApi.login({ username: username.value.trim(), password: password.value })
    const payload = data?.data || data
    const token = payload?.token || payload?.accessToken || payload?.access_token
    if (token) localStorage.setItem('token', token)
    if (payload?.user) localStorage.setItem('user', JSON.stringify(payload.user))
    window.location.href = '/admin'
  } catch (error) {
    if (!error.response && import.meta.env.DEV && username.value.trim() === 'admin' && password.value === 'admin') {
      localStorage.setItem('token', 'demo-admin-session')
      localStorage.setItem('user', JSON.stringify({ name: 'Administrator', username: 'admin', role: 'admin' }))
      window.location.href = '/admin'
      return
    }
    errorMessage.value = error.response?.data?.message || 'Unable to sign in. Check your username and password.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="admin-login">
    <section class="story-panel">
      <div class="food-art" role="img" aria-label="Illustrated overhead view of a restaurant table with pizza and autumn leaves">
        <svg viewBox="0 0 420 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="420" height="620" fill="#f3e6cf"/><path d="M-30 20 260 0M-20 53 280 0M-12 88 300 0M0 120 320 0M-10 154 350 0M0 190 385 0M15 220 420 0M75 245 420 35M130 250 420 90" stroke="#e8d9c3" stroke-width="3"/>
          <g fill="#e8782d"><path d="M40 38c35 1 43 27 21 49-14 13-29 25-40 40C5 93 9 56 40 38Z"/><path d="M280 7c35 0 47 23 28 44-11 11-23 20-34 36-15-25-14-58 6-80Z"/><path d="M380 205c27-3 39 15 26 36-9 12-18 21-26 34-14-23-14-51 0-70Z"/></g>
          <g fill="#e5a03e"><path d="M117 83c30-16 53 0 42 24-8 15-17 28-23 45-21-14-32-43-19-69Z"/><path d="M330 114c25-12 44 3 34 23-8 13-15 24-20 38-18-13-27-39-14-61Z"/></g>
          <g transform="rotate(-14 210 300)"><circle cx="210" cy="300" r="148" fill="#34302b"/><circle cx="210" cy="300" r="132" fill="#e6c896"/><circle cx="210" cy="300" r="120" fill="#d99b48"/><circle cx="210" cy="300" r="112" fill="#f3d48f"/><g fill="#d85238"><circle cx="157" cy="242" r="18"/><circle cx="249" cy="220" r="15"/><circle cx="283" cy="298" r="17"/><circle cx="182" cy="346" r="16"/><circle cx="245" cy="373" r="14"/></g><g fill="#f7efe0"><circle cx="190" cy="211" r="11"/><circle cx="231" cy="277" r="12"/><circle cx="134" cy="304" r="10"/><circle cx="222" cy="331" r="11"/><circle cx="293" cy="246" r="9"/></g><g fill="#63834b"><path d="M131 267q18-32 37-4-22 5-37 4ZM203 238q26-28 39 1-20 1-39-1ZM262 340q27-24 37 7-20-6-37-7ZM148 367q27-26 39 2-19 2-39-2Z"/><path d="M168 280q25-23 35 4-19-7-35-4ZM259 263q28-19 33 10-19-10-33-10Z"/></g></g>
          <g transform="rotate(-18 358 74)"><rect x="297" y="16" width="142" height="116" rx="16" fill="#27231e"/><rect x="306" y="24" width="124" height="98" rx="12" fill="#e8bc7c"/><path d="M317 49q37-34 69 0t37 0v43q-32-34-65 0t-41 0Z" fill="#ef7945"/><g fill="#5e854b"><circle cx="328" cy="57" r="4"/><circle cx="374" cy="86" r="5"/><circle cx="410" cy="52" r="4"/></g></g>
          <circle cx="60" cy="225" r="39" fill="#342d25"/><circle cx="60" cy="225" r="31" fill="#d9853d"/><circle cx="60" cy="225" r="24" fill="#57784a"/><path d="M60 204q-12 13 0 30 12-17 0-30Zm0 30q-16-15-20 0 12 10 20 0Zm0 0q16-15 20 0-12 10-20 0Z" fill="#a8b76b"/>
        </svg>
      </div>
      <svg class="wave-cut" viewBox="0 0 420 620" preserveAspectRatio="none" aria-hidden="true"><path d="M0 365C55 330 88 363 132 383c54 25 98-3 148-23 50-20 84 18 140 13v247H0Z" fill="#000"/></svg>
      <a class="wordmark" href="/" aria-label="Restaurant home">◉ <span>Kitchen</span></a>
      <div class="story-copy">
        <h1>Restaurant<br />management<br />reimagined</h1>
        <p>one platform for menus, tables, billing,<br class="desktop-break" /> staff and everything in between.</p>
      </div>
    </section>

    <section class="login-panel">
      <a class="home-link" href="/" aria-label="Back to restaurant home"><span aria-hidden="true">←</span> Back to home</a>
      <div class="login-card">
        <div class="modern-form">
          <header class="modern-heading">
            <span class="modern-kicker">ADMIN ACCOUNT</span>
            <h1>Admin Login<span>.</span></h1>
            <p>Enter your username and password to login.</p>
            <div class="demo-credentials"><span>Username: <strong>admin</strong></span><span>Password: <strong>admin</strong></span></div>
          </header>
          <form @submit.prevent="handleSubmit">
            <label class="modern-label" for="staff-username">Username</label>
            <div class="modern-input-wrap">
              <svg class="modern-field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.5" stroke="currentColor" stroke-width="1.6"/><path d="M5 20c.5-3.4 3.2-5.5 7-5.5s6.5 2.1 7 5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
              <input id="staff-username" v-model.trim="username" autocomplete="username" placeholder="your username" required />
            </div>
            <div class="modern-password-heading"><label class="modern-label" for="staff-password">Password</label><a href="#forgot-password">Forgot password?</a></div>
            <div class="modern-input-wrap">
              <svg class="modern-field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
              <input id="staff-password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Enter your password" required />
              <button class="modern-visibility" type="button" :aria-label="showPassword ? 'Hide password' : 'Show password'" @click="showPassword = !showPassword"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 12s3.2-6 9.2-6 9.2 6 9.2 6-3.2 6-9.2 6-9.2-6-9.2-6Z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.6"/></svg></button>
            </div>
            <label class="modern-remember"><input v-model="rememberMe" type="checkbox" /><span class="modern-check" aria-hidden="true">✓</span><span>Keep me signed in</span></label>
            <p v-if="errorMessage" class="modern-error" role="alert">{{ errorMessage }}</p>
            <button class="modern-submit" type="submit" :disabled="loading"><span>{{ loading ? 'Signing you in...' : 'Sign in' }}</span><svg v-if="!loading" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span v-else class="modern-spinner" aria-hidden="true"></span></button>
          </form>
          <div class="modern-signup">New restaurant? <a href="/register">Create an account <span aria-hidden="true">↗</span></a></div>
          <div class="modern-note"><span></span>Your restaurant is just a few steps away.</div>
        </div>
        <header class="card-header">
          <div><h2>Admin Login</h2><p>Enter your username and password to login</p></div>
          <div class="chef-logo" aria-label="Kitchen logo"><span>♨</span><b>Kitchen</b></div>
        </header>
        <form @submit.prevent="handleSubmit">
          <label for="admin-username">Username</label>
          <input id="admin-username" v-model.trim="username" autocomplete="username" placeholder="your username" required />

          <div class="password-heading"><label for="admin-password">Password</label><a href="#forgot-password">Forgot password ?</a></div>
          <input id="admin-password" v-model="password" type="password" autocomplete="current-password" placeholder="your password" required />
          <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
          <button type="submit" :disabled="loading">{{ loading ? 'Logging in…' : 'Login' }}</button>
        </form>
        <footer><p>New restaurant? <a href="/register">Create account</a></p>
          <div class="socials" aria-label="Social links"><a href="#telegram" aria-label="Telegram">➤</a><a href="#google" aria-label="Google">G</a><a href="#facebook" aria-label="Facebook">f</a></div>
        </footer>
      </div>
    </section>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
.admin-login, .admin-login * { box-sizing: border-box; }
.admin-login { display: flex; width: 100%; min-height: 100vh; padding: 0; overflow-x: hidden; background: #1e1e1e; color: #111; font-family: 'DM Sans', sans-serif; }
.story-panel, .login-panel { position: relative; min-height: 100vh; overflow: hidden; }
.story-panel { flex: 0 1 35%; width: 35%; min-width: 340px; max-width: 480px; background: #000; color: #fff; }
.food-art { position: absolute; inset: 0; overflow: hidden; background: #f3e6cf; }
.food-art svg { width: 100%; height: 100%; display: block; }
.wave-cut { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.story-panel > .wordmark { display: none; }
.story-copy { position: absolute; z-index: 1; left: clamp(24px, 9%, 42px); right: 24px; bottom: clamp(34px, 7%, 58px); }
.story-copy h1 { margin: 0 0 12px; font: 700 clamp(30px, 2.4vw, 38px)/1.04 'DM Sans', sans-serif; letter-spacing: -.8px; }
.story-copy p { max-width: 340px; margin: 0; color: #eee; font-size: 15px; line-height: 1.5; }
.login-panel { display: flex; flex: 1 1 auto; min-width: 0; align-items: center; justify-content: center; padding: 32px; background: #f1f1f7; }
.home-link { position: absolute; top: 28px; left: 32px; display: inline-flex; align-items: center; gap: 10px; padding: 9px 16px 9px 10px; border: 1px solid #e3e9ef; border-radius: 999px; color: #43556b; background: #ffffffd9; box-shadow: 0 2px 8px #21344e0a; text-decoration: none; font-size: 13px; font-weight: 600; transition: background .18s, border-color .18s, box-shadow .18s, transform .18s; }
.home-link:hover { border-color: #c7d9ea; color: #1e5f9c; background: #fff; box-shadow: 0 5px 16px #21344e12; transform: translateY(-1px); }
.home-link span { width: 27px; height: 27px; display: grid; place-items: center; border-radius: 50%; color: #286eae; background: #edf5fc; font-size: 0; line-height: 1; }.home-link span::before { content: '\2190'; font-size: 16px; }
.login-card { width: min(420px, 100%); padding: 28px 32px; border-radius: 22px; background: #fff; box-shadow: 0 5px 18px #0002, 0 2px 5px #0002; }
.card-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 22px; }
.card-header > div:first-child { min-width: 0; }
.card-header h2 { margin: 0; color: #171717; font: 700 1.85rem/1.15 'Playfair Display', Georgia, serif; white-space: nowrap; }
.card-header p { margin: 5px 0 0 2px; color: #777; font: .82rem/1.4 Georgia, serif; }
.chef-logo { width: 60px; height: 60px; flex: 0 0 60px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1.5px solid #f33; border-top-color: #ffd500; border-radius: 50%; text-align: center; }
.chef-logo span { display: block; width: 28px; height: 17px; margin-bottom: 2px; border-bottom: 2px solid #222; border-radius: 0 0 4px 4px; font-size: 0; background: radial-gradient(circle at 25% 65%, #fff 0 5px, #222 5.5px 6px, transparent 6.5px), radial-gradient(circle at 50% 35%, #fff 0 7px, #222 7.5px 8px, transparent 8.5px), radial-gradient(circle at 75% 65%, #fff 0 5px, #222 5.5px 6px, transparent 6.5px); }
.chef-logo b { color: #e22; font: 700 9px Georgia,serif; }
.login-card form label { display: block; margin: 0 2px 6px; font-size: 12px; }
.login-card input { display: block; width: 100%; height: 42px; padding: 0 14px; border: 1px solid #d3ccd0; border-radius: 10px; outline: none; font: 13px 'DM Sans', sans-serif; }
.login-card input:focus { border-color: #1688f8; box-shadow: 0 0 0 3px #1688f822; }
.login-card input::placeholder { color: #999; }
.password-heading { display: flex; align-items: baseline; justify-content: space-between; margin-top: 17px; }.password-heading label { margin-bottom: 6px !important; }.password-heading a, .login-card footer a { color: #f04444; text-decoration: none; }.password-heading a { font-size: 11px; }
.login-card button { width: 100%; height: 42px; margin-top: 20px; border: 0; border-radius: 8px; background: #0787f9; color: white; font-size: 14px; font-weight: 700; cursor: pointer; }.login-card button:hover { background: #0075de; }.login-card button:disabled { opacity: .65; cursor: wait; }
.error-message { color: #b42318; font-size: 12px; margin: 10px 0 -10px; }
.login-card footer { margin-top: 18px; text-align: center; }.login-card footer p { margin: 0 0 8px; color: #888; font-size: 11px; }.socials { display: flex; justify-content: center; gap: 12px; }.socials a { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; color: white; background: #239dd5; font-size: 14px; font-weight: 700; text-decoration: none; }.socials a:first-child { font-size: 0; }.socials a:first-child::before { content: '\27A4'; font-size: 14px; }.socials a:nth-child(2) { background: white; color: #4285f4; font: 700 18px Arial; }.socials a:nth-child(3) { background: #2678e8; font: 700 17px Arial; }
@media (max-width: 800px) {
  .admin-login { display: block; padding: 0; background: #f1f1f7; }
  .story-panel { width: 100%; min-width: 0; max-width: none; min-height: 300px; height: 38vh; max-height: 390px; }
  .story-copy { left: 28px; right: 24px; bottom: 28px; }
  .story-copy h1 { font-size: clamp(28px, 7vw, 36px); }
  .story-copy p { font-size: 13px; }
  .login-panel { min-height: 62vh; padding: 32px 20px 48px; }
  .home-link { top: 16px; left: 20px; }
  .login-card { width: min(420px, 100%); padding: 26px 24px; }
}
@media (max-width: 420px) {
  .card-header { gap: 10px; }
  .card-header h2 { font-size: 1.55rem; }
  .card-header p { font-size: .72rem; }
  .chef-logo { width: 54px; height: 54px; flex-basis: 54px; }
}
.login-panel { background: #fffefa; }
.login-card { width: min(400px, 100%); padding: 0; border-radius: 0; background: transparent; box-shadow: none; }
.login-card > .card-header, .login-card > form, .login-card > footer { display: none; }
.modern-form { width: 100%; color: #24364f; }
.modern-heading { margin-bottom: 46px; }
.modern-kicker { color: #3276b8; font-size: 12px; font-weight: 700; letter-spacing: 2.6px; }
.modern-heading h1 { margin: 22px 0 10px; color: #21344e; font: 700 clamp(34px, 3.2vw, 39px)/1.08 'DM Sans', sans-serif; letter-spacing: -1.2px; }
.modern-heading h1 span { color: #3377bd; }
.modern-heading p { margin: 0; color: #858a91; font-size: 16px; }
.modern-heading .demo-credentials { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px 16px; color: #66758a; font-size: 12px; }.modern-heading .demo-credentials strong { color: #315f93; font-weight: 700; }
.modern-form form { margin: 0; }
.modern-label { display: block; margin: 0 0 11px; color: #202c3c; font-size: 14px; font-weight: 600; }
.modern-input-wrap { height: 52px; margin-bottom: 24px; padding: 0 16px; display: flex; align-items: center; gap: 14px; border: 1px solid #d5e0ec; border-radius: 9px; background: #fff; transition: border-color .18s, box-shadow .18s; }
.modern-input-wrap:focus-within { border-color: #4386c5; box-shadow: 0 0 0 3px #4386c51a; }
.modern-field-icon { width: 20px; height: 20px; flex: 0 0 auto; color: #999a8f; }
.modern-input-wrap input { width: 100%; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; color: #30332c; background: transparent; font: 15px 'DM Sans', sans-serif; }
.modern-input-wrap input::placeholder { color: #a4a6a8; }
.modern-password-heading { display: flex; justify-content: space-between; align-items: baseline; }
.modern-password-heading a { margin-bottom: 11px; color: #286cab; text-decoration: none; font-size: 13px; font-weight: 600; }
.modern-password-heading a:hover, .modern-signup a:hover { text-decoration: underline; }
.modern-visibility { width: auto !important; height: auto !important; margin: 0 !important; padding: 5px; display: grid; place-items: center; border: 0 !important; color: #999a8f; background: transparent !important; font-size: initial !important; cursor: pointer; }
.modern-visibility svg { width: 20px; height: 20px; }
.modern-remember { position: relative; width: fit-content; margin: -1px 0 34px; display: flex; align-items: center; gap: 11px; color: #747b83; font-size: 14px; cursor: pointer; }
.login-card form label.modern-remember { display: flex; margin: -1px 0 34px; }
.modern-remember input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.modern-check { position: relative; width: 20px; height: 20px; display: grid; place-items: center; border: 1px solid #d4dbe1; border-radius: 5px; color: transparent; background: #fff; font-size: 0; }
.modern-check::after { content: ''; position: absolute; top: 5px; left: 5px; display: block; width: 8px; height: 5px; border-bottom: 2px solid #fff; border-left: 2px solid #fff; opacity: 0; transform: rotate(-45deg); }
.modern-remember input:checked + .modern-check { border-color: #3377bd; color: white; background: #3377bd; }.modern-remember input:checked + .modern-check::after { opacity: 1; }
.modern-remember input:focus-visible + .modern-check { outline: 3px solid #3377bd44; }
.modern-submit { width: 100%; min-height: 52px; padding: 0 20px; display: flex; justify-content: center; align-items: center; gap: 12px; border: 0; border-radius: 9px; color: #fff; background: #286eae; font-size: 15px; font-weight: 700; cursor: pointer; transition: background .18s, transform .18s; }
.modern-submit svg { width: 20px; height: 20px; }.modern-submit:hover:not(:disabled) { background: #1c5d98; transform: translateY(-1px); }.modern-submit:disabled { opacity: .7; cursor: wait; }
.modern-spinner { width: 18px; height: 18px; border: 2px solid #ffffff66; border-top-color: #fff; border-radius: 50%; animation: modern-spin .7s linear infinite; }
@keyframes modern-spin { to { transform: rotate(360deg); } }
.modern-error { margin: -22px 0 18px; color: #a14032; font-size: 13px; }
.modern-signup { margin-top: 34px; color: #858a91; text-align: center; font-size: 14px; }
.modern-signup a { margin-left: 5px; color: #286cab; text-decoration: none; font-weight: 600; }.modern-signup a span { font-size: 0; }.modern-signup a span::after { content: '\2197'; font-size: 13px; }
.modern-note { margin-top: 60px; display: flex; justify-content: center; align-items: center; gap: 11px; color: #8290a0; font-size: 13px; }
.modern-note span { width: 7px; height: 7px; border-radius: 50%; background: #4b91d1; }
@media (max-width: 800px) { .modern-heading { margin-bottom: 34px; }.modern-heading h1 { font-size: 40px; }.modern-input-wrap { margin-bottom: 22px; }.modern-submit { min-height: 56px; }.modern-note { margin-top: 42px; } }
@media (max-width: 420px) { .modern-heading h1 { font-size: 36px; }.modern-heading p { font-size: 14px; }.modern-label { font-size: 13px; }.modern-password-heading a { font-size: 12px; }.modern-input-wrap { height: 52px; padding-inline: 14px; }.modern-remember { font-size: 13px; }.modern-signup { font-size: 12px; } }
</style>
