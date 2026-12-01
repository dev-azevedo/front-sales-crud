<template>
  <section class="flex h-screen flex-col bg-canvas lg:flex-row">
    <Menu />
    <div id="base" class="min-w-0 flex-grow overflow-auto pb-28 lg:pb-16">
      <router-view />
    </div>
  </section>
</template>

<script setup>
import Menu from "@/components/Menu/Main.vue";
import { watch } from "vue";
import { useRoute } from "vue-router";
import { salesCrudStore } from "@/store/SalesCrudStore.js";

const route = useRoute();
const store = salesCrudStore();

// Opening or closing a form sheet keeps the list where it was.
const isSheet = (path) => path.includes("/formulario");

watch(
  () => route.path,
  (newPath, oldPath) => {
    if (isSheet(newPath) || isSheet(oldPath || "")) return;
    store.resetScroll();
  }
);
</script>
