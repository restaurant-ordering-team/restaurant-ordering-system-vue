<script setup>
import { onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

onMounted(() => {
  router.replace(`/waiter/orders/${route.params.id}`)
})
</script>

<template>
  <section class="mx-auto max-w-xl rounded-2xl border border-[#e8dfd6] bg-white p-8 text-center shadow-sm">
    <h1 class="text-xl font-bold text-[#231915]">Payment is handled by the cashier</h1>
    <p class="mt-2 text-sm text-[#786a61]">The waiter can prepare the dining session bill. The cashier records and closes the payment.</p>
    <RouterLink :to="`/waiter/orders/${route.params.id}`" class="mt-5 inline-flex rounded-xl bg-[#c2410c] px-5 py-3 text-sm font-semibold text-white">
      Return to order
    </RouterLink>
  </section>
</template>
