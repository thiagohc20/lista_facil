<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import Button from "primevue/button";
import type { ItemStatus } from "../../state/shoppingList";

const props = withDefaults(
    defineProps<{
        maxReveal?: number;
        disabled?: boolean;
        statusDisabled?: boolean;
        message?: string;
    }>(),
    {
        maxReveal: 196,
        disabled: false,
        statusDisabled: false,
        message: "",
    }
);

const emit = defineEmits<{
    (e: "select", status: ItemStatus): void;
}>();

const startX = ref<number | null>(null);
const startY = ref<number | null>(null);
const dragging = ref(false);
const translateX = ref(0);
const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);

const contentStyle = computed(() => ({
    transform: `translateX(${translateX.value}px)`,
    transition: dragging.value ? "none" : "transform 160ms ease",
}));

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
}

function close() {
    open.value = false;
    translateX.value = 0;
}

function reveal() {
    open.value = true;
    // Mantém um deslocamento pequeno só para dar feedback visual do swipe.
    translateX.value = Math.min(56, props.maxReveal);
}

function onPointerDown(e: PointerEvent) {
    if (props.disabled) return;
    if ((e.target as HTMLElement).closest("[data-swipe-ignore]")) return;

    startX.value = e.clientX;
    startY.value = e.clientY;
    dragging.value = true;
    rootEl.value?.setPointerCapture?.(e.pointerId);
}

function onPointerMove(e: PointerEvent) {
    if (!dragging.value || startX.value == null || startY.value == null) return;

    const dx = e.clientX - startX.value;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(e.clientY - startY.value);

    // Mobile: se o gesto está mais vertical que horizontal, deixa rolar a página.
    if (!open.value && absDy > absDx && absDy > 10) return;

    // Se está claramente horizontal, evita que o scroll "roube" o gesto.
    if (absDx > absDy && absDx > 10) e.preventDefault();

    if (dx <= 0 && !open.value) {
        translateX.value = 0;
        return;
    }

    const base = open.value ? props.maxReveal : 0;
    translateX.value = clamp(base + dx, 0, props.maxReveal);
}

function onPointerUp() {
    if (!dragging.value) return;
    dragging.value = false;

    if (translateX.value > props.maxReveal * 0.35) reveal();
    else close();

    startX.value = null;
    startY.value = null;

    // Garante que os cliques nos botões do overlay funcionem após um swipe.
    try {
        // pointerId pode não estar disponível aqui em todos os navegadores.
        // Mesmo assim, não falhar é o importante.
        // @ts-expect-error compat
        rootEl.value?.releasePointerCapture?.();
    } catch {
        // noop
    }
}

function select(status: ItemStatus) {
    emit("select", status);
    close();
}

watchEffect(() => {
    if (!open.value) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
        document.body.style.overflow = prev;
    };
});
</script>

<template>
    <div
        ref="rootEl"
        class="relative overflow-hidden rounded-2xl select-none"
        style="touch-action: pan-y"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
    >
        <div class="relative bg-white" :style="contentStyle">
            <slot :open="open" :close="close" :openOverlay="reveal" />
        </div>
    </div>

    <!-- Overlay fullscreen (mobile-first): aparece quando o swipe abre -->
    <Teleport to="body">
        <Transition
            enter-active-class="transition duration-150"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition duration-120"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div
                v-if="open"
                data-swipe-ignore
                class="fixed inset-0 z-[100] flex items-end justify-center bg-black/35 p-4 sm:items-center"
                @click.stop="close"
                @pointerdown.stop
            >
                <Transition
                    enter-active-class="transition duration-200 ease-out"
                    enter-from-class="translate-y-8 opacity-0"
                    enter-to-class="translate-y-0 opacity-100"
                    leave-active-class="transition duration-150 ease-in"
                    leave-from-class="translate-y-0 opacity-100"
                    leave-to-class="translate-y-8 opacity-0"
                >
                    <div
                        data-swipe-ignore
                        class="w-full max-w-md rounded-3xl bg-white p-4 shadow-2xl"
                        @click.stop
                        @pointerdown.stop
                    >
                        <p class="text-sm font-extrabold text-gray-900">
                            Atualizar status
                        </p>
                        <p class="mt-1 text-xs text-gray-600">
                            Toque em uma opção abaixo (ou toque fora para
                            fechar).
                        </p>

                        <div
                            v-if="message"
                            class="mt-4 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800"
                        >
                            {{ message }}
                        </div>

                        <div
                            v-if="!statusDisabled"
                            class="mt-4 grid grid-cols-2 gap-3"
                        >
                            <Button
                                data-swipe-ignore
                                label="Achei"
                                severity="success"
                                class="w-full"
                                type="button"
                                @click.stop="select('achei')"
                            />
                            <Button
                                data-swipe-ignore
                                label="Já temos"
                                severity="info"
                                class="w-full"
                                type="button"
                                @click.stop="select('ja_tem')"
                            />
                            <Button
                                data-swipe-ignore
                                label="Em falta"
                                severity="danger"
                                class="w-full"
                                type="button"
                                @click.stop="select('em_falta')"
                            />
                            <Button
                                data-swipe-ignore
                                label="Muito caro"
                                severity="warn"
                                class="w-full"
                                type="button"
                                @click.stop="select('muito_caro')"
                            />
                        </div>

                        <div class="mt-5 border-t border-gray-100 pt-4">
                            <p class="text-sm font-extrabold text-gray-900">
                                Ações
                            </p>
                            <div class="mt-3">
                                <slot name="actions" :close="close" />
                            </div>
                        </div>

                        <Button
                            data-swipe-ignore
                            label="Cancelar"
                            outlined
                            class="mt-4 w-full"
                            type="button"
                            @click.stop="close"
                        />
                    </div>
                </Transition>
            </div>
        </Transition>
    </Teleport>
</template>
