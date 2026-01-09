<script setup lang="ts">
import { useRouter } from "vue-router";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import { ref } from "vue";
import { useSession } from "../state/session";
import { useShoppingList } from "../state/shoppingList";

const router = useRouter();
const { user, logout } = useSession();
const { importFromShareCode } = useShoppingList();

const codeOpen = ref(false);
const sharedCode = ref("");
const codeError = ref<string | null>(null);

function onLogout() {
    logout();
    router.push({ name: "landing" });
}

function openCodeDialog() {
    codeError.value = null;
    sharedCode.value = "";
    codeOpen.value = true;
}

function submitCode() {
    codeError.value = null;
    try {
        importFromShareCode(sharedCode.value);
        codeOpen.value = false;
        router.push({ name: "app.list" });
    } catch (e) {
        codeError.value =
            e instanceof Error ? e.message : "Não foi possível importar a lista.";
    }
}
</script>

<template>
    <div class="min-h-dvh">
        <header class="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
            <div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
                <div class="min-w-0">
                    <p class="text-sm font-extrabold text-primaryDark">listaFacil</p>
                    <p class="truncate text-xs text-gray-600">
                        Olá, <span class="font-semibold">{{ user?.name }}</span>
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <Button label="Colar código" outlined @click="openCodeDialog" />
                    <Button label="Sair" outlined @click="onLogout" />
                </div>
            </div>
        </header>

        <main class="mx-auto w-full max-w-5xl px-4 py-5">
            <RouterView />
        </main>
    </div>

    <Dialog
        v-model:visible="codeOpen"
        modal
        header="Código compartilhado"
        :style="{ width: '28rem' }"
    >
        <div class="space-y-3">
            <p class="text-sm text-gray-700">
                Cole o código que seu parceiro compartilhou.
            </p>
            <InputText
                v-model="sharedCode"
                placeholder="Ex: 1767917654358"
                class="w-full font-mono"
            />
            <div
                v-if="codeError"
                class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
            >
                {{ codeError }}
            </div>
        </div>
        <template #footer>
            <div class="flex justify-end gap-2">
                <Button label="Cancelar" outlined @click="codeOpen = false" />
                <Button label="Importar" @click="submitCode" />
            </div>
        </template>
    </Dialog>
</template>


