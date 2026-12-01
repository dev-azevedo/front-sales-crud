<template>
  <section>
    <BaseForm
      :title="titlePage"
      :register="registerProduct"
      :update="updateProduct"
      :disabledSendBtn="disabledSendBtn"
      :loadingRequest="isLoading"
      :hint="missingText"
    >
      <template v-slot:form>
        <div class="flex flex-col gap-2">
          <label for="product-description" class="field-label">Descrição</label>
          <div class="field">
            <input
              id="product-description"
              type="text"
              autocomplete="off"
              placeholder="Ex.: Café torrado 500 g"
              v-model="description"
              :disabled="isLoading"
            />
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label for="product-value" class="field-label">Valor unitário</label>
          <div class="field">
            <input
              id="product-value"
              type="text"
              inputmode="decimal"
              placeholder="R$ 0,00"
              class="tabular-nums"
              v-model.lazy="unitaryValue"
              :disabled="isLoading"
              v-money="money"
            />
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <span class="field-label">Imagem</span>
          <Dropzone
            titleDropzone="Arraste uma imagem ou clique para escolher"
            :files="listFilesUpload"
            @onFileUpload="($event) => (listFilesUpload = $event)"
            :isLoading="isLoading"
          />
        </div>
      </template>
    </BaseForm>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import BaseForm from "@/components/BaseForm/Main.vue";
import api from "@/services/Api";
import { useRoute, useRouter } from "vue-router";
import {
  getExtnsionFile,
  convertCurrencyToFloat,
  formatMoneyPtBr,
  urlToFile,
} from "@/services/Helper";
import Dropzone from "@/components/Dropzone/Main.vue";
import toast from "@/services/Toast";
import { VMoney } from "v-money";

const route = useRoute();
const router = useRouter();
const idUpdate = computed(() => route.params?.id);
const isLoading = ref(false);
const description = ref(null);
const unitaryValue = ref(null);

const listFilesUpload = ref([]);

const money = ref({
  decimal: ",",
  thousands: ".",
  prefix: "R$ ",
  precision: 2,
  masked: false,
});

const disabledSendBtn = computed(
  () => !description.value || !unitaryValue.value
);

const titlePage = computed(() =>
  idUpdate.value ? "Editar produto" : "Novo produto"
);

const missingText = computed(() => {
  if (!description.value) return "Informe a descrição do produto.";
  if (!unitaryValue.value) return "Informe o valor do produto.";
  return "";
});

onMounted(() => {
  if (idUpdate.value) {
    getProductById();
  }
});

const registerProduct = async () => {
  try {
    isLoading.value = true;
    const { status, data } = await api.post("/products", {
      description: description.value,
      unitaryValue: convertCurrencyToFloat(unitaryValue.value),
    });

    if (status == 201) {
      if (listFilesUpload.value.length > 0) {
        const status = await sendImageProduct(data.id);

        if (status == 200) {
          toast.success("Cadastrado com sucesso!", {
            autoClose: 2500,
          });

          description.value = null;
          unitaryValue.value = null;

          return setTimeout(() => {
            router.back();
          }, 2500);
        }
      }

      await removeImageProduct(data.id);

      toast.success("Cadastrado com sucesso!", {
        autoClose: 2500,
      });

      description.value = null;
      unitaryValue.value = null;

      return setTimeout(() => {
        router.back();
      }, 2500);
    }
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) => toast.error(error.message));
      return;
    }

    return toast.error("Algo deu errado. Tente novamente.");
  } finally {
    isLoading.value = false;
  }
};

const sendImageProduct = async (id) => {
  const formData = new FormData();

  listFilesUpload.value.forEach((item) => {
    formData.append("File", item);
  });

  formData.append("Id", id);

  try {
    const { status } = await api.post("/products/file", formData);
    return status;
  } catch (err) {
    console.log(err);
  }
};

const removeImageProduct = async (id) => {
  try {
    await api.delete(`/products/file/${id}`);
  } catch (err) {
    console.log(err);
  }
};

const updateProduct = async () => {
  try {
    isLoading.value = true;

    const { status } = await api.put("/products", {
      id: idUpdate.value,
      description: description.value,
      unitaryValue: convertCurrencyToFloat(unitaryValue.value),
    });

    if (status == 200) {
      if (listFilesUpload.value.length > 0) {
        try {
          const status = await sendImageProduct(idUpdate.value);

          if (status == 200) {
            toast.success("Atualizado com sucesso!", {
              autoClose: 2500,
            });

            description.value = null;
            unitaryValue.value = null;

            return setTimeout(() => {
              router.back();
            }, 2500);
          }
        } catch (err) {
          if (err?.response && err?.response?.data) {
            err.response.data.errors.map((error) => toast.error(error.message));
            return;
          }

          return toast.error("Algo deu errado. Tente novamente.");
        }
      }

      await removeImageProduct(idUpdate.value);

      toast.success("Atualizado com sucesso!", {
        autoClose: 2500,
      });
      description.value = null;
      unitaryValue.value = null;

      return setTimeout(() => {
        router.back();
      }, 2500);
    }
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) => toast.error(error.message));
      return;
    }

    return toast.error("Algo deu errado. Tente novamente.");
  } finally {
    isLoading.value = false;
  }
};

const getProductById = async () => {
  try {
    isLoading.value = true;
    const { data } = await api.get(`/products/${idUpdate.value}`);

    if (data) {
      description.value = data.description;
      unitaryValue.value = formatMoneyPtBr(data.unitaryValue);

      if (data.pathImage != null) {
        let fileName = data.pathImage.split("/");
        fileName = fileName[fileName.length - 1];

        const result = await api.get(data.pathImage);
        const ext = getExtnsionFile(result.headers["content-type"]);
        const mimeType = result.headers["content-type"];

        const file = await urlToFile(data.pathImage, fileName + ext, mimeType);
        listFilesUpload.value = [file];
      }
    }
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) => toast.error(error.message));
      return;
    }

    return toast.error("Algo deu errado. Tente novamente.");
  } finally {
    isLoading.value = false;
  }
};
</script>