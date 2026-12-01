<template>
  <form class="flex flex-col gap-3.5" @submit.prevent="!disabledSendBtn && !loading && register()">
    <div class="flex flex-col gap-1.5">
      <label for="signup-name" class="field-label">Nome completo</label>
      <div class="field">
        <input
          id="signup-name"
          type="text"
          autocomplete="name"
          placeholder="Nome e sobrenome"
          v-model="fullName"
        />
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label for="signup-email" class="field-label">E-mail</label>
      <div class="field">
        <input
          id="signup-email"
          type="email"
          autocomplete="email"
          placeholder="voce@empresa.com"
          v-model.lazy="email"
        />
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label for="signup-password" class="field-label">Senha</label>
      <div class="field pr-1.5">
        <input
          id="signup-password"
          :type="typeInputPassword"
          autocomplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          v-model.lazy="password"
        />
            <button
              type="button"
              class="pressable flex h-10 w-10 items-center justify-center rounded-[10px] text-muted hover:bg-canvas"
              :aria-label="typeInputPassword === 'password' ? 'Mostrar senha' : 'Ocultar senha'"
              @click="typeInputPassword = typeInputPassword === 'password' ? 'text' : 'password'"
            >
              <i
                :class="['bi text-lg', typeInputPassword === 'password' ? 'bi-eye' : 'bi-eye-slash']"
                aria-hidden="true"
              ></i>
            </button>
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label for="signup-confirm" class="field-label">Confirme a senha</label>
      <div class="field pr-1.5">
        <input
          id="signup-confirm"
          :type="typeInputConfirmPassword"
          autocomplete="new-password"
          placeholder="Repita a senha"
          v-model.lazy="confirmPassword"
        />
            <button
              type="button"
              class="pressable flex h-10 w-10 items-center justify-center rounded-[10px] text-muted hover:bg-canvas"
              :aria-label="typeInputConfirmPassword === 'password' ? 'Mostrar senha' : 'Ocultar senha'"
              @click="typeInputConfirmPassword = typeInputConfirmPassword === 'password' ? 'text' : 'password'"
            >
              <i
                :class="['bi text-lg', typeInputConfirmPassword === 'password' ? 'bi-eye' : 'bi-eye-slash']"
                aria-hidden="true"
              ></i>
            </button>
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label for="signup-birth" class="field-label">Data de nascimento</label>
      <div class="field">
        <input
          id="signup-birth"
          type="text"
          inputmode="numeric"
          placeholder="dd/mm/aaaa"
          v-mask="'##/##/####'"
          v-model="birthOfDate"
        />
      </div>
    </div>

    <span v-if="disabledSendBtn" class="text-[13px] text-muted"
      >Preencha todos os campos para criar a conta.</span
    >

    <button
      type="submit"
      class="btn-primary mt-2 h-[52px] rounded-[14px] text-base"
      :disabled="disabledSendBtn || loading"
    >
      <Spinner v-if="loading" size="h-5 w-5" />
      <span v-else>Criar conta</span>
    </button>
  </form>
</template>

<script setup>
import api from "@/services/Api";
import { computed, defineEmits, ref, watch } from "vue";
import toast from "@/services/Toast";
import { validateEmail, formatDate } from "@/services/Helper";
import Spinner from "@/components/Spinner/Main.vue";

const emit = defineEmits(["styleInit"]);

const fullName = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const birthOfDate = ref("");

const typeInputPassword = ref("password");
const typeInputConfirmPassword = ref("password");
const loading = ref(false);

const disabledSendBtn = computed(
  () =>
    !fullName.value ||
    fullName.value.split(" ").length < 2 ||
    !email.value ||
    !realEmail.value ||
    !password.value ||
    !confirmPassword.value ||
    !!passwordNotMatch.value ||
    !birthOfDate.value
);

const realEmail = computed(() => validateEmail(email.value));

const passwordNotMatch = computed(
  () =>
    password.value &&
    confirmPassword.value &&
    password.value !== confirmPassword.value
);

watch(email, () => {
  if (email.value && !realEmail.value) {
    toast.error("Email inválido. Preencha corretamente.", {
      autoClose: false,
    });
  }
});

watch([password, passwordNotMatch], () => {
  if (password.value && password.value.length < 8) {
    return toast.error(
      `Senha muito curta. Informe uma senha de pelo menos 8 caracteres.`,
      {
        autoClose: false,
      }
    );
  }

  if (passwordNotMatch.value) {
    return toast.error(`Senha incompativel. Preencha corretamente.`, {
      autoClose: false,
    });
  }
});

watch(birthOfDate, (newValue) => {
  if (newValue.includes("/")) {
    const [day, month, year] = newValue.split("/");

    if (!day || !month || !year) return false;

    if (month < 1 || month > 12) {
      birthOfDate.value = "";
      return toast.error(
        `Data inválida. Informe uma data de nascimento válida.`,
        {
          autoClose: false,
        }
      );
    }

    const daysInMonth = year && month && new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
      birthOfDate.value = "";
      return toast.error(
        `Data inválida. Informe uma data de nascimento válida.`,
        {
          autoClose: false,
        }
      );
    }

    // Validação do ano
    const currentYear = new Date().getFullYear();
    if ((year.length == 4 && year < 1900) || year > currentYear) {
      birthOfDate.value = "";
      return toast.error(
        `Data inválida. Informe uma data de nascimento válida.`,
        {
          autoClose: false,
        }
      );
    }
  }
});

const register = async () => {
  try {
    loading.value = true;

    const { status } = await api.post("/auth/signup", {
      email: email.value,
      password: password.value,
      confirmPassword: confirmPassword.value,
      dateOfBirth: formatDate(birthOfDate.value),
      userRole: 2,
      fullName: fullName.value,
    });

    if (status === 200) {
      toast.success(`Cadastrado realizado com sucesso!`, {
        autoClose: 3000,
      });
      emit("styleInit", false);
      return resetForm();
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  fullName.value = "";
  email.value = "";
  password.value = "";
  confirmPassword.value = "";
  birthOfDate.value = "";
};
</script>
