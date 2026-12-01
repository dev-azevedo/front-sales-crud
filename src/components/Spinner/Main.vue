<template>
  <span
    class="inline-block animate-spin rounded-full border-2 border-current border-t-transparent"
    :class="size"
    role="status"
    aria-label="Carregando"
  ></span>
</template>

<script setup>
import { defineProps } from "vue";

defineProps({
  size: {
    type: String,
    default: "h-6 w-6",
  },
});
</script>
