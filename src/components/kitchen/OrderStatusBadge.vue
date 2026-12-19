<script setup>
defineProps({
  status: {
    type: String,
    required: true,
  },
});

const statusConfig = {
  Pending: {
    label: "Pending",
    class: "bg-warning-subtle text-warning-emphasis",
  },
  Preparing: {
    label: "Preparing",
    class: "bg-primary-subtle text-primary",
  },
  Ready: {
    label: "Ready",
    class: "bg-success-subtle text-success",
  },
  Completed: {
    label: "Completed",
    class: "bg-secondary-subtle text-secondary-emphasis",
  },
};
</script>

<template>
  <span
    class="badge rounded-pill px-3 py-2"
    :class="statusConfig[status]?.class"
  >
    {{ statusConfig[status]?.label || status }}
  </span>
</template>
