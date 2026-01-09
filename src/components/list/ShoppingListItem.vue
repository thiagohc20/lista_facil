<script setup lang="ts">
import { computed } from "vue";
import Button from "primevue/button";
import SwipeActions from "./SwipeActions.vue";
import StatusBadge from "./StatusBadge.vue";
import type { ItemStatus, ShoppingItem } from "../../state/shoppingList";

const props = defineProps<{
    item: ShoppingItem;
    readonly?: boolean;
}>();

const emit = defineEmits<{
    (e: "status", status: ItemStatus): void;
    (e: "edit"): void;
    (e: "delete"): void;
    (e: "view"): void;
}>();

const statusClass = computed(() => {
    switch (props.item.status) {
        case "achei":
            return "border-green-200 bg-green-50/40";
        case "ja_tem":
            return "border-blue-200 bg-blue-50/40";
        case "em_falta":
            return "border-red-200 bg-red-50/40";
        case "muito_caro":
            return "border-orange-200 bg-orange-50/40";
        default:
            return "border-gray-200 bg-white";
    }
});

const statusInfo = computed(() => {
    const by = props.item.statusBy;
    const at = props.item.statusAt;
    if (!by || !at) return null;

    const when = new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(new Date(at));

    return { by, when };
});

const priceInfo = computed(() => {
    if (props.item.price === undefined) return null;
    const formatted = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(props.item.price);
    const kind = props.item.priceType === "unidade" ? "Unidade" : "Total";
    return { formatted, kind };
});

const totalInfo = computed(() => {
    const item = props.item;
    if (item.price === undefined) return null;

    const priceType = item.priceType ?? "total";
    const qty = item.quantity;
    const total =
        priceType === "unidade" && qty !== undefined ? item.price * qty : item.price;

    const formatted = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(total);

    return { formatted };
});
</script>

<template>
    <SwipeActions
        :disabled="Boolean(readonly)"
        :statusDisabled="Boolean(readonly)"
        :message="
            item.status === 'achei'
                ? 'Eu achei esse item e adicionei ao nosso carrinho de compras'
                : ''
        "
        @select="emit('status', $event)"
    >
        <template #default="{ openOverlay }">
            <div
                class="flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 shadow-sm transition-colors"
                :class="statusClass"
            >
                <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-3">
                        <p class="truncate text-sm font-bold text-gray-900">
                            {{ item.name }}
                        </p>
                        <StatusBadge :status="item.status" />
                    </div>
                    <p
                        v-if="item.quantity !== undefined"
                        class="mt-1 text-xs text-gray-600"
                    >
                        Quantidade:
                        <span class="font-semibold">{{ item.quantity }}</span>
                    </p>
                    <p v-if="priceInfo" class="mt-1 text-xs text-gray-600">
                        Preço ({{ priceInfo.kind }}):
                        <span class="font-semibold">{{ priceInfo.formatted }}</span>
                    </p>
                    <p v-if="totalInfo" class="mt-1 text-xs text-gray-600">
                        Total:
                        <span class="font-semibold">{{ totalInfo.formatted }}</span>
                    </p>
                    <div
                        v-if="statusInfo"
                        class="mt-1 inline-flex flex-wrap items-center gap-2 text-xs text-gray-700"
                    >
                        <span class="font-semibold">Marcado por:</span>
                        <Avatar
                            shape="circle"
                            :label="statusInfo.by.initials"
                            class="bg-blue-100 text-blue-800"
                        />
                        <span class="font-semibold">{{ statusInfo.by.name }}</span>
                        <span class="text-gray-400">•</span>
                        <span class="font-semibold">{{ statusInfo.when }}</span>
                    </div>
                    <button
                        data-swipe-ignore
                        type="button"
                        class="mt-2 inline-flex items-center gap-2 rounded-lg bg-gray-50 px-2.5 py-1 text-xs font-bold text-gray-700 hover:bg-gray-100"
                        @click="openOverlay()"
                    >
                        Ações
                    </button>
                </div>
            </div>
        </template>

        <template #actions>
            <div class="grid grid-cols-3 gap-2">
                <Button
                    data-swipe-ignore
                    label="Ver"
                    outlined
                    class="w-full"
                    @click="emit('view')"
                />
                <Button
                    v-if="!readonly"
                    data-swipe-ignore
                    label="Editar"
                    outlined
                    class="w-full"
                    @click="emit('edit')"
                />
                <Button
                    v-else
                    data-swipe-ignore
                    label="Editar"
                    outlined
                    disabled
                    class="w-full"
                />
                <Button
                    v-if="!readonly"
                    data-swipe-ignore
                    label="Excluir"
                    severity="danger"
                    class="w-full"
                    @click="emit('delete')"
                />
                <Button
                    v-else
                    data-swipe-ignore
                    label="Excluir"
                    severity="danger"
                    disabled
                    class="w-full"
                />
            </div>
        </template>
    </SwipeActions>
</template>


