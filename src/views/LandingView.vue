<script setup lang="ts">
import { RouterLink } from "vue-router";
import Button from "primevue/button";
</script>

<template>
    <div class="min-h-dvh bg-gray-50">
        <header class="border-b border-gray-100 bg-white">
            <div
                class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4"
            >
                <p class="text-lg font-extrabold text-primaryDark">
                    listaFacil
                </p>
                <div class="flex items-center gap-2">
                    <RouterLink
                        custom
                        :to="{ name: 'auth' }"
                        v-slot="{ navigate }"
                    >
                        <Button label="Entrar" text @click="navigate" />
                    </RouterLink>
                    <RouterLink
                        custom
                        :to="{ name: 'auth' }"
                        v-slot="{ navigate }"
                    >
                        <Button label="Começar" @click="navigate" />
                    </RouterLink>
                </div>
            </div>
        </header>

        <main class="mx-auto max-w-5xl px-4 py-10">
            <section class="grid gap-8 md:grid-cols-2 md:items-center">
                <div>
                    <h1
                        class="text-balance text-3xl font-extrabold tracking-tight text-primaryDark sm:text-4xl"
                    >
                        Lista de compras colaborativa, do jeito fácil.
                    </h1>
                    <p class="mt-3 text-pretty text-base text-gray-700">
                        Crie uma lista, compartilhe com seu parceiro e marque o
                        status dos itens enquanto faz as compras — tudo com um
                        visual simples e claro.
                    </p>

                    <div class="mt-6 flex flex-wrap items-center gap-3">
                        <RouterLink
                            custom
                            :to="{ name: 'auth' }"
                            v-slot="{ navigate }"
                        >
                            <Button
                                label="Criar minha lista"
                                @click="navigate"
                            />
                        </RouterLink>
                        <RouterLink
                            custom
                            :to="{ name: 'auth' }"
                            v-slot="{ navigate }"
                        >
                            <Button
                                label="Ver como funciona"
                                outlined
                                @click="navigate"
                            />
                        </RouterLink>
                    </div>
                </div>

                <div
                    class="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                    <div
                        class="img flex h-64 items-center justify-center rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 text-sm font-semibold text-gray-500"
                    >
                        Placeholder visual
                    </div>
                </div>
            </section>

            <section class="mt-12">
                <h2 class="text-lg font-extrabold text-primaryDark">
                    Por que usar o listaFacil?
                </h2>
                <div class="mt-4 grid gap-3 md:grid-cols-3">
                    <div
                        class="rounded-2xl border border-gray-200 bg-white p-4"
                    >
                        <p class="text-sm font-bold text-gray-900">
                            Lista simples
                        </p>
                        <p class="mt-1 text-sm text-gray-700">
                            Adicione itens rápido, com quantidade opcional e
                            status claro.
                        </p>
                    </div>
                    <div
                        class="rounded-2xl border border-gray-200 bg-white p-4"
                    >
                        <p class="text-sm font-bold text-gray-900">
                            Compartilhamento com parceiro
                        </p>
                        <p class="mt-1 text-sm text-gray-700">
                            Convide alguém para acompanhar e atualizar a lista
                            junto com você.
                        </p>
                    </div>
                    <div
                        class="rounded-2xl border border-gray-200 bg-white p-4"
                    >
                        <p class="text-sm font-bold text-gray-900">
                            Atualização em tempo real (simulada)
                        </p>
                        <p class="mt-1 text-sm text-gray-700">
                            Mudanças de status e itens refletem imediatamente no
                            app (mock local).
                        </p>
                    </div>
                </div>
            </section>

            <section class="mt-12 rounded-3xl bg-white p-6 shadow-sm">
                <div
                    class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div>
                        <p class="text-lg font-extrabold text-primaryDark">
                            Pronto para começar?
                        </p>
                        <p class="text-sm text-gray-700">
                            Crie sua lista e experimente o fluxo completo no
                            frontend.
                        </p>
                    </div>
                    <RouterLink
                        custom
                        :to="{ name: 'auth' }"
                        v-slot="{ navigate }"
                    >
                        <Button label="Começar agora" @click="navigate" />
                    </RouterLink>
                </div>
            </section>
        </main>
    </div>
</template>
