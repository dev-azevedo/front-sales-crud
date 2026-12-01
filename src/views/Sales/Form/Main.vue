<template>
  <section>
    <BaseForm
      :title="titlePage"
      :register="registerSale"
      :update="updateSale"
      :disabledSendBtn="disabledSendBtn"
      :loadingRequest="isLoading"
      :hint="missingText"
      registerLabel="Registrar venda"
    >
      <template v-slot:form>
        <div class="relative flex flex-col gap-2">
          <label for="sale-client" class="field-label">Cliente</label>

          <div
            v-if="clientId"
            class="flex min-h-[52px] items-center gap-3 rounded-[14px] bg-brand-soft pl-3 pr-2"
          >
            <span
              class="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white text-xs font-semibold text-brand-dark"
              aria-hidden="true"
              >{{ initialsOf(inputSearchClient) }}</span
            >
            <span class="flex-grow text-[15px] font-semibold">{{
              inputSearchClient
            }}</span>
            <button
              type="button"
              class="pressable h-9 rounded-[9px] px-3 text-[13px] font-semibold text-brand-dark hover:bg-white/60"
              :disabled="isLoading"
              @click="clearClient()"
            >
              Trocar
            </button>
          </div>

          <template v-else>
            <div class="field">
              <i class="bi bi-search text-sm text-muted" aria-hidden="true"></i>
              <input
                id="sale-client"
                type="text"
                autocomplete="off"
                placeholder="Digite o nome do cliente"
                v-model="inputSearchClient"
                :disabled="isLoading"
                role="combobox"
                :aria-expanded="showSugestClients"
                aria-controls="sale-client-list"
              />
            </div>
            <div
              v-if="showSugestClients"
              id="sale-client-list"
              role="listbox"
              class="flex flex-col rounded-[14px] border border-line bg-white/95 p-1.5 shadow-float"
            >
              <button
                v-for="client in clients"
                :key="client.id"
                type="button"
                role="option"
                class="pressable flex min-h-[48px] items-center gap-3 rounded-[10px] px-2.5 text-left hover:bg-canvas"
                @click="selectClient(client)"
              >
                <span
                  class="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-canvas text-[11px] font-semibold"
                  aria-hidden="true"
                  >{{ initialsOf(client.name) }}</span
                >
                <span class="flex flex-col">
                  <span class="text-sm font-semibold">{{ client.name }}</span>
                  <span v-if="client.city" class="text-xs text-muted">{{
                    client.city
                  }}</span>
                </span>
              </button>
              <span
                v-if="clients.length === 0"
                class="px-2.5 py-3 text-sm text-muted"
                >Nenhum cliente encontrado.</span
              >
            </div>
          </template>
        </div>

        <div class="relative flex flex-col gap-2">
          <label for="sale-product" class="field-label">Produto</label>

          <div
            v-if="product.id"
            class="flex min-h-[60px] items-center justify-between gap-3 rounded-[14px] border-2 border-brand bg-[#F3FAF7] pl-4 pr-2"
          >
            <span class="flex flex-col">
              <span class="text-[15px] font-semibold">{{
                inputSearchProduct
              }}</span>
              <span class="text-xs tabular-nums text-muted"
                >{{ formatMoneyPtBr(product.unitaryValue || 0) }} por
                unidade</span
              >
            </span>
            <button
              type="button"
              class="pressable h-9 rounded-[9px] px-3 text-[13px] font-semibold text-brand-dark hover:bg-white/60"
              :disabled="isLoading"
              @click="clearProduct()"
            >
              Trocar
            </button>
          </div>

          <template v-else>
            <div class="field">
              <i class="bi bi-search text-sm text-muted" aria-hidden="true"></i>
              <input
                id="sale-product"
                type="text"
                autocomplete="off"
                placeholder="Digite o nome do produto"
                v-model="inputSearchProduct"
                :disabled="isLoading"
                role="combobox"
                :aria-expanded="showSugestProducts"
                aria-controls="sale-product-list"
              />
            </div>
            <div
              v-if="showSugestProducts"
              id="sale-product-list"
              role="listbox"
              class="flex flex-col rounded-[14px] border border-line bg-white/95 p-1.5 shadow-float"
            >
              <button
                v-for="item in products"
                :key="item.id"
                type="button"
                role="option"
                class="pressable flex min-h-[48px] items-center justify-between gap-3 rounded-[10px] px-2.5 text-left hover:bg-canvas"
                @click="selectProduct(item)"
              >
                <span class="text-sm font-semibold">{{ item.description }}</span>
                <span class="text-sm tabular-nums text-muted">{{
                  formatMoneyPtBr(item.unitaryValue)
                }}</span>
              </button>
              <span
                v-if="products.length === 0"
                class="px-2.5 py-3 text-sm text-muted"
                >Nenhum produto encontrado.</span
              >
            </div>
          </template>
        </div>

        <div class="flex items-center justify-between gap-3">
          <label for="sale-qty" class="field-label">Quantidade</label>
          <div class="flex items-center gap-1 rounded-[14px] bg-hairline p-1">
            <button
              type="button"
              class="pressable flex h-11 w-11 items-center justify-center rounded-[10px] bg-white"
              aria-label="Diminuir quantidade"
              :disabled="isLoading || quantityProduct <= 1"
              @click="decrement()"
            >
              <i class="bi bi-dash-lg" aria-hidden="true"></i>
            </button>
            <input
              id="sale-qty"
              type="number"
              min="1"
              inputmode="numeric"
              class="w-14 bg-transparent text-center text-lg font-bold tabular-nums outline-none"
              v-model.number="quantityProduct"
              :disabled="isLoading"
            />
            <button
              type="button"
              class="pressable flex h-11 w-11 items-center justify-center rounded-[10px] bg-white"
              aria-label="Aumentar quantidade"
              :disabled="isLoading"
              @click="increment()"
            >
              <i class="bi bi-plus-lg" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </template>

      <template v-slot:summary>
        <div class="flex items-baseline justify-between">
          <span class="text-sm text-muted">{{ summaryLabel }}</span>
          <span
            class="text-[28px] font-bold tabular-nums tracking-[-0.02em]"
            aria-live="polite"
            >{{ formatMoneyPtBr(totalSale || 0) }}</span
          >
        </div>
      </template>
    </BaseForm>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import BaseForm from "@/components/BaseForm/Main.vue";
import api from "@/services/Api";
import { useRoute, useRouter } from "vue-router";
import { formatMoneyPtBr } from "@/services/Helper";
import { authUser } from "@/store/authStore";
import toast from "@/services/Toast";

const auth = authUser();
const route = useRoute();
const router = useRouter();
const idUpdate = computed(() => route.params?.id);
const isLoading = ref(false);

const quantityProduct = ref(1);

const inputSearchClient = ref("");
const clients = ref([]);
const clientId = ref("");
const showSugestClients = ref(false);

const inputSearchProduct = ref("");
const products = ref([]);
const product = reactive({ id: "", description: "", unitaryValue: "" });
const showSugestProducts = ref(false);

const totalSale = computed(() => quantityProduct.value * product.unitaryValue);
const titlePage = computed(() =>
  idUpdate.value ? "Editar venda" : "Nova venda"
);

const missingText = computed(() => {
  if (!clientId.value) return "Escolha um cliente para registrar.";
  if (!product.id) return "Escolha um produto para registrar.";
  if (!quantityProduct.value || quantityProduct.value < 1)
    return "Informe a quantidade.";
  return "";
});

const summaryLabel = computed(() =>
  product.id
    ? `${quantityProduct.value || 0} × ${formatMoneyPtBr(
        product.unitaryValue || 0
      )}`
    : "Total"
);

const initialsOf = (name = "") => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
};

const decrement = () => {
  quantityProduct.value = Math.max(1, Number(quantityProduct.value || 0) - 1);
};

const increment = () => {
  quantityProduct.value = Number(quantityProduct.value || 0) + 1;
};

const clearClient = () => {
  clientId.value = "";
  inputSearchClient.value = "";
};

const clearProduct = () => {
  product.id = "";
  product.description = "";
  product.unitaryValue = "";
  inputSearchProduct.value = "";
};

const disabledSendBtn = computed(
  () =>
    clientId.value == "" ||
    product.id == "" ||
    !quantityProduct.value ||
    quantityProduct.value < 1
);
const user = computed(() => auth.getUser);

onMounted(() => {
  if (idUpdate.value) {
    getSaleById();
  }

  if (route.query?.clientId) {
    getClientById(route.query.clientId);
  }
  if (route.query?.productId) {
    getProductById(route.query.productId);
  }
});

watch(inputSearchClient, (newValue) => {
  if (newValue.length >= 2 && clientId.value == "") {
    showSugestClients.value = true;
    return getClientByName();
  } else if (newValue.length < 2) {
    clientId.value = "";
  }
  showSugestClients.value = false;
});

watch(clientId, () => {
  showSugestClients.value = false;
});

watch(inputSearchProduct, (newValue) => {
  if (newValue.length >= 2 && product.id == "") {
    showSugestProducts.value = true;
    return getProductByDescription();
  }

  showSugestProducts.value = false;
  product.value = { id: "", description: "", unitaryValue: "" };
});

watch(() => product.id, () => {
  showSugestProducts.value = false;
});

const getClientByName = async () => {
  try {
    clients.value = [];
    const { data } = await api.get(`/clients/${inputSearchClient.value}`);
    clients.value = data;
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) => toast.error(error.message));

      return;
    }

    return toast.error("Algo deu errado. Tente novamente");
  }
};

const selectClient = (client) => {
  inputSearchClient.value = client.name;
  clientId.value = client.id;
  showSugestClients.value = false;
  clients.value = [];
};

const getProductByDescription = async () => {
  try {
    products.value = [];
    const { data } = await api.get(`/products/${inputSearchProduct.value}`);
    products.value = data;
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) => toast.error(error.message));
      return;
    }

    return toast.error("Algo deu errado. Tente novamente");
  }
};

const selectProduct = (productSelect) => {
  inputSearchProduct.value = productSelect.description;
  product.id = productSelect.id;
  product.unitaryValue = productSelect.unitaryValue;
  showSugestProducts.value = false;
  products.value = [];
};

const registerSale = async () => {
  if (!user.value.id) {
    toast.error("Você precisa estar logado para realizar esta operação");

    router.push({name: "init"});
  }

  try {
    isLoading.value = true;
    const { status } = await api.post("/sales", {
      clientId: clientId.value,
      productId: product.id,
      productQuantity: quantityProduct.value,
      userId: user.value.id,
    });

    if (status == 201) {
      toast.success("Cadastrado com sucesso!");

      inputSearchClient.value = "";
      clientId.value = "";
      inputSearchProduct.value = "";
      product.id = "";
      product.description = "";
      product.unitaryValue = "";
      quantityProduct.value = 0;

      router.back();
    }
  } catch (err) {
    if (
      err?.response &&
      err?.response?.data &&
      !err?.response?.data.includes("!DOCTYPE")
    ) {
      toast.error(err.response.data);
    }
  } finally {
    isLoading.value = false;
  }
};

const updateSale = async () => {
  isLoading.value = true;
    if (!user.value.id) {
      toast.error("Você precisa estar logado para realizar esta operação");

    router.push({name: "init"});
  }

  try {
    const { status } = await api.put("/sales", {
      id: idUpdate.value,
      clientId: clientId.value,
      productId: product.id,
      productQuantity: quantityProduct.value,
      userId: user.value.id,
    });

    if (status == 200) {
      toast.success("Atualizado com sucesso!");

      clientId.value = "";
      product.id = "";
      product.unitaryValue = 0;

      inputSearchClient.value = "";
      inputSearchProduct.value = "";
      quantityProduct.value = 0;

      router.back();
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

const getSaleById = async () => {
  try {
    isLoading.value = true;
    const { data } = await api.get(`/sales/${idUpdate.value}`);
    clientId.value = data.client.id;
    product.id = data.product.id;
    product.unitaryValue = data.product.unitaryValue;

    inputSearchClient.value = data.client.name;
    inputSearchProduct.value = data.product.description;
    quantityProduct.value = data.productQuantity;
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

const getClientById = async (id) => {
  try {
    isLoading.value = true;
    const { data } = await api.get(`/clients/${id}`);
    selectClient(data);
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

const getProductById = async (id) => {
  try {
    isLoading.value = true;
    const { data } = await api.get(`/products/${id}`);
    selectProduct(data);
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
</script>
