<template>
  <section
    class="mx-auto flex w-full max-w-[1240px] flex-col gap-8 px-4 pt-6 sm:px-8 lg:px-12 lg:pt-10"
  >
    <header class="flex flex-wrap items-end justify-between gap-5">
      <div class="flex flex-col gap-1.5">
        <span class="eyebrow">{{ today }}</span>
        <h1 class="text-large-title">{{ greeting }}</h1>
      </div>
      <router-link :to="{ name: 'formSales' }" class="btn-primary">
        <i class="bi bi-plus-lg" aria-hidden="true"></i>
        Nova venda
      </router-link>
    </header>

    <section
      aria-label="Indicadores"
      class="grid grid-cols-3 gap-2.5 sm:gap-4"
    >
      <router-link
        v-for="kpi in kpis"
        :key="kpi.label"
        :to="kpi.to"
        class="card pressable flex flex-col gap-1.5 p-3.5 hover:shadow-float sm:gap-2.5 sm:px-[22px] sm:py-5"
      >
        <span class="text-[13px] font-medium text-muted">{{ kpi.label }}</span>
        <span
          v-if="isLoading"
          class="h-7 w-14 animate-pulse rounded-lg bg-hairline sm:h-9 sm:w-20"
          aria-hidden="true"
        ></span>
        <span
          v-else
          class="text-[22px] font-bold tabular-nums tracking-[-0.02em] sm:text-[30px]"
          >{{ kpi.value ?? "—" }}</span
        >
        <span class="hidden text-xs font-semibold text-brand sm:inline">{{ kpi.cta }} →</span>
      </router-link>
    </section>

    <div class="flex flex-wrap items-start gap-4">
      <section
        aria-labelledby="dash-sales"
        class="card min-w-0 flex-[999_1_520px] py-2"
      >
        <div class="flex items-center justify-between px-[22px] pb-3 pt-4">
          <h2 id="dash-sales" class="text-headline">Vendas</h2>
          <router-link
            to="/vendas"
            class="text-sm font-medium text-brand hover:text-brand-dark"
            >Ver todas</router-link
          >
        </div>

        <template v-if="isLoading">
          <div
            v-for="n in 5"
            :key="n"
            class="flex animate-pulse items-center gap-3.5 border-t border-hairline px-[22px] py-3"
          >
            <span class="h-10 w-10 rounded-full bg-hairline"></span>
            <span class="flex flex-grow flex-col gap-2">
              <span class="h-3 w-40 rounded bg-hairline"></span>
              <span class="h-3 w-24 rounded bg-canvas"></span>
            </span>
          </div>
        </template>

        <div
          v-else-if="recentSales.length === 0"
          class="flex flex-col items-center gap-2 border-t border-hairline px-[22px] py-10 text-center"
        >
          <span class="text-headline">Nenhuma venda ainda</span>
          <router-link
            :to="{ name: 'formSales' }"
            class="text-sm font-medium text-brand"
            >Registrar a primeira</router-link
          >
        </div>

        <template v-else>
        <div
          v-for="sale in recentSales"
          :key="sale.id"
          class="flex items-center gap-3.5 border-t border-hairline px-[22px] py-3"
        >
          <span
            class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-canvas text-[13px] font-semibold"
            aria-hidden="true"
            >{{ initialsOf(sale.client?.name) }}</span
          >
          <div class="flex min-w-0 flex-grow flex-col gap-0.5">
            <span class="truncate text-sm font-semibold">{{
              sale.client?.name || "Cliente"
            }}</span>
            <span class="truncate text-[13px] text-muted"
              >{{ sale.product?.description }} ·
              {{ sale.productQuantity }} un.</span
            >
          </div>
          <span class="text-sm font-semibold tabular-nums">{{
            formatMoneyPtBr(sale.valueSale ?? 0)
          }}</span>
        </div>
        </template>
      </section>

      <section
        aria-labelledby="dash-highlights"
        class="flex min-w-0 flex-[1_1_300px] flex-col gap-4"
      >
        <h2 id="dash-highlights" class="text-headline px-1 pt-2">Destaques</h2>

        <div class="flex flex-col gap-2 rounded-card bg-ink px-5 py-[18px] text-white">
          <span class="text-xs font-semibold uppercase tracking-[0.04em] text-[#C7C7CC]"
            >Cliente que mais compra</span
          >
          <span
            v-if="isLoading"
            class="h-7 w-40 animate-pulse rounded-lg bg-white/10"
            aria-hidden="true"
          ></span>
          <template v-else-if="clientBestSeller.client">
            <span class="text-xl font-bold tracking-[-0.015em]">{{
              clientBestSeller.client.name
            }}</span>
            <span class="text-[13px] text-[#C7C7CC]"
              >{{ clientBestSeller.saleCount }}
              {{ clientBestSeller.saleCount === 1 ? "venda" : "vendas" }}</span
            >
          </template>
          <span v-else class="text-[15px] text-[#C7C7CC]"
            >Aparece aqui depois da primeira venda.</span
          >
        </div>
      </section>
    </div>
  </section>
</template>

<script setup>
import api from "@/services/Api";
import toast from "@/services/Toast";
import { formatMoneyPtBr } from "@/services/Helper";
import { authUser } from "@/store/authStore";
import { computed, onMounted, reactive, ref } from "vue";

const auth = authUser();
const isLoading = ref(false);
const totals = reactive({ sales: null, clients: null, products: null });
const recentSales = ref([]);
const clientBestSeller = reactive({
  client: null,
  saleCount: null,
});

const today = new Date().toLocaleDateString("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const greeting = computed(() => {
  const hour = new Date().getHours();
  const period = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const firstName = (auth.getUser.fullName || "").trim().split(/\s+/)[0];
  return firstName ? `${period}, ${firstName}` : period;
});

const kpis = computed(() => [
  { label: "Vendas", value: totals.sales, to: "/vendas", cta: "Ver todas" },
  { label: "Clientes", value: totals.clients, to: "/clientes", cta: "Ver todos" },
  { label: "Produtos", value: totals.products, to: "/produtos", cta: "Ver todos" },
]);

const initialsOf = (name = "") => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
};

onMounted(() => {
  loadDashboard();
});

const loadDashboard = async () => {
  isLoading.value = true;

  const [sales, clients, products, bestSeller] = await Promise.allSettled([
    api.get(`/sales?pageNumber=1&pageSize=5`),
    api.get(`/clients?pageNumber=1&pageSize=1`),
    api.get(`/products?pageNumber=1&pageSize=1`),
    api.get(`/clients/bestSeller`),
  ]);

  if (sales.status === "fulfilled" && sales.value.data) {
    totals.sales = sales.value.data.totalItems;
    recentSales.value = sales.value.data.items || [];
  }
  if (clients.status === "fulfilled" && clients.value.data) {
    totals.clients = clients.value.data.totalItems;
  }
  if (products.status === "fulfilled" && products.value.data) {
    totals.products = products.value.data.totalItems;
  }
  if (bestSeller.status === "fulfilled" && bestSeller.value.data) {
    // API returns a ranking (array); the first entry is the top client.
    const data = bestSeller.value.data;
    const top = Array.isArray(data) ? data[0] : data;
    clientBestSeller.client = top?.client || null;
    clientBestSeller.saleCount = top?.saleCount ?? null;
  }

  const failed = [sales, clients, products].some((r) => r.status === "rejected");
  if (failed) toast.error("Não foi possível carregar todos os dados do painel.");

  isLoading.value = false;
};
</script>
