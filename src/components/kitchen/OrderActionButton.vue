<script setup>
import { ArrowRight, Check } from 'lucide-vue-next'

defineProps({
  status: {
    type: String,
    required: true
  }
})

defineEmits(['update'])
</script>

<template>
  <button
    v-if="status !== 'Ready' && status !== 'Completed'"
    type="button"
    @click="$emit('update')"
    class="kitchen-order-action"
    :class="status === 'Pending' ? 'is-pending' : 'is-preparing'"
  >
    <ArrowRight :size="15" />

    {{ status === 'Pending' ? 'Start' : 'Finish Order' }}
  </button>

  <span
    v-else
    class="d-inline-flex align-items-center gap-2 text-success small fw-semibold"
  >
    <Check :size="16" />
    {{ status === 'Ready' ? 'Ready' : 'Completed' }}
  </span>
</template>

<style scoped>
.kitchen-order-action {
  display: inline-flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 15px;
  border: 1px solid transparent;
  border-radius: 11px;
  color: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .15s ease, transform .15s ease, box-shadow .15s ease;
}

.kitchen-order-action:hover { transform: translateY(-1px); }
.kitchen-order-action:focus-visible { outline: 3px solid rgba(194, 65, 12, .25); outline-offset: 2px; }
.kitchen-order-action.is-pending { background: #b45309; box-shadow: 0 3px 9px rgba(180, 83, 9, .16); }
.kitchen-order-action.is-pending:hover { background: #92400e; }
.kitchen-order-action.is-preparing { background: #c2410c; box-shadow: 0 3px 9px rgba(194, 65, 12, .18); }
.kitchen-order-action.is-preparing:hover { background: #9a3412; }
</style>
