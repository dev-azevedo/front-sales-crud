<template>
  <form class="flex flex-col gap-3.5" @submit.prevent="!disabledSendBtn && !loading && signIn()">
    <div class="flex flex-col gap-1.5">
      <label for="signin-email" class="field-label">E-mail</label>
      <div class="field">
        <input
          id="signin-email"
          type="email"
          autocomplete="email"
          placeholder="voce@empresa.com"
          v-model="email"
        />
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label for="signin-password" class="field-label">Senha</label>
      <div class="field pr-1.5">
        <input
          id="signin-password"
          :type="typeInputPassword"
          autocomplete="current-password"
          placeholder="Sua senha"
          v-model="password"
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

    <button
      type="submit"
      class="btn-primary mt-2 h-[52px] rounded-[14px] text-base"
      :disabled="disabledSendBtn || loading"
    >
      <Spinner v-if="loading" size="h-5 w-5" />
      <span v-else>Entrar</span>
    </button>
    <router-link to="/" class="btn-ghost rounded-[14px] font-medium">
      Continuar sem entrar
    </router-link>
  </form>
</template>

<script setup>
import api from "@/services/Api";
import { computed, defineEmits, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import toast from "@/services/Toast";
import { authUser } from "@/store/authStore";
import Spinner from "@/components/Spinner/Main.vue";

const useAuthStore = authUser();
const router = useRouter();
const route = useRoute();
defineEmits(["styleInit"]);
const email = ref("");
const password = ref("");
const typeInputPassword = ref("password");
const loading = ref(false);

const disabledSendBtn = computed(() => !email.value || !password.value);

const signIn = async () => {
  try {
    loading.value = true;
    const { status, data } = await api.post("/auth/signin", {
      email: email.value,
      password: password.value,
    });

    useAuthStore.setUser(data);
    if (status === 200) {
      if (route.params?.callback) {
        return router.push(route.params.callback);
      }

      router.push("/");
    }
  } catch (err) {
    if (err?.response && err?.response?.data) {
      err.response.data.errors.map((error) =>
        toast.error(error.message, {
          autoClose: false,
        })
      );
    }
  } finally {
    loading.value = false;
  }
};
</script>
