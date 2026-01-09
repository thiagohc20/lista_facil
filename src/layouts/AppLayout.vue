<script setup lang="ts">
import { useRouter } from "vue-router";
import Button from "primevue/button";
import { useSession } from "../state/session";

const router = useRouter();
const { user, logout } = useSession();

function onLogout() {
    logout();
    router.push({ name: "landing" });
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
                <Button label="Sair" outlined @click="onLogout" />
            </div>
        </header>

        <main class="mx-auto w-full max-w-5xl px-4 py-5">
            <RouterView />
        </main>
    </div>
</template>


