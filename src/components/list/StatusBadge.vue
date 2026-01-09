<script setup lang="ts">
import type { ItemStatus } from "../../state/shoppingList";

const props = defineProps<{
    status: ItemStatus;
}>();

const config: Record<
    ItemStatus,
    { label: string; className: string; dot: string }
> = {
    pendente: {
        label: "Pendente",
        className: "bg-gray-100 text-gray-700 border-gray-200",
        dot: "bg-gray-400",
    },
    achei: {
        label: "Achei",
        className: "bg-green-50 text-green-700 border-green-200",
        dot: "bg-green-500",
    },
    ja_tem: {
        label: "Já temos",
        className: "bg-blue-50 text-blue-700 border-blue-200",
        dot: "bg-blue-500",
    },
    em_falta: {
        label: "Em falta",
        className: "bg-red-50 text-red-700 border-red-200",
        dot: "bg-red-500",
    },
    muito_caro: {
        label: "Muito caro",
        className: "bg-orange-50 text-orange-700 border-orange-200",
        dot: "bg-orange-500",
    },
};
</script>

<template>
    <span
        class="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold"
        :class="config[props.status].className"
    >
        <span class="h-2 w-2 rounded-full" :class="config[props.status].dot" />
        {{ config[props.status].label }}
    </span>
</template>


