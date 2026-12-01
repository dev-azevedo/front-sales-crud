<template>
  <main class="flex min-h-screen flex-wrap items-stretch bg-canvas">
    <div
      class="flex flex-[1_1_420px] items-center justify-center px-6 py-12"
    >
      <div class="flex w-full max-w-[400px] flex-col gap-7">
        <router-link to="/" aria-label="EasyCaixa, ir para o painel">
          <BrandMark large />
        </router-link>

        <div class="flex flex-col gap-2">
          <h1 class="text-large-title">
            {{ styleInit ? "Crie sua conta" : "Bem-vindo de volta" }}
          </h1>
          <p class="text-base leading-normal text-muted">
            {{
              styleInit
                ? "Leva menos de um minuto."
                : "Entre para registrar e acompanhar suas vendas."
            }}
          </p>
        </div>

        <div class="segmented grid grid-cols-2" role="tablist" aria-label="Acesso">
          <button
            type="button"
            role="tab"
            class="!h-10"
            :aria-selected="!styleInit"
            @click="styleInit = false"
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            class="!h-10"
            :aria-selected="styleInit"
            @click="styleInit = true"
          >
            Criar conta
          </button>
        </div>

        <Transition name="page" mode="out-in">
          <SignUp v-if="styleInit" key="up" @styleInit="styleInit = $event" />
          <SignIn v-else key="in" @styleInit="styleInit = $event" />
        </Transition>
      </div>
    </div>

    <aside
      class="m-4 hidden min-h-[420px] flex-[1_1_420px] flex-col justify-between gap-10 rounded-[28px] bg-brand-deep p-14 text-white lg:flex"
    >
      <span
        class="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#9FDCC3]"
        >Seu caixa de vendas</span
      >
      <div class="flex flex-col gap-5">
        <p
          class="max-w-[520px] text-[44px] font-bold leading-[1.08] tracking-[-0.025em]"
        >
          Registre uma venda em segundos.
        </p>
        <p class="max-w-[460px] text-[17px] leading-normal text-[#CDEBDD]">
          Clientes, produtos e vendas no mesmo lugar, com o total calculado
          enquanto você digita.
        </p>
      </div>
      <ul class="flex flex-col gap-3">
        <li
          class="flex items-center gap-3.5 rounded-2xl bg-white/[0.08] px-4 py-3.5"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/[0.12]"
            ><i class="bi bi-bag" aria-hidden="true"></i
          ></span>
          <span class="text-[15px]">Venda com busca de cliente e produto</span>
        </li>
        <li
          class="flex items-center gap-3.5 rounded-2xl bg-white/[0.08] px-4 py-3.5"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/[0.12]"
            ><i class="bi bi-grid" aria-hidden="true"></i
          ></span>
          <span class="text-[15px]">Painel com quem mais compra</span>
        </li>
      </ul>
    </aside>
  </main>
</template>

<script setup>
import { ref } from "vue";
import SignIn from "./SignIn/Main.vue";
import SignUp from "./SignUp/Main.vue";
import BrandMark from "@/components/BrandMark/Main.vue";

const styleInit = ref(false);
</script>
