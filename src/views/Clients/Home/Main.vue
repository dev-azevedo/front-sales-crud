<template>
  <div>
    <BaseHome
      title="Clientes"
      :subtitle="subtitle"
      placeholder="Buscar pelo nome do cliente"
      newLabel="Novo cliente"
      :newItem="addNewClient"
      :searchItem="getClientByName"
      @resetGet="getClients"
    >
      <template v-slot:lista>
        <SkeletonLoading v-if="isLoading" variant="rows" :rows="8" />

        <div
          v-else-if="clients.length == 0"
          class="card flex flex-col items-center gap-2 px-[22px] py-12 text-center"
        >
          <span class="text-headline">Nenhum cliente encontrado</span>
          <span class="text-sm text-muted"
            >Cadastre o primeiro cliente ou tente outra busca.</span
          >
        </div>

        <div v-else class="flex flex-col gap-4">
          <ul class="card overflow-hidden">
            <li
              v-for="client in clients"
              :key="client.id"
              class="flex items-center gap-3.5 border-t border-hairline px-4 py-3 first:border-t-0 sm:px-[22px]"
            >
              <img
                v-if="client.pathImage"
                :src="client.pathImage"
                :alt="`Foto de ${client.name}`"
                class="h-10 w-10 flex-shrink-0 rounded-full bg-canvas object-cover"
              />
              <span
                v-else
                class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-canvas text-[13px] font-semibold"
                aria-hidden="true"
                >{{ initialsOf(client.name) }}</span
              >

              <div class="flex min-w-0 flex-grow flex-col gap-0.5">
                <span class="truncate text-sm font-semibold" :title="client.name">{{
                  client.name
                }}</span>
                <span class="truncate text-[13px] text-muted">
                  {{ client.email || "E-mail não cadastrado"
                  }}<template v-if="client.city"> · {{ client.city }}</template>
                </span>
              </div>

              <div v-if="token" class="flex flex-shrink-0 gap-1">
                <button
                  type="button"
                  class="pressable hidden h-9 items-center gap-1.5 rounded-[9px] bg-brand-soft px-3 text-[13px] font-semibold text-brand-dark hover:bg-[#D5EDE2] sm:inline-flex"
                  @click="addNewSale(client.id)"
                >
                  <i class="bi bi-bag-plus" aria-hidden="true"></i>
                  Vender
                </button>
                <button
                  type="button"
                  class="btn-icon sm:hidden"
                  aria-label="Nova venda para este cliente"
                  @click="addNewSale(client.id)"
                >
                  <i class="bi bi-bag-plus" aria-hidden="true"></i>
                </button>
                <button
                  type="button"
                  class="btn-icon"
                  aria-label="Editar cliente"
                  title="Editar"
                  @click="updateClient(client.id)"
                >
                  <i class="bi bi-pencil" aria-hidden="true"></i>
                </button>
                <button
                  type="button"
                  class="btn-icon-danger"
                  aria-label="Excluir cliente"
                  title="Excluir"
                  @click="deleteClient(client.id)"
                >
                  <i class="bi bi-trash3" aria-hidden="true"></i>
                </button>
              </div>
            </li>
          </ul>

          <Pagination
            v-if="totalPages > 1"
            :pageNumber="pageNumber"
            :totalPages="totalPages"
            :totalItems="totalItems"
            @changePageNumber="pageNumber = $event"
            @changePageSize="pageSize = $event"
          />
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
import { confirmDelete } from "@/services/Confirm";
import Pagination from "@/components/Pagination/Main.vue";
import SkeletonLoading from "@/components/SkeletonLoading/Main.vue";
import toast from "@/services/Toast";
import { authUser } from "@/store/authStore";
import { computed } from "vue";

const router = useRouter();
const route = useRoute();
const authStore = authUser();

const clients = ref([]);
const totalItems = ref(0);
const totalPages = ref(0);
const pageNumber = ref(1);
const pageSize = ref(12);
const isLoading = ref(false);

const token = computed(() => authStore.getToken);

const subtitle = computed(() => {
  if (isLoading.value) return "Carregando…";
  if (!totalItems.value) return "";
  return `${totalItems.value} ${totalItems.value === 1 ? "cliente cadastrado" : "clientes cadastrados"}`;
});

// Sheet closed after saving: refresh the list behind it.
watch(
  () => route.name,
  (newName, oldName) => {
    if (newName === "homeClients" && oldName === "formClients") getClients();
  }
);

const initialsOf = (name = "") => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
};

onMounted(() => {
  getClients();
});

watch(pageNumber, () => {
  getClients();
});

watch(pageSize, () => {
  pageNumber.value = 1;
  getClients();
});

const getClientByName = async (name) => {
  if (!name) return;

  try {
    isLoading.value = true;
    clients.value = [];
    const { data } = await api.get(`/clients/${name}`);
    if (data) clients.value = data;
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

const getClients = async () => {
  try {
    isLoading.value = true;
    clients.value = [];
    const { data } = await api.get(
      `/clients?pageNumber=${pageNumber.value}&pageSize=${pageSize.value}`
    );
    if (data) {
      totalItems.value = data.totalItems;
      totalPages.value = data.totalPages;
      pageNumber.value = data.pageNumber;
      clients.value = data.items;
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

const addNewClient = () => {
  router.push({ name: "formClients" });
};

const updateClient = (idUpdate) => {
  router.push({ name: "formClients", params: { id: idUpdate } });
};

const deleteClient = async (id) => {
  const confirmed = await confirmDelete(
    "Excluir cliente?",
    "O cliente será apagado e não poderá ser recuperado."
  );
  if (!confirmed) return;

  await api.delete(`/clients/${id}`);
  toast.success("Cliente apagado.");
  getClients();
};

const addNewSale = (clientId) => {
  router.push({ name: "formSales", query: { clientId: clientId } });
};
</script>
