<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { authApi } from '../../api/authApi'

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
    successMessage.value = response.data?.message || 'If an account with that email exists, a verification code has been sent.'
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'We couldn’t send a verification code. Check the email and try again.'
  } finally {
    loading.value = false
  }
}

async function resetPassword() {
  errorMessage.value = ''
  successMessage.value = ''
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Those passwords don’t match yet.'
    return
  }
  loading.value = true
  try {
    const response = await authApi.resetPassword({
      email: email.value.trim(),
      otp: otp.value.trim(),
      newPassword: newPassword.value,
    })
    successMessage.value = response.data?.message || 'Password reset successful. You can sign in now.'
    otp.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'We couldn’t reset your password. Check the code and try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="forgot-page">
    <section class="forgot-card">
      <RouterLink class="brand" to="/login">Restaurant <i>Ordering</i> System</RouterLink>
      <span class="eyebrow">ACCOUNT RECOVERY</span>
      <h1>{{ codeSent ? 'Choose a new password' : 'Forgot your password?' }}</h1>
      <p class="intro">{{ codeSent ? 'Enter the six-digit code sent to your email and choose a new password.' : 'Enter the email address on your account and we’ll send you a verification code.' }}</p>

      <form v-if="!codeSent" @submit.prevent="requestCode">
        <label for="recovery-email">Email address</label>
        <input class="form-control" id="recovery-email" v-model.trim="email" type="email" autocomplete="email" placeholder="you@example.com" required />
        <button type="submit" :disabled="loading">{{ loading ? 'Sending…' : 'Send verification code' }}</button>
      </form>

      <form v-else @submit.prevent="resetPassword">
        <label for="recovery-email-confirm">Email address</label>
        <input class="form-control" id="recovery-email-confirm" v-model.trim="email" type="email" autocomplete="email" required />
        <label for="recovery-code">Verification code</label>
        <input class="form-control" id="recovery-code" v-model.trim="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="6-digit code" required />
        <label for="new-password">New password</label>
        <input class="form-control" id="new-password" v-model="newPassword" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters" required />
        <label for="confirm-password">Confirm new password</label>
        <input class="form-control" id="confirm-password" v-model="confirmPassword" type="password" autocomplete="new-password" minlength="8" placeholder="Enter it again" required />
        <button type="submit" :disabled="loading">{{ loading ? 'Resetting…' : 'Reset password' }}</button>
        <button class="secondary" type="button" :disabled="loading" @click="requestCode">Send a new code</button>
      </form>

      <p v-if="errorMessage" class="feedback error" role="alert">{{ errorMessage }}</p>
      <p v-if="successMessage" class="feedback success" role="status">{{ successMessage }}</p>
      <RouterLink class="back-link" to="/login">← Back to sign in</RouterLink>
    </section>
  </main>
</template>

<style scoped>
.forgot-page { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f7f6f1; color: #263342; }
.forgot-card { width: min(100%, 440px); padding: 42px; border: 1px solid #e7e4db; border-radius: 18px; background: #fffefa; box-shadow: 0 18px 55px #26334212; }
.brand { display: block; margin-bottom: 36px; color: #203853; font-weight: 700; text-decoration: none; }
.brand i { color: #8d9f6f; font-style: normal; }
.eyebrow { color: #798963; font-size: 11px; font-weight: 700; letter-spacing: .14em; }
h1 { margin: 10px 0; font-size: 30px; }
.intro { margin: 0 0 26px; color: #707774; line-height: 1.55; }
form { display: grid; gap: 10px; }
label { margin-top: 5px; font-size: 13px; font-weight: 600; }
input { width: 100%; min-height: 46px; padding: 0 13px; border: 1px solid #dcded8; border-radius: 8px; background: white; font: inherit; }
input:focus { outline: 2px solid #b8d2f0; border-color: #668bb3; }
button { min-height: 47px; margin-top: 10px; border: 0; border-radius: 8px; background: #203853; color: white; font: inherit; font-weight: 600; cursor: pointer; }
button:disabled { opacity: .65; cursor: wait; }
button.secondary { margin-top: 0; border: 1px solid #dcded8; background: transparent; color: #203853; }
.feedback { margin: 16px 0 0; font-size: 13px; line-height: 1.5; }
.error { color: #a43d37; }
.success { color: #427348; }
.back-link { display: inline-block; margin-top: 24px; color: #315d83; font-size: 13px; text-decoration: none; }
@media (max-width: 480px) { .forgot-card { padding: 30px 23px; } }
</style>
