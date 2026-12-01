<template>
  <section
    class="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pt-6 sm:px-8 lg:pt-10"
  >
    <h1 class="text-large-title">Perfil</h1>

    <div class="card flex items-center gap-4 p-5">
      <span
        class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-ink text-lg font-semibold text-white"
        aria-hidden="true"
        >{{ initials }}</span
      >
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="truncate text-headline">{{ user.fullName }}</span>
        <span class="truncate text-sm text-muted">{{ user.email }}</span>
      </div>
    </div>

    <div class="card px-5 py-4 text-sm text-muted">
      Edição de perfil em construção.
    </div>

    <button type="button" class="btn-secondary self-start text-danger" @click="logout()">
      <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
      Sair da conta
    </button>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { authUser } from "@/store/authStore";

const store = authUser();
const router = useRouter();
const user = computed(() => store.getUser);

const initials = computed(() => {
  const parts = (user.value.fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
});

const logout = () => {
  store.logout();
  router.push("/");
};
</script>
