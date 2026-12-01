<template>
  <!-- Desktop: translucent sidebar -->
  <nav
    aria-label="Principal"
    class="material hidden w-[260px] flex-shrink-0 flex-col gap-7 border-r border-line px-4 py-6 lg:flex"
  >
    <router-link to="/" class="px-2" aria-label="EasyCaixa, ir para o painel">
      <BrandMark />
    </router-link>

    <ul class="flex flex-col gap-0.5">
      <li v-for="item in items" :key="item.to">
        <router-link
          :to="item.to"
          v-slot="{ href, navigate, isActive, isExactActive }"
          custom
        >
          <a
            :href="href"
            @click="navigate"
            :aria-current="isCurrent(item, isActive, isExactActive) ? 'page' : null"
            class="pressable flex min-h-[40px] items-center gap-3 rounded-[10px] px-3 text-sm"
            :class="
              isCurrent(item, isActive, isExactActive)
                ? 'bg-brand-soft font-semibold text-brand-dark'
                : 'font-medium text-ink hover:bg-black/[0.04]'
            "
          >
            <i :class="['bi text-[17px]', item.icon]" aria-hidden="true"></i>
            {{ item.label }}
          </a>
        </router-link>
      </li>
    </ul>

    <div class="flex-grow"></div>

    <div
      v-if="token"
      class="flex items-center gap-2.5 rounded-control border border-line bg-white p-2.5"
    >
      <span
        class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-white"
        aria-hidden="true"
        >{{ initials }}</span
      >
      <div class="flex min-w-0 flex-grow flex-col">
        <span class="truncate text-[13px] font-semibold">{{ shortName }}</span>
        <router-link to="/perfil" class="text-xs text-muted hover:text-ink"
          >Ver perfil</router-link
        >
      </div>
      <button
        type="button"
        class="btn-icon bg-transparent text-muted"
        aria-label="Sair"
        title="Sair"
        @click="logout()"
      >
        <i class="bi bi-box-arrow-right text-[17px]" aria-hidden="true"></i>
      </button>
    </div>

    <router-link v-else to="/inicio" class="btn-primary w-full">
      Entrar
    </router-link>

    <Credits class="-mt-3 px-2" />
  </nav>

  <!-- Mobile: top bar -->
  <header
    class="material sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line px-4 lg:hidden"
  >
    <router-link to="/" aria-label="EasyCaixa, ir para o painel">
      <BrandMark />
    </router-link>

    <div class="flex items-center gap-2">
      <router-link
        v-if="token"
        to="/perfil"
        aria-label="Perfil"
        class="pressable flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white"
        >{{ initials }}</router-link
      >
      <router-link v-else to="/inicio" class="btn-primary h-9 px-4">
        Entrar
      </router-link>
    </div>
  </header>

  <!-- Mobile: floating tab bar -->
  <nav
    aria-label="Principal"
    class="material fixed inset-x-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 grid h-16 grid-cols-4 items-center rounded-[22px] border border-white/60 shadow-float lg:hidden"
  >
    <router-link
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      v-slot="{ href, navigate, isActive, isExactActive }"
      custom
    >
      <a
        :href="href"
        @click="navigate"
        :aria-current="isCurrent(item, isActive, isExactActive) ? 'page' : null"
        class="pressable flex flex-col items-center gap-0.5 text-[11px]"
        :class="
          isCurrent(item, isActive, isExactActive)
            ? 'font-semibold text-brand'
            : 'font-medium text-muted'
        "
      >
        <i :class="['bi text-xl', item.icon]" aria-hidden="true"></i>
        {{ item.label }}
      </a>
    </router-link>
  </nav>
</template>

<script setup>
import { authUser } from "@/store/authStore";
import { computed } from "vue";
import { useRouter } from "vue-router";
import BrandMark from "@/components/BrandMark/Main.vue";
import Credits from "@/components/Credits/Main.vue";

const router = useRouter();
const store = authUser();
const fullName = computed(() => store.getUser.fullName || "");
const token = computed(() => store.getToken);

const items = [
  { to: "/", label: "Painel", icon: "bi-grid", exact: true },
  { to: "/vendas", label: "Vendas", icon: "bi-bag" },
  { to: "/clientes", label: "Clientes", icon: "bi-people" },
  { to: "/produtos", label: "Produtos", icon: "bi-box-seam" },
];

const isCurrent = (item, isActive, isExactActive) =>
  item.exact ? isExactActive : isActive;

const initials = computed(() => {
  const parts = fullName.value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
});

const shortName = computed(() => {
  const parts = fullName.value.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] || "";
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
});

const logout = () => {
  store.logout();
  router.push("/");
};
</script>
