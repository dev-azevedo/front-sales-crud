<template>
  <div>
    <BaseHome
      title="Produtos"
      :subtitle="subtitle"
      placeholder="Buscar pelo nome do produto"
      newLabel="Novo produto"
      :newItem="addNewProduct"
      :searchItem="getProductByDescription"
      @resetGet="getProducts"
    >
      <template v-slot:lista>
        <SkeletonLoading v-if="isLoading" variant="cards" :rows="8" />

        <div
          v-else-if="products.length == 0"
          class="card flex flex-col items-center gap-2 px-[22px] py-12 text-center"
        >
          <span class="text-headline">Nenhum produto encontrado</span>
          <span class="text-sm text-muted"
            >Cadastre o primeiro produto ou tente outra busca.</span
          >
        </div>

        <div v-else class="flex flex-col gap-4">
          <div
            class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
          >
            <article
              v-for="product in products"
              :key="product.id"
              class="card flex flex-col overflow-hidden border border-line"
            >
              <div class="aspect-[4/3] w-full border-b border-line bg-canvas">
                <img
                  v-if="product.pathImage"
                  :src="product.pathImage"
                  :alt="product.description"
                  class="h-full w-full object-cover"
                />
                <div
                  v-else
                  class="flex h-full w-full items-center justify-center bg-brand-soft text-brand"
                >
                  <i class="bi bi-box-seam text-4xl" aria-hidden="true"></i>
                </div>
              </div>

              <div class="flex flex-grow flex-col gap-1 p-4">
                <h2
                  class="truncate text-[15px] font-semibold"
                  :title="product.description"
                >
                  {{ product.description }}
                </h2>
                <span class="text-[15px] tabular-nums text-muted">{{
                  formatMoneyPtBr(product.unitaryValue)
                }}</span>
              </div>

              <div class="flex gap-1 px-4 pb-4">
                <button
                  type="button"
                  class="pressable inline-flex h-9 flex-grow items-center justify-center gap-1.5 rounded-[9px] bg-brand-soft px-3 text-[13px] font-semibold text-brand-dark hover:bg-[#D5EDE2]"
                  @click="addNewSale(product.id)"
                >
                  <i class="bi bi-bag-plus" aria-hidden="true"></i>
                  Vender
                </button>
                <button
                  type="button"
                  class="btn-icon"
                  aria-label="Editar produto"
                  title="Editar"
                  @click="updateProduct(product.id)"
                >
                  <i class="bi bi-pencil" aria-hidden="true"></i>
                </button>
                <button
                  type="button"
                  class="btn-icon-danger"
                  aria-label="Excluir produto"
                  title="Excluir"
                  @click="deleteProduct(product.id)"
                >
                  <i class="bi bi-trash3" aria-hidden="true"></i>
                </button>
              </div>
            </article>
          </div>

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
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { confirmDelete } from "@/services/Confirm";
import { formatMoneyPtBr } from "@/services/Helper";
import Pagination from "@/components/Pagination/Main.vue";
import SkeletonLoading from "@/components/SkeletonLoading/Main.vue";
import toast from "@/services/Toast";

const router = useRouter();
const route = useRoute();

const products = ref([]);
const totalItems = ref(0);
const totalPages = ref(0);
const pageNumber = ref(1);
const pageSize = ref(10);
const isLoading = ref(false);

const subtitle = computed(() => {
  if (isLoading.value) return "Carregando…";
  if (!totalItems.value) return "";
  return `${totalItems.value} ${totalItems.value === 1 ? "produto cadastrado" : "produtos cadastrados"}`;
});

// Sheet closed after saving: refresh the list behind it.
watch(
  () => route.name,
  (newName, oldName) => {
    if (newName === "homeProducts" && oldName === "formProducts") getProducts();
  }
);


onMounted(() => {
  getProducts();
});

watch(pageNumber, () => {
  getProducts();
});

watch(pageSize, () => {
  pageNumber.value = 1;
  getProducts();
});

const getProductByDescription = async (description) => {
  if (!description) return;

  try {
    isLoading.value = true;
    products.value = [];
    const { data } = await api.get(`/products/${description}`);
    products.value = data;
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

const getProducts = async () => {
  try {
    isLoading.value = true;
    products.value = [];
    const { data } = await api.get(
      `/products?pageNumber=${pageNumber.value}&pageSize=${pageSize.value}`
    );

    totalItems.value = data.totalItems;
    totalPages.value = data.totalPages;
    pageNumber.value = data.pageNumber;
    products.value = data.items;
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

const addNewProduct = () => {
  router.push({ name: "formProducts" });
};

const updateProduct = (idUpdate) => {
  router.push({ name: "formProducts", params: { id: idUpdate } });
};

const deleteProduct = async (id) => {
  const confirmed = await confirmDelete(
    "Excluir produto?",
    "O produto será apagado e não poderá ser recuperado."
  );
  if (!confirmed) return;

  await api.delete(`/products/${id}`);
  toast.success("Produto apagado.");
  getProducts();
};

const addNewSale = (productId) => {
  router.push({ name: "formSales", query: { productId: productId } });
};
</script>

<style lang="scss" scoped></style>
