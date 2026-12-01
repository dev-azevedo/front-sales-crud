<template>
  <div class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/30" @click="close()"></div>

    <section
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      class="sheet-panel absolute inset-x-2 bottom-2 top-10 flex flex-col overflow-hidden rounded-3xl bg-white shadow-sheet sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-4 sm:w-[480px]"
    >
      <header
        class="flex items-center justify-between border-b border-hairline px-6 pb-4 pt-5"
      >
        <h2 :id="titleId" class="text-title">{{ props.title }}</h2>
        <button
          type="button"
          class="pressable flex h-9 w-9 items-center justify-center rounded-full bg-hairline text-ink hover:bg-line"
          aria-label="Fechar"
          :disabled="loadingRequest"
          @click="close()"
        >
          <i class="bi bi-x-lg text-sm" aria-hidden="true"></i>
        </button>
      </header>

      <form
        class="flex min-h-0 flex-grow flex-col"
        @submit.prevent="submit()"
        novalidate
      >
        <div class="flex flex-grow flex-col gap-5 overflow-y-auto p-6">
          <slot name="form"></slot>
        </div>

        <footer
          class="flex flex-col gap-3.5 border-t border-hairline bg-[#FAFAFB]/90 px-6 pb-6 pt-4"
        >
          <slot name="summary"></slot>

          <span v-if="props.hint" class="text-[13px] text-muted">{{
            props.hint
          }}</span>

          <div class="flex gap-2.5">
            <button
              type="button"
              class="btn-secondary h-[50px] flex-1 rounded-[14px] text-[15px]"
              :disabled="loadingRequest"
              @click="close()"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="btn-primary h-[50px] flex-[2] rounded-[14px] text-[15px]"
              :disabled="disabledSendBtn || loadingRequest"
            >
              <Spinner v-if="loadingRequest" size="h-4 w-4" />
              {{ submitLabel }}
            </button>
          </div>
        </footer>
      </form>
    </section>
  </div>
</template>

<script setup>
import { defineProps, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import Spinner from "@/components/Spinner/Main.vue";

const router = useRouter();
const route = useRoute();
const props = defineProps([
  "title",
  "register",
  "update",
  "disabledSendBtn",
  "loadingRequest",
  "hint",
  "registerLabel",
]);

const titleId = `sheet-title-${Math.random().toString(36).slice(2, 8)}`;
const idUpdate = computed(() => route.params.id);
const submitLabel = computed(() =>
  idUpdate.value ? "Salvar alterações" : props.registerLabel || "Cadastrar"
);

const submit = () => {
  if (props.disabledSendBtn || props.loadingRequest) return;
  return idUpdate.value ? props.update() : props.register();
};

// Close back to the list that hosts this sheet.
const close = () => {
  if (props.loadingRequest) return;
  const parent = route.matched[route.matched.length - 2];
  router.push(parent?.path || "/");
};

const onKeydown = (e) => {
  if (e.key === "Escape") close();
};

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  await nextTick();
  document.querySelector(".sheet-panel input:not([disabled])")?.focus();
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>
