<template>
  <div aria-busy="true" aria-label="Carregando">
    <div v-if="variant === 'rows'" class="card overflow-hidden">
      <div
        v-for="row in rows"
        :key="row"
        class="flex animate-pulse items-center gap-3.5 border-t border-hairline px-[22px] py-3 first:border-t-0"
      >
        <span class="h-9 w-9 rounded-full bg-hairline"></span>
        <span class="flex flex-grow flex-col gap-2">
          <span class="h-3 w-40 rounded bg-hairline"></span>
          <span class="h-3 w-24 rounded bg-canvas"></span>
        </span>
        <span class="h-3 w-16 rounded bg-hairline"></span>
      </div>
    </div>

    <div
      v-else
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
    >
      <div
        v-for="card in rows"
        :key="card"
        class="card flex animate-pulse flex-col overflow-hidden border border-line"
      >
        <div class="aspect-[4/3] w-full border-b border-line bg-hairline"></div>
        <div class="flex flex-col gap-2 p-4">
          <span class="h-3.5 w-3/4 rounded bg-hairline"></span>
          <span class="h-3 w-1/3 rounded bg-canvas"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from "vue";

defineProps({
  variant: { type: String, default: "cards" },
  rows: { type: Number, default: 8 },
  heightCard: { type: String, default: "" },
});
</script>
