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
    class: "bg-orange-100 text-orange-700",
  },
  Preparing: {
    label: "Preparing",
    class: "bg-blue-100 text-blue-700",
  },
  Ready: {
    label: "Ready",
    class: "bg-green-100 text-green-700",
  },
  Completed: {
    label: "Completed",
    class: "bg-slate-100 text-slate-600",
  },
};
</script>

<template>
  <span
    class="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold"
    :class="statusConfig[status]?.class"
  >
    {{ statusConfig[status]?.label || status }}
  </span>
</template>
