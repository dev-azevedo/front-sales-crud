<template>
  <section class="flex h-screen flex-col bg-canvas lg:flex-row">
    <Menu />
    <div id="base" class="min-w-0 flex-grow overflow-auto pb-28 lg:pb-16">
      <router-view />
      <Credits
        class="mx-auto mt-10 max-w-[1240px] border-t border-line px-4 pt-4 sm:px-8 lg:hidden"
      />
    </div>
  </section>
</template>

<script setup>
import Menu from "@/components/Menu/Main.vue";
import Credits from "@/components/Credits/Main.vue";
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
