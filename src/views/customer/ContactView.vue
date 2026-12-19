<script setup>
import { ref } from 'vue'
import { authApi } from '../../api/authApi'

const form = ref({ name: '', email: '', subject: '', message: '' })
const loading = ref(false)
const error = ref('')
const success = ref('')

async function submitMessage() {
  error.value = ''
  success.value = ''
  loading.value = true
  try {
    const { data } = await authApi.sendContactMessage(form.value)
    success.value = data?.message || 'Your message has been sent. We’ll be in touch soon.'
    form.value = { name: '', email: '', subject: '', message: '' }
  } catch (requestError) {
    error.value = requestError.response?.data?.message || 'We couldn’t send your message. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="contact-page">
    <header class="page-heading">
      <span class="eyebrow">WE’RE HERE TO HELP</span>
      <h1>Contact us</h1>
      <p>Questions about your visit or order? Send us a note and our team will get back to you.</p>
    </header>

    <div class="contact-layout row g-0">
      <aside class="contact-info col-12 col-lg-4">
        <span class="info-mark" aria-hidden="true">✳</span>
        <h2>Let’s talk</h2>
        <p>We’re happy to help with menu questions, reservations, or feedback about your experience.</p>
        <div class="response-note"><b>✉</b><span><strong>Direct message</strong><small>Your note goes straight to our restaurant team.</small></span></div>
      </aside>

      <form class="contact-form col-12 col-lg-8" @submit.prevent="submitMessage">
        <div class="field-row">
          <div class="form-field"><label for="contact-name">Your name</label><input id="contact-name" class="form-control" v-model.trim="form.name" autocomplete="name" maxlength="100" required placeholder="Name" /></div>
          <div class="form-field"><label for="contact-email">Email address</label><input id="contact-email" class="form-control" v-model.trim="form.email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com" /></div>
        </div>
        <div class="form-field"><label for="contact-subject">Subject</label><input id="contact-subject" class="form-control" v-model.trim="form.subject" maxlength="150" required placeholder="How can we help?" /></div>
        <div class="form-field"><label for="contact-message">Message</label><textarea id="contact-message" class="form-control" v-model.trim="form.message" maxlength="5000" required placeholder="Write your message here…"></textarea></div>
        <p v-if="error" class="error-box" role="alert">{{ error }}</p>
        <p v-if="success" class="success-box" role="status">{{ success }}</p>
        <button class="primary-button btn btn-success" type="submit" :disabled="loading">{{ loading ? 'Sending…' : 'Send message' }} <span v-if="!loading">→</span></button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.contact-layout.row { display: flex; flex-wrap: wrap; }
.page-heading { margin-bottom: 34px; }
.contact-layout { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); width: min(100%, 960px); overflow: hidden; border: 1px solid #e7e8df; border-radius: 12px; background: #fffefa; }
.contact-info { min-width: 0; padding: 36px; background: #edf1e8; }
.info-mark { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: #fffefa; color: #58744e; font-size: 24px; }
.contact-info h2 { margin: 25px 0 10px; color: #283b2d; font: 600 27px 'Playfair Display', serif; }
.contact-info p { margin: 0; color: #697365; font-size: 13px; line-height: 1.7; }
.response-note { display: flex; gap: 12px; margin-top: 38px; color: #486442; }
.response-note b { font-size: 18px; }
.response-note strong,.response-note small { display: block; }
.response-note strong { font-size: 12px; }
.response-note small { margin-top: 5px; color: #737b6f; font-size: 11px; line-height: 1.5; }
.contact-form { display: grid; min-width: 0; gap: 5px; padding: 34px; }
.field-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.contact-form .form-field { min-width: 0; }
.contact-form .form-field { margin-bottom: 12px; }
.contact-form textarea { min-height: 135px; }
.contact-form .primary-button { justify-self: start; }
.success-box { padding: 13px 16px; border: 1px solid #c8ddc2; border-radius: 7px; background: #f0f7ed; color: #426b3b; font-size: 13px; }
@media (max-width: 700px) { .contact-layout { grid-template-columns: 1fr; }.contact-info { padding: 25px; }.contact-info h2 { margin-top: 15px; }.response-note { margin-top: 20px; }.contact-form { padding: 23px; } }
@media (max-width: 460px) { .field-row { grid-template-columns: 1fr; gap: 0; } }
@media (min-width: 701px) and (max-width: 900px) { .contact-layout { grid-template-columns: minmax(0, 1fr); }.contact-info { padding: 26px 30px; }.contact-info h2 { margin-top: 14px; }.response-note { margin-top: 18px; }.contact-form { padding: 28px 30px; } }
.contact-form :is(.error-box, .success-box) { overflow-wrap: anywhere; }
</style>

<style scoped>
.contact-form .form-control { min-height: 45px; border-color: #ddded6; border-radius: 6px; font-size: 13px; }
.contact-form textarea.form-control { min-height: 135px; }
.contact-form .btn-success { --bs-btn-bg: #486442; --bs-btn-border-color: #486442; --bs-btn-hover-bg: #354e32; --bs-btn-hover-border-color: #354e32; }
</style>
