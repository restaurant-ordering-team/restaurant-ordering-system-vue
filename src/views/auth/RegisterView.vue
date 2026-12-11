<script setup>
import { ref } from 'vue'
import { authApi } from '../../api/authApi'

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const role = ref('waiter')
const showPassword = ref(false)
const acceptedTerms = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Those passwords don’t match yet.'
    return
  }
  if (!acceptedTerms.value) {
    errorMessage.value = 'Please agree to the terms to create your account.'
    return
  }

  loading.value = true
  try {
    const { data } = await authApi.getRegister({ name: name.value.trim(), email: email.value, password: password.value, role: role.value })
    const token = data?.token || data?.accessToken
    if (token) {
      localStorage.setItem('token', token)
      if (data?.user) localStorage.setItem('user', JSON.stringify(data.user))
      window.location.href = '/'
    } else {
      window.location.href = '/login'
    }
  } catch (error) {
    if (!error.response) {
      errorMessage.value = 'We couldn’t reach the account service. Check that the server is running and try again.'
    } else {
      const responseMessage = error.response.data?.message
      errorMessage.value = responseMessage || `We couldn’t create your account (request failed: ${error.response.status}). Please try again.`
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="login-page register-page">
    <section class="welcome-panel" aria-label="Restaurant Ordering System">
      <div class="welcome-grain"></div>
      <a class="brand" href="/" aria-label="Restaurant Ordering System home">
        <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span>Restaurant <i>Ordering</i> System</span>
      </a>
      <div class="welcome-copy">
        <span class="eyebrow"><span></span> GUEST ACCESS</span>
        <h1>Come on in.<br /><em>Your table</em><br />is waiting.</h1>
        <p>Create an account to browse the menu, check table availability, and make your next visit simple.</p>
      </div>
      <div class="table-art" aria-hidden="true">
        <div class="plate plate-outer"></div><div class="plate plate-inner"></div>
        <div class="plate plate-center"><span class="art-leaf leaf-one"></span><span class="art-leaf leaf-two"></span><span class="art-leaf leaf-three"></span><span class="art-leaf leaf-four"></span><span class="art-tomato tomato-one"></span><span class="art-tomato tomato-two"></span><span class="art-herb"></span></div>
        <span class="sparkle sparkle-one">✳</span><span class="sparkle sparkle-two">✳</span>
        <span class="art-caption">MADE WITH CARE · SERVED WITH JOY</span>
      </div>
      <div class="welcome-footer"><span>MENU</span><b>·</b><span>TABLES</span><b>·</b><span>YOUR RESTAURANT</span></div>
    </section>

    <section class="form-panel register-form-panel">
      <a class="mobile-brand brand" href="/" aria-label="Restaurant Ordering System home">
        <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M12 5v12m5-12v12m-2.5-12v30M25 5c-3 5-4 9-4 14h8c0-5-1-9-4-14Zm0 14v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span>Restaurant <i>Ordering</i> System</span>
      </a>
      <div class="form-content">
        <div class="form-heading register-heading">
          <span class="form-kicker">GUEST ACCOUNT</span>
          <h2>Create account<span>.</span></h2>
          <p>Set up your guest account to get started.</p>
        </div>
        <form @submit.prevent="handleSubmit">
          <label class="field-label" for="register-name">Your name</label>
          <div class="input-wrap">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.5" stroke="currentColor" stroke-width="1.6"/><path d="M5 20c.5-3.4 3.2-5.5 7-5.5s6.5 2.1 7 5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <input id="register-name" v-model.trim="name" type="text" autocomplete="name" placeholder="How should we call you?" required />
          </div>

          <label class="field-label" for="register-email">Email address</label>
          <div class="input-wrap">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3" stroke="currentColor" stroke-width="1.6"/><path d="m5 7 7 5.5L19 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <input id="register-email" v-model.trim="email" type="email" autocomplete="email" placeholder="you@example.com" required />
          </div>

          <label class="field-label" for="register-role">Account type</label>
          <div class="input-wrap role-wrap">
            <select id="register-role" v-model="role" required>
              <option value="waiter">Waiter</option>
              <option value="kitchen">Kitchen</option>
              <option value="cashier">Cashier</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <label class="field-label" for="register-password">Create a password</label>
          <div class="input-wrap">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8 10V7a4 4 0 1 1 8 0v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <input id="register-password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" minlength="8" placeholder="At least 8 characters" required />
            <button class="visibility-button" type="button" :aria-label="showPassword ? 'Hide password' : 'Show password'" @click="showPassword = !showPassword">
              <svg v-if="!showPassword" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 12s3.2-6 9.2-6 9.2 6 9.2 6-3.2 6-9.2 6-9.2-6-9.2-6Z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.6"/></svg>
              <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 3 18 18M10.6 6.2A9.5 9.5 0 0 1 12 6c6 0 9.2 6 9.2 6a15 15 0 0 1-2.8 3.4M6.2 6.3C3.9 8 2.8 12 2.8 12s3.2 6 9.2 6c1.1 0 2.1-.2 3-.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </button>
          </div>

          <label class="field-label" for="register-confirm">Confirm password</label>
          <div class="input-wrap confirm-wrap">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M8 10V7a4 4 0 1 1 8 0v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <input id="register-confirm" v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" placeholder="Type it one more time" required />
          </div>

          <label class="remember-row terms-row"><input v-model="acceptedTerms" type="checkbox" /><span class="custom-check"><svg viewBox="0 0 12 10" fill="none"><path d="m1.5 5 3 3 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>I agree to the <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a></span></label>
          <p v-if="errorMessage" class="error-message register-error" role="alert">{{ errorMessage }}</p>
          <button class="submit-button" type="submit" :disabled="loading">
            <span>{{ loading ? 'Setting your place…' : 'Create account' }}</span>
            <svg v-if="!loading" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span v-else class="spinner" aria-hidden="true"></span>
          </button>
        </form>
        <div class="signup-prompt">Already registered? <a href="/login">Sign in <span aria-hidden="true">↗</span></a></div>
        <div class="form-note"><span></span> Your next meal is just a few steps away.</div>
      </div>
      <footer class="panel-footer"><span>Restaurant Ordering System</span><a href="#help">Need a hand?</a></footer>
    </section>
  </main>
</template>

<style>
.register-page .form-panel { padding-top: 40px; padding-bottom: 70px; }
.register-page .form-heading { margin-bottom: 25px; }
.register-page .input-wrap { margin-bottom: 16px; }
.register-page .role-wrap select { width: 100%; height: 100%; border: 0; outline: 0; color: #30332c; background: transparent; font-size: 13px; cursor: pointer; }
.register-page .confirm-wrap { margin-bottom: 17px; }
.register-page .terms-row { margin: 0 0 19px; }
.register-page .terms-row a { color: #286cab; font-weight: 600; text-decoration: none; }
.register-page .terms-row a:hover { text-decoration: underline; }
.register-page .register-error { margin: -8px 0 12px; }
.register-page .signup-prompt { margin-top: 19px; }
.register-page .form-note { margin-top: 27px; }
@media (min-height: 850px) { .register-page .form-content { transform: translateY(-5px); } }
@media (max-width: 760px) {
  .register-form-panel { padding-top: 24px !important; }
  .register-page .mobile-brand { margin-bottom: 35px; }
  .register-page .form-heading { margin-bottom: 22px; }
  .register-page .form-note { margin-top: 25px; }
}
</style>
