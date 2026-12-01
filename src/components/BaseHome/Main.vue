<template>
  <section
    class="mx-auto flex w-full max-w-[1240px] flex-col gap-6 px-4 pt-6 sm:px-8 lg:px-12 lg:pt-10"
  >
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div class="flex flex-col gap-1.5">
        <h1 class="text-large-title">{{ props.title }}</h1>
        <span v-if="props.subtitle" class="text-[15px] text-muted">{{
          props.subtitle
        }}</span>
      </div>

      <button type="button" class="btn-primary" @click="props.newItem()">
        <i class="bi bi-plus-lg" aria-hidden="true"></i>
        {{ props.newLabel || "Novo" }}
      </button>
    </header>

    <div class="flex flex-wrap items-center gap-3">
      <label
        class="field h-11 flex-[1_1_320px] rounded-control border-line pr-2"
      >
        <i class="bi bi-search text-sm text-muted" aria-hidden="true"></i>
        <input
          type="search"
          class="!text-sm"
          :placeholder="placeholder"
          :aria-label="placeholder"
          v-model="search"
          @keyup.enter="search && searchItem(search)"
          @keyup.esc="search = ''"
        />
        <button
          v-show="search.length > 0"
          type="button"
          class="pressable flex h-7 w-7 items-center justify-center rounded-full bg-line text-ink"
          aria-label="Limpar busca"
          @click="search = ''"
        >
          <i class="bi bi-x-lg text-[11px]" aria-hidden="true"></i>
        </button>
      </label>

      <slot name="filters"></slot>
    </div>

    <slot name="lista"></slot>
  </section>
</template>

<script setup>
import { defineProps, defineEmits, ref, watch } from "vue";

const props = defineProps([
  "title",
  "subtitle",
  "placeholder",
  "newItem",
  "newLabel",
  "searchItem",
  "icon",
]);

const emit = defineEmits(["resetGet"]);
const search = ref("");

watch(search, (newValue) => {
  if (newValue.length == 0) return emit("resetGet");
  if (newValue.length >= 2) return props.searchItem(newValue);
});
</script>
