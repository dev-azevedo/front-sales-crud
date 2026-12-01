<template>
  <div>
    <BaseHome
      title="Vendas"
      :subtitle="subtitle"
      placeholder="Buscar por cliente ou produto"
      newLabel="Nova venda"
      :newItem="addNewSale"
      :searchItem="getClientOrProductByName"
      @resetGet="getSales"
    >
      <template v-slot:filters>
        <div v-if="user.email" class="segmented" role="group" aria-label="Filtrar vendas">
          <button type="button" :aria-pressed="!onlyMine" @click="onlyMine = false">
            Todas
          </button>
          <button type="button" :aria-pressed="onlyMine" @click="onlyMine = true">
            Minhas
          </button>
        </div>
      </template>

      <template v-slot:lista>
        <SkeletonLoading v-if="isLoading" variant="rows" :rows="8" />

        <div v-else class="card overflow-hidden md:overflow-x-auto">
          <ul v-if="visibleSales.length > 0" class="md:hidden">
            <li
              v-for="sale in visibleSales"
              :key="sale.id"
              class="flex items-center gap-3 border-t border-hairline px-4 py-3 first:border-t-0"
            >
              <span
                class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-canvas text-[13px] font-semibold"
                aria-hidden="true"
                >{{ initialsOf(sale.client?.name) }}</span
              >
              <div class="flex min-w-0 flex-grow flex-col gap-0.5">
                <span class="flex items-center gap-1.5">
                  <span class="truncate text-[15px] font-semibold">{{
                    sale.client?.name || "—"
                  }}</span>
                  <span
                    v-if="isMine(sale)"
                    class="flex-shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-dark"
                    >Você</span
                  >
                </span>
                <span class="truncate text-[13px] text-muted"
                  >{{ sale.product?.description }} ·
                  {{ sale.productQuantity }} un.</span
                >
              </div>
              <div class="flex flex-shrink-0 flex-col items-end gap-1">
                <span class="text-[15px] font-semibold tabular-nums">{{
                  formatMoneyPtBr(sale.valueSale ?? 0)
                }}</span>
                <div v-if="isMine(sale)" class="flex gap-1">
                  <button
                    type="button"
                    class="btn-icon h-8 w-8"
                    aria-label="Editar venda"
                    @click="updateSale(sale.id)"
                  >
                    <i class="bi bi-pencil text-sm" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    class="btn-icon-danger h-8 w-8"
                    aria-label="Excluir venda"
                    @click="deleteSale(sale.id)"
                  >
                    <i class="bi bi-trash3 text-sm" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            </li>
          </ul>

          <table
            v-if="visibleSales.length > 0"
            class="hidden w-full min-w-[760px] border-collapse text-sm md:table"
          >
            <thead>
              <tr class="text-left text-xs uppercase tracking-[0.04em] text-muted">
                <th scope="col" class="px-[22px] py-4 font-semibold">Cliente</th>
                <th scope="col" class="px-3 py-4 font-semibold">Produto</th>
                <th scope="col" class="px-3 py-4 text-right font-semibold">Qtd.</th>
                <th scope="col" class="px-3 py-4 text-right font-semibold">Unitário</th>
                <th scope="col" class="px-3 py-4 text-right font-semibold">Total</th>
                <th scope="col" class="px-3 py-4 font-semibold">Responsável</th>
                <th scope="col" class="px-[22px] py-4"><span class="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="sale in visibleSales"
                :key="sale.id"
                class="border-t border-hairline transition-colors hover:bg-[#FAFAFB]"
              >
                <td class="px-[22px] py-3">
                  <div class="flex items-center gap-3">
                    <span
                      class="flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-full bg-canvas text-xs font-semibold"
                      aria-hidden="true"
                      >{{ initialsOf(sale.client?.name) }}</span
                    >
                    <span class="font-semibold">{{ sale.client?.name || "—" }}</span>
                  </div>
                </td>
                <td class="px-3 py-3">{{ sale.product?.description }}</td>
                <td class="px-3 py-3 text-right tabular-nums">{{ sale.productQuantity }}</td>
                <td class="px-3 py-3 text-right tabular-nums text-muted">
                  {{ formatMoneyPtBr(sale.product?.unitaryValue ?? 0) }}
                </td>
                <td class="px-3 py-3 text-right font-semibold tabular-nums">
                  {{ formatMoneyPtBr(sale.valueSale ?? 0) }}
                </td>
                <td class="px-3 py-3">
                  <span
                    v-if="isMine(sale)"
                    class="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark"
                    >Você</span
                  >
                  <span v-else class="text-[13px] text-muted">{{
                    sale.userName || "Sem responsável"
                  }}</span>
                </td>
                <td class="px-[22px] py-3">
                  <div class="flex justify-end gap-1">
                    <button
                      type="button"
                      class="btn-icon"
                      aria-label="Editar venda"
                      :title="isMine(sale) ? 'Editar' : 'Só o responsável pode editar'"
                      @click="updateSale(sale.id)"
                      :disabled="!isMine(sale)"
                    >
                      <i class="bi bi-pencil" aria-hidden="true"></i>
                    </button>
                    <button
                      type="button"
                      class="btn-icon-danger"
                      aria-label="Excluir venda"
                      :title="isMine(sale) ? 'Excluir' : 'Só o responsável pode excluir'"
                      @click="deleteSale(sale.id)"
                      :disabled="!isMine(sale)"
                    >
                      <i class="bi bi-trash3" aria-hidden="true"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div
            v-else
            class="flex flex-col items-center gap-2 px-[22px] py-12 text-center"
          >
            <span class="text-headline">Nenhuma venda encontrada</span>
            <span class="text-sm text-muted">{{
              onlyMine
                ? "Você ainda não registrou vendas nesta página."
                : "Registre a primeira venda ou tente outra busca."
            }}</span>
          </div>

          <div
            v-if="totalPages > 1 && visibleSales.length > 0"
            class="border-t border-hairline px-[22px] py-3.5"
          >
            <Pagination
              :pageNumber="pageNumber"
              :totalPages="totalPages"
              :totalItems="totalItems"
              @changePageNumber="pageNumber = $event"
              @changePageSize="pageSize = $event"
            />
          </div>
        </div>
      </template>
    </BaseHome>

    <router-view v-slot="{ Component }">
      <Transition name="sheet">
        <component :is="Component" />
      </Transition>
    </router-view>
  </div>
</template>

<script setup>
import BaseHome from "@/components/BaseHome/Main.vue";
import api from "@/services/Api.js";
import { onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { formatMoneyPtBr } from "@/services/Helper";
import Pagination from "@/components/Pagination/Main.vue";
import { authUser } from "@/store/authStore";
import { computed } from "vue";
import SkeletonLoading from "@/components/SkeletonLoading/Main.vue";
import toast from "@/services/Toast";
import { confirmDelete } from "@/services/Confirm";

const auth = authUser();

const router = useRouter();
const route = useRoute();
const sales = ref([]);
const totalItems = ref(0);
const totalPages = ref(0);
const pageNumber = ref(1);
const pageSize = ref(10);
const isLoading = ref(false);
const onlyMine = ref(false);

const user = computed(() => auth.getUser);

const isMine = (sale) => !!user.value.email && sale.userName === user.value.email;

const visibleSales = computed(() =>
  onlyMine.value ? sales.value.filter(isMine) : sales.value
);

const subtitle = computed(() => {
  if (isLoading.value) return "Carregando…";
  if (!totalItems.value) return "";
  return `${totalItems.value} ${totalItems.value === 1 ? "venda registrada" : "vendas registradas"}`;
});

const initialsOf = (name = "") => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
};

onMounted(() => {
  getSales();
});

watch(pageNumber, () => {
  getSales();
});

watch(pageSize, () => {
  pageNumber.value = 1;
  getSales();
});

// Sheet closed after saving: refresh the list behind it.
watch(
  () => route.name,
  (newName, oldName) => {
    if (newName === "homeSales" && oldName === "formSales") getSales();
  }
);

const getClientOrProductByName = async (nameOrdescription) => {
  if (!nameOrdescription) return;

  isLoading.value = true;
  sales.value = [];
  const { data } = await api.get(`/sales/${nameOrdescription}`);
  sales.value = data;
  isLoading.value = false;
};

const getSales = async () => {
  try {
    isLoading.value = true;
    sales.value = [];
    const { data } = await api.get(
      `/sales?pageNumber=${pageNumber.value}&pageSize=${pageSize.value}`
    );
    if (data) {
      totalItems.value = data.totalItems;
      totalPages.value = data.totalPages;
      pageNumber.value = data.pageNumber;
      sales.value = data.items;
    }
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) => toast.error(error.message));
      return;
    }

    return toast.error("Algo deu errado. Tente novamente");
  } finally {
    isLoading.value = false;
  }
};

const addNewSale = () => {
  router.push({ name: "formSales" });
};

const updateSale = (idUpdate) => {
  router.push({ name: "formSales", params: { id: idUpdate } });
};

const deleteSale = async (id) => {
  const confirmed = await confirmDelete(
    "Excluir venda?",
    "Essa venda será apagada e não poderá ser recuperada."
  );
  if (!confirmed) return;

  await api.delete(`/sales/${id}`);
  toast.success("Venda apagada.");
  getSales();
};


</script>
