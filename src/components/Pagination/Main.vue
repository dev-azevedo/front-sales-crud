<template>
  <nav
    aria-label="Paginação"
    class="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted"
  >
    <span
      >Página {{ props.pageNumber }} de {{ props.totalPages }} ·
      {{ props.totalItems }} itens</span
    >

    <div class="flex gap-2">
      <button
        type="button"
        class="pressable h-9 rounded-[9px] border border-line bg-white px-3.5 text-ink hover:bg-canvas"
        :disabled="props.pageNumber <= 1"
        @click="backPage()"
      >
        Anterior
      </button>
      <button
        type="button"
        class="pressable h-9 rounded-[9px] border border-line bg-white px-3.5 font-semibold text-ink hover:bg-canvas"
        :disabled="props.pageNumber >= props.totalPages"
        @click="nextPage()"
      >
        Próxima
      </button>
    </div>
  </nav>
</template>

<script setup>
import { defineProps, defineEmits } from "vue";

const props = defineProps(["pageNumber", "totalPages", "totalItems"]);
const emits = defineEmits(["changePageNumber", "changePageSize"]);

const nextPage = () => {
  emits("changePageNumber", parseInt(props.pageNumber + 1));
};

const backPage = () => {
  emits("changePageNumber", parseInt(props.pageNumber - 1));
};
</script>
