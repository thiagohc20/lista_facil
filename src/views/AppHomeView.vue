<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import SelectButton from "primevue/selectbutton";
import { useShoppingList } from "../state/shoppingList";

const router = useRouter();
const {
    list,
    lists,
    hasList,
    isFinished,
    createList,
    setActiveList,
    invitePartner,
    importFromShareCode,
    finishShopping,
    reactivateShopping,
    clearList,
} = useShoppingList();

const createOpen = ref(false);
const inviteOpen = ref(false);
const finishOpen = ref(false);

const listName = ref("Minha lista");
const copyFromListId = ref<string | null>(null);
const createMode = ref<"new" | "code">("new");
const sharedCode = ref("");
const createError = ref<string | null>(null);

const inviteCode = ref("");
const inviteCodeDisplay = computed(() => {
    if (inviteCode.value) return inviteCode.value;
    const l: any = list.value as any;
    return (
        l?.shareCode ||
        (list.value ? `${list.value.id}`.split("_").slice(-1)[0] : "")
    );
});

const createModeOptions: Array<{ label: string; value: "new" | "code" }> = [
    { label: "Criar nova", value: "new" },
    { label: "Colar código", value: "code" },
];

const cardClass = computed(() => {
    if (hasList.value && isFinished.value) {
        return "border-green-400 bg-green-100 ring-2 ring-green-200";
    }
    return "border-gray-200 bg-white";
});

function onCreate() {
    createError.value = null;

    if (createMode.value === "code") {
        try {
            importFromShareCode(sharedCode.value);
            createOpen.value = false;
            router.push({ name: "app.list" });
        } catch (e) {
            createError.value =
                e instanceof Error
                    ? e.message
                    : "Não foi possível importar a lista.";
        }
        return;
    }

    createList(listName.value, { copyFromListId: copyFromListId.value });
    createOpen.value = false;
    router.push({ name: "app.list" });
}

function onInvite() {
    inviteCode.value = invitePartner();
    inviteOpen.value = true;
}

function onFinish() {
    finishShopping();
    finishOpen.value = false;
}

function onReactivate() {
    reactivateShopping();
}

function onCreateNewList() {
    listName.value = "Minha lista";
    copyFromListId.value = list.value?.id ?? null;
    createMode.value = "new";
    sharedCode.value = "";
    createError.value = null;
    createOpen.value = true;
}

function openCreateEmpty() {
    listName.value = "Minha lista";
    copyFromListId.value = null;
    createMode.value = "new";
    sharedCode.value = "";
    createError.value = null;
    createOpen.value = true;
}

function openAndSelectList(id: string) {
    setActiveList(id);
    router.push({ name: "app.list" });
}
</script>

<template>
    <div class="space-y-4">
        <section
            class="rounded-3xl border p-5 shadow-sm transition-colors"
            :class="cardClass"
        >
            <h1 class="text-xl font-extrabold text-primaryDark">Minha lista</h1>
            <p class="mt-1 text-sm text-gray-700">
                Crie uma lista e compartilhe com seu parceiro.
            </p>

            <div v-if="!hasList" class="mt-6">
                <Button label="Criar lista" @click="openCreateEmpty" />
            </div>

            <div v-else class="mt-6 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="min-w-0">
                        <p class="truncate text-sm font-bold text-gray-900">
                            {{ list?.name }}
                        </p>
                        <p class="text-xs text-gray-600">
                            {{
                                isFinished
                                    ? "Compras finalizadas"
                                    : "Em andamento"
                            }}
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <Button
                            label="Ver itens"
                            outlined
                            @click="router.push({ name: 'app.list' })"
                        />
                        <Button
                            v-if="isFinished && lists.length <= 1"
                            label="Nova lista"
                            @click="onCreateNewList"
                        />
                    </div>
                </div>

                <div class="flex flex-wrap gap-2">
                    <Button
                        v-if="!isFinished"
                        outlined
                        label="Convidar parceiro"
                        @click="onInvite"
                    />
                    <Button
                        outlined
                        severity="success"
                        :label="
                            isFinished ? 'Reativar lista' : 'Finalizar compras'
                        "
                        @click="
                            isFinished ? onReactivate() : (finishOpen = true)
                        "
                    />
                    <Button
                        v-if="!isFinished"
                        text
                        severity="danger"
                        label="Apagar lista"
                        @click="clearList"
                    />
                </div>
            </div>
        </section>

        <section
            v-if="hasList && lists.length > 1"
            class="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
        >
            <div class="flex items-center justify-between gap-3">
                <h2 class="text-base font-extrabold text-primaryDark">
                    Minhas listas
                </h2>
                <Button label="Nova lista" @click="openCreateEmpty" />
            </div>

            <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                    v-for="l in lists"
                    :key="l.id"
                    type="button"
                    class="rounded-2xl border px-4 py-3 text-left transition hover:bg-gray-50"
                    :class="[
                        l.id === list?.id
                            ? 'border-primaryDark/30 bg-gray-50'
                            : 'border-gray-200 bg-white',
                        l.finishedAt ? 'ring-2 ring-green-200' : '',
                    ]"
                    @click="openAndSelectList(l.id)"
                >
                    <div class="flex items-start justify-between gap-3">
                        <div class="min-w-0">
                            <p class="truncate text-sm font-bold text-gray-900">
                                {{ l.name }}
                            </p>
                            <p class="mt-1 text-xs text-gray-600">
                                {{ l.items.length }} item(ns) •
                                {{
                                    l.finishedAt ? "Finalizada" : "Em andamento"
                                }}
                            </p>
                        </div>
                        <span
                            v-if="l.finishedAt"
                            class="rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-800"
                        >
                            ✓
                        </span>
                    </div>
                </button>
            </div>
        </section>

        <Dialog
            v-model:visible="createOpen"
            modal
            header="Criar lista"
            :style="{ width: '28rem' }"
        >
            <div class="space-y-4">
                <div class="space-y-2">
                    <p class="text-sm font-semibold text-gray-800">
                        Cole o código compartilhado ou crie uma nova
                    </p>
                    <SelectButton
                        v-model="createMode"
                        :options="createModeOptions"
                        optionLabel="label"
                        optionValue="value"
                    />
                </div>

                <div
                    v-if="createError"
                    class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                >
                    {{ createError }}
                </div>

                <div v-if="createMode === 'code'" class="space-y-2">
                    <label class="block">
                        <span
                            class="mb-1 block text-sm font-semibold text-gray-800"
                            >Cole o código compartilhado</span
                        >
                        <InputText
                            v-model="sharedCode"
                            placeholder="Ex: 1767917654358"
                            class="w-full font-mono"
                        />
                    </label>
                    <p class="text-xs text-gray-500">
                        Dica: o código aparece quando alguém clica em
                        <span class="font-semibold">Convidar parceiro</span>.
                    </p>
                </div>

                <template v-else>
                    <label class="block">
                        <span
                            class="mb-1 block text-sm font-semibold text-gray-800"
                            >Nome da lista</span
                        >
                        <InputText
                            v-model="listName"
                            placeholder="Ex: Supermercado"
                            class="w-full"
                        />
                    </label>

                    <div v-if="hasList" class="space-y-2">
                        <p class="text-sm font-semibold text-gray-800">
                            Copiar itens de
                        </p>
                        <div class="flex flex-wrap gap-2">
                            <button
                                type="button"
                                class="rounded-full border px-3 py-1.5 text-xs font-bold transition"
                                :class="
                                    copyFromListId === null
                                        ? 'border-primaryDark bg-primaryDark text-white'
                                        : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
                                "
                                @click="copyFromListId = null"
                            >
                                Não copiar
                            </button>
                            <button
                                v-for="l in lists"
                                :key="l.id"
                                type="button"
                                class="rounded-full border px-3 py-1.5 text-xs font-bold transition"
                                :class="
                                    copyFromListId === l.id
                                        ? 'border-primaryDark bg-primaryDark text-white'
                                        : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
                                "
                                @click="copyFromListId = l.id"
                            >
                                {{ l.name }}
                            </button>
                        </div>
                        <p class="text-xs text-gray-500">
                            Ao copiar, os itens entram como
                            <span class="font-semibold">Pendente</span>.
                        </p>
                    </div>
                </template>
            </div>
            <template #footer>
                <div class="flex justify-end gap-2">
                    <Button
                        label="Cancelar"
                        outlined
                        @click="createOpen = false"
                    />
                    <Button label="Criar" @click="onCreate" />
                </div>
            </template>
        </Dialog>

        <Dialog
            v-model:visible="inviteOpen"
            modal
            header="Convidar parceiro"
            :style="{ width: '28rem' }"
        >
            <p class="text-sm text-gray-700">
                Compartilhe este código com seu parceiro (simulado):
            </p>
            <p class="mt-3 rounded-2xl bg-gray-50 px-4 py-3 font-mono text-sm">
                {{ inviteCodeDisplay }}
            </p>
            <template #footer>
                <div class="flex justify-end">
                    <Button
                        label="Fechar"
                        outlined
                        @click="inviteOpen = false"
                    />
                </div>
            </template>
        </Dialog>

        <Dialog
            v-model:visible="finishOpen"
            modal
            header="Finalizar compras"
            :style="{ width: '28rem' }"
        >
            <p class="text-sm text-gray-700">
                Isso vai marcar a lista como finalizada (estado visual).
            </p>
            <template #footer>
                <div class="flex justify-end gap-2">
                    <Button
                        label="Cancelar"
                        outlined
                        @click="finishOpen = false"
                    />
                    <Button label="Finalizar" @click="onFinish" />
                </div>
            </template>
        </Dialog>
    </div>
</template>
