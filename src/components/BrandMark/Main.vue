<template>
  <span class="inline-flex items-center gap-2.5">
    <span
      class="flex items-center justify-center bg-brand"
      :class="large ? 'h-11 w-11 rounded-xl' : 'h-8 w-8 rounded-[9px]'"
    >
      <svg
        :width="large ? 24 : 18"
        :height="large ? 24 : 18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 10h18" />
        <path d="M5 10v9h14v-9" />
        <path d="M4 10l2-5h12l2 5" />
      </svg>
    </span>
    <span
      class="font-bold tracking-[-0.022em]"
      :class="large ? 'text-[26px]' : 'text-[19px]'"
      >EasyCaixa</span
    >
  </span>
</template>

<script setup>
import { defineProps } from "vue";

defineProps({
  large: { type: Boolean, default: false },
});
</script>
