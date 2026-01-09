<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import { useRouter } from "vue-router";
import ShoppingListItem from "../components/list/ShoppingListItem.vue";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import SelectButton from "primevue/selectbutton";
import type { ItemStatus, ShoppingItem } from "../state/shoppingList";
import { useShoppingList } from "../state/shoppingList";
import { useSession } from "../state/session";

const router = useRouter();
const {
    list,
    hasList,
    isFinished,
    addItem,
    updateItem,
    removeItem,
    setItemStatus,
} =
    useShoppingList();
const { user } = useSession();

watchEffect(() => {
    if (!hasList.value || !list.value) router.replace({ name: "app.home" });
});

const addOpen = ref(false);
const editOpen = ref(false);
const viewOpen = ref(false);
const deleteOpen = ref(false);

const current = ref<ShoppingItem | null>(null);

const name = ref("");
const quantity = ref<number | null>(null);
const price = ref<number | null>(null);
const priceType = ref<"total" | "unidade">("total");
const formError = ref<string | null>(null);

const pageTitle = computed(() => list.value?.name || "Lista");
const statusLabel = computed(() => {
    const s = current.value?.status;
    if (!s) return "—";
    const map: Record<ItemStatus, string> = {
        pendente: "Pendente",
        achei: "Achei",
        ja_tem: "Já temos",
        em_falta: "Em falta",
        muito_caro: "Muito caro",
    };
    return map[s];
});

const statusAtLabel = computed(() => {
    const ts = current.value?.statusAt;
    if (!ts) return "";
    return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(new Date(ts));
});

const fairTotal = computed(() => {
    const items = list.value?.items ?? [];
    return items.reduce((sum, it) => {
        // Itens que não entram no total da feira
        if (it.status === "ja_tem" || it.status === "muito_caro" || it.status === "em_falta")
            return sum;
        if (it.price === undefined) return sum;

        const priceType = it.priceType ?? "total";
        const qty = it.quantity;
        const total = priceType === "unidade" && qty !== undefined ? it.price * qty : it.price;
        return sum + total;
    }, 0);
});

const fairTotalLabel = computed(() => {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(fairTotal.value);
});

const priceTypeOptions = [
    { label: "Total", value: "total" },
    { label: "Unidade", value: "unidade" },
] as const;

const priceLabel = computed(() => {
    const t = priceType.value === "unidade" ? "Unidade" : "Total";
    return `Preço (${t}) (opcional)`;
});

const priceViewLabel = computed(() => {
    const p = current.value?.price;
    if (p === undefined) return "—";
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(p);
});

const priceTypeViewLabel = computed(() => {
    const t = current.value?.priceType;
    if (!t) return "—";
    return t === "unidade" ? "Unidade" : "Total";
});

const totalCalculated = computed(() => {
    const item = current.value;
    if (!item || item.price === undefined) return undefined;

    const priceType = item.priceType ?? "total";
    const qty = item.quantity;

    if (priceType === "unidade" && qty !== undefined) return item.price * qty;
    return item.price;
});

const totalCalculatedLabel = computed(() => {
    const total = totalCalculated.value;
    if (total === undefined) return "—";
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(total);
});

function resetForm() {
    name.value = "";
    quantity.value = null;
    price.value = null;
    priceType.value = "total";
    formError.value = null;
}

function openAdd() {
    if (isFinished.value) return;
    resetForm();
    addOpen.value = true;
}

function openEdit(item: ShoppingItem) {
    if (isFinished.value) return;
    current.value = item;
    name.value = item.name;
    quantity.value = item.quantity ?? null;
    price.value = item.price ?? null;
    priceType.value = item.priceType ?? "total";
    formError.value = null;
    editOpen.value = true;
}

function openView(item: ShoppingItem) {
    current.value = item;
    viewOpen.value = true;
}

function openDelete(item: ShoppingItem) {
    if (isFinished.value) return;
    current.value = item;
    deleteOpen.value = true;
}

function submitAdd() {
    if (isFinished.value) return;
    formError.value = null;
    if (!name.value.trim()) {
        formError.value = "Informe o nome do item.";
        return;
    }
    if (quantity.value !== null && !Number.isFinite(quantity.value)) {
        formError.value = "Quantidade inválida.";
        return;
    }
    if (price.value !== null && !Number.isFinite(price.value)) {
        formError.value = "Preço inválido.";
        return;
    }

    addItem({
        name: name.value,
        quantity: quantity.value,
        price: price.value,
        priceType: price.value === null ? undefined : priceType.value,
    });
    addOpen.value = false;
}

function submitEdit() {
    if (!current.value) return;
    if (isFinished.value) return;
    formError.value = null;
    if (!name.value.trim()) {
        formError.value = "Informe o nome do item.";
        return;
    }
    if (quantity.value !== null && !Number.isFinite(quantity.value)) {
        formError.value = "Quantidade inválida.";
        return;
    }
    if (price.value !== null && !Number.isFinite(price.value)) {
        formError.value = "Preço inválido.";
        return;
    }
    updateItem(current.value.id, {
        name: name.value,
        quantity: quantity.value ?? undefined,
        price: price.value ?? undefined,
        priceType: price.value === null ? undefined : priceType.value,
    });
    editOpen.value = false;
}

function confirmDelete() {
    if (!current.value) return;
    if (isFinished.value) return;
    removeItem(current.value.id);
    deleteOpen.value = false;
}

function onStatus(item: ShoppingItem, status: ItemStatus) {
    if (isFinished.value) return;

    const name = user.value?.name?.trim();
    const initials = name
        ? name
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0])
              .join("")
              .toUpperCase()
        : "?";

    setItemStatus(item.id, status, name ? { name, initials } : undefined);
}
</script>

<template>
    <div class="space-y-4">
        <div
            v-if="isFinished"
            class="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800"
        >
            Lista finalizada: você pode visualizar os itens, mas não pode editar ou excluir.
        </div>

        <header class="space-y-3">
            <div class="flex justify-end gap-2">
                <Button
                    label="Voltar"
                    outlined
                    @click="router.push({ name: 'app.home' })"
                />
                <Button
                    label="Adicionar"
                    :disabled="isFinished"
                    @click="openAdd"
                />
            </div>

            <div
                class="rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm"
            >
                <p class="text-xs font-semibold text-gray-600">Total da feira</p>
                <p class="mt-1 text-lg font-extrabold text-primaryDark">
                    {{ fairTotalLabel }}
                </p>
            </div>

            <div>
                <h1 class="text-xl font-extrabold text-primaryDark">
                    {{ pageTitle }}
                </h1>
                <p class="mt-1 text-sm text-gray-700">
                    Deslize o item para a direita para ações rápidas.
                </p>
            </div>
        </header>

        <section v-if="list && list.items.length" class="space-y-3">
            <ShoppingListItem
                v-for="item in list.items"
                :key="item.id"
                :item="item"
                :readonly="isFinished"
                @status="onStatus(item, $event)"
                @edit="openEdit(item)"
                @delete="openDelete(item)"
                @view="openView(item)"
            />
        </section>

        <section
            v-else
            class="rounded-3xl border border-gray-200 bg-white p-5 text-center shadow-sm"
        >
            <p class="text-sm font-bold text-gray-900">Sua lista está vazia</p>
            <p class="mt-1 text-sm text-gray-700">
                {{
                    isFinished
                        ? "Esta lista foi finalizada."
                        : "Adicione o primeiro item para começar."
                }}
            </p>
            <div v-if="!isFinished" class="mt-4 flex justify-center">
                <Button label="Adicionar item" @click="openAdd" />
            </div>
        </section>

        <Dialog
            v-model:visible="addOpen"
            modal
            header="Adicionar item"
            :style="{ width: '28rem' }"
        >
            <div class="space-y-4">
                <label class="block">
                    <span class="mb-1 block text-sm font-semibold text-gray-800"
                        >Nome</span
                    >
                    <InputText
                        v-model="name"
                        placeholder="Ex: Arroz"
                        class="w-full"
                    />
                </label>
                <label class="block">
                    <span class="mb-1 block text-sm font-semibold text-gray-800"
                        >Quantidade (opcional)</span
                    >
                    <InputNumber
                        v-model="quantity"
                        :min="1"
                        :useGrouping="false"
                        placeholder="Ex: 2"
                        class="w-full"
                        inputClass="w-full"
                    />
                </label>

                <div class="space-y-2">
                    <span class="block text-sm font-semibold text-gray-800">
                        {{ priceLabel }}
                    </span>
                    <SelectButton
                        v-model="priceType"
                        :options="priceTypeOptions"
                        optionLabel="label"
                        optionValue="value"
                    />
                    <InputNumber
                        v-model="price"
                        mode="currency"
                        currency="BRL"
                        locale="pt-BR"
                        :min="0"
                        :useGrouping="true"
                        placeholder="Ex: R$ 12,99"
                        class="w-full"
                        inputClass="w-full"
                    />
                </div>
                <p
                    v-if="formError"
                    class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                >
                    {{ formError }}
                </p>
            </div>
            <template #footer>
                <div class="flex justify-end gap-2">
                    <Button label="Cancelar" outlined @click="addOpen = false" />
                    <Button label="Adicionar" @click="submitAdd" />
                </div>
            </template>
        </Dialog>

        <Dialog
            v-model:visible="editOpen"
            modal
            header="Editar item"
            :style="{ width: '28rem' }"
        >
            <div class="space-y-4">
                <label class="block">
                    <span class="mb-1 block text-sm font-semibold text-gray-800"
                        >Nome</span
                    >
                    <InputText v-model="name" class="w-full" />
                </label>
                <label class="block">
                    <span class="mb-1 block text-sm font-semibold text-gray-800"
                        >Quantidade (opcional)</span
                    >
                    <InputNumber
                        v-model="quantity"
                        :min="1"
                        :useGrouping="false"
                        class="w-full"
                        inputClass="w-full"
                    />
                </label>

                <div class="space-y-2">
                    <span class="block text-sm font-semibold text-gray-800">
                        {{ priceLabel }}
                    </span>
                    <SelectButton
                        v-model="priceType"
                        :options="priceTypeOptions"
                        optionLabel="label"
                        optionValue="value"
                    />
                    <InputNumber
                        v-model="price"
                        mode="currency"
                        currency="BRL"
                        locale="pt-BR"
                        :min="0"
                        :useGrouping="true"
                        class="w-full"
                        inputClass="w-full"
                    />
                </div>
                <p
                    v-if="formError"
                    class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                >
                    {{ formError }}
                </p>
            </div>
            <template #footer>
                <div class="flex justify-end gap-2">
                    <Button label="Cancelar" outlined @click="editOpen = false" />
                    <Button label="Salvar" @click="submitEdit" />
                </div>
            </template>
        </Dialog>

        <Dialog
            v-model:visible="viewOpen"
            modal
            header="Visualizar item"
            :style="{ width: '28rem' }"
        >
            <div class="space-y-2">
                <p class="text-sm text-gray-700">
                    <span class="font-semibold">Nome:</span>
                    {{ current?.name }}
                </p>
                <p class="text-sm text-gray-700">
                    <span class="font-semibold">Quantidade:</span>
                    {{ current?.quantity ?? "—" }}
                </p>
                <p class="text-sm text-gray-700">
                    <span class="font-semibold">Status:</span>
                    {{ statusLabel }}
                </p>
                <p class="text-sm text-gray-700">
                    <span class="font-semibold">Preço ({{ priceTypeViewLabel }}):</span>
                    {{ priceViewLabel }}
                </p>
                <p v-if="current?.price !== undefined" class="text-sm text-gray-700">
                    <span class="font-semibold">Total:</span>
                    {{ totalCalculatedLabel }}
                </p>

                <p
                    v-if="current?.statusAt"
                    class="text-sm text-gray-700"
                >
                    <span class="font-semibold">Marcado em:</span>
                    {{ statusAtLabel }}
                </p>
                <p
                    v-if="current?.statusBy"
                    class="text-sm text-gray-700"
                >
                    <span class="font-semibold">Marcado por:</span>
                    <span class="inline-flex items-center gap-2">
                        <Avatar
                            shape="circle"
                            :label="current?.statusBy?.initials"
                            class="bg-blue-100 text-blue-800"
                        />
                        {{ current?.statusBy?.name }}
                    </span>
                </p>
            </div>
            <template #footer>
                <div class="flex justify-end">
                    <Button label="Fechar" @click="viewOpen = false" />
                </div>
            </template>
        </Dialog>

        <Dialog
            v-model:visible="deleteOpen"
            modal
            header="Excluir item"
            :style="{ width: '28rem' }"
        >
            <p class="text-sm text-gray-700">
                Excluir <span class="font-semibold">{{ current?.name }}</span>?
            </p>
            <template #footer>
                <div class="flex justify-end gap-2">
                    <Button
                        label="Cancelar"
                        outlined
                        @click="deleteOpen = false"
                    />
                    <Button
                        label="Excluir"
                        severity="danger"
                        @click="confirmDelete"
                    />
                </div>
            </template>
        </Dialog>
    </div>
</template>


