<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import { useSession } from "../state/session";

const router = useRouter();
const { login } = useSession();

const name = ref("");
const phone = ref("");
const loading = ref(false);
const error = ref<string | null>(null);

const phoneDigits = computed(() => phone.value.replace(/\D/g, ""));

function validate() {
    if (!name.value.trim()) return "Informe seu nome.";
    if (!phoneDigits.value) return "Informe seu número de telefone.";
    if (phoneDigits.value.length < 8)
        return "Telefone parece curto demais. Confira e tente novamente.";
    if (phoneDigits.value.includes("0000"))
        return "Erro simulado: não foi possível continuar. Tente novamente.";
    return null;
}

async function onSubmit() {
    error.value = null;
    const msg = validate();
    if (msg) {
        error.value = msg;
        return;
    }

    loading.value = true;
    try {
        await new Promise((r) => setTimeout(r, 700));
        await login({ name: name.value.trim(), phone: phoneDigits.value });
        await router.push({ name: "app.home" });
    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <div class="min-h-dvh bg-gray-50">
        <header class="border-b border-gray-100 bg-white">
            <div
                class="mx-auto flex max-w-md items-center justify-between px-4 py-4"
            >
                <p class="text-lg font-extrabold text-primaryDark">
                    listaFacil
                </p>
                <RouterLink custom :to="{ name: 'landing' }" v-slot="{ navigate }">
                    <Button label="Voltar" text @click="navigate" />
                </RouterLink>
            </div>
        </header>

        <main class="mx-auto max-w-md px-4 py-10">
            <section
                class="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
            >
                <h1 class="text-xl font-extrabold text-primaryDark">
                    Entrar / Criar conta
                </h1>
                <p class="mt-1 text-sm text-gray-700">
                    Apenas UI: salvamos localmente para simular uma sessão.
                </p>

                <form class="mt-6 space-y-4" @submit.prevent="onSubmit">
                    <label class="block">
                        <span
                            class="mb-1 block text-sm font-semibold text-gray-800"
                            >Nome</span
                        >
                        <InputText
                            v-model="name"
                            placeholder="Ex: Thiago"
                            autocomplete="name"
                            class="w-full"
                        />
                    </label>

                    <label class="block">
                        <span
                            class="mb-1 block text-sm font-semibold text-gray-800"
                            >Número de telefone</span
                        >
                        <InputText
                            v-model="phone"
                            placeholder="Ex: (11) 99999-9999"
                            inputmode="tel"
                            autocomplete="tel"
                            class="w-full"
                        />
                    </label>

                    <div
                        v-if="error"
                        class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                    >
                        {{ error }}
                    </div>

                    <Button
                        type="submit"
                        label="Continuar"
                        :loading="loading"
                        class="w-full"
                    />

                    <p class="text-xs text-gray-500">
                        Dica: se o telefone contiver “0000”, o erro será
                        simulado.
                    </p>
                </form>
            </section>
        </main>
    </div>
</template>
