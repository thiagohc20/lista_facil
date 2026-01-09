import { computed, ref, watch } from "vue";
import { readJson, writeJson } from "./storage";
import { useSession } from "./session";

// Status interno em PT-BR (persistido no storage)
export type ItemStatus =
    | "pendente"
    | "achei"
    | "ja_tem"
    | "em_falta"
    | "muito_caro";

export type ShoppingItem = {
    id: string;
    name: string;
    quantity?: number;
    price?: number;
    priceType?: "total" | "unidade";
    status: ItemStatus;
    // Quem marcou o status atual (última ação) e quando
    statusBy?: { name: string; initials: string };
    statusAt?: number;

    // Legado/compat: mantido para não quebrar dados antigos salvos
    foundBy?: { name: string; initials: string };
    createdAt: number;
    updatedAt: number;
};

export type ShoppingList = {
    id: string;
    name: string;
    items: ShoppingItem[];
    partnerInvited?: boolean;
    shareCode?: string;
    finishedAt?: number;
};

type ShoppingState = {
    activeListId: string | null;
    lists: ShoppingList[];
};

function storageKeyV2(userId: string) {
    return `lf_lists_${userId}`;
}

function createId(prefix: string) {
    return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function normalizeStatus(raw: unknown): ItemStatus {
    switch (raw) {
        case "pendente":
        case "achei":
        case "ja_tem":
        case "em_falta":
        case "muito_caro":
            return raw;
        // Legado (inglês)
        case "pending":
            return "pendente";
        case "found":
            return "achei";
        case "already_have":
            return "ja_tem";
        case "missing":
            return "em_falta";
        case "expensive":
            return "muito_caro";
        default:
            return "pendente";
    }
}

function initialsFromName(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    const first = parts[0]?.[0] ?? "";
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
    const initials = `${first}${last}`.toUpperCase();
    return initials || "?";
}

function normalizePerson(
    raw: unknown
): { name: string; initials: string } | undefined {
    if (!raw) return undefined;
    if (typeof raw === "string") {
        return { name: raw, initials: initialsFromName(raw) };
    }
    if (typeof raw === "object") {
        const anyRaw = raw as any;
        if (typeof anyRaw.name === "string") {
            return {
                name: anyRaw.name,
                initials:
                    typeof anyRaw.initials === "string" &&
                    anyRaw.initials.trim()
                        ? anyRaw.initials
                        : initialsFromName(anyRaw.name),
            };
        }
    }
    return undefined;
}

function normalizeQuantity(raw: unknown): number | undefined {
    if (raw === null || raw === undefined || raw === "") return undefined;
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
    if (typeof raw === "string") {
        const trimmed = raw.trim().replace(",", ".");
        if (!trimmed) return undefined;
        const num = Number(trimmed);
        if (Number.isFinite(num)) return num;
    }
    return undefined;
}

function normalizePrice(raw: unknown): number | undefined {
    if (raw === null || raw === undefined || raw === "") return undefined;
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
    if (typeof raw === "string") {
        const trimmed = raw.trim().replace(",", ".");
        if (!trimmed) return undefined;
        const num = Number(trimmed);
        if (Number.isFinite(num)) return num;
    }
    return undefined;
}

function normalizePriceType(raw: unknown): "total" | "unidade" | undefined {
    if (raw === "total" || raw === "unidade") return raw;
    // Legado amigável (caso alguém tenha salvo texto)
    if (raw === "Total") return "total";
    if (raw === "Unidade") return "unidade";
    return undefined;
}

function normalizeList(l: ShoppingList): ShoppingList {
    return {
        ...l,
        shareCode:
            typeof (l as any).shareCode === "string" &&
            (l as any).shareCode.trim()
                ? (l as any).shareCode.trim()
                : undefined,
        items: (l.items || []).map((it) => ({
            ...it,
            status: normalizeStatus((it as any).status),
            foundBy: normalizePerson((it as any).foundBy),
            statusBy:
                normalizePerson((it as any).statusBy) ||
                (normalizeStatus((it as any).status) === "achei"
                    ? normalizePerson((it as any).foundBy)
                    : undefined),
            statusAt:
                typeof (it as any).statusAt === "number" &&
                Number.isFinite((it as any).statusAt)
                    ? (it as any).statusAt
                    : undefined,
            quantity: normalizeQuantity((it as any).quantity),
            price: normalizePrice((it as any).price),
            priceType: normalizePriceType((it as any).priceType),
        })),
    };
}

type SharedListSnapshot = {
    name: string;
    items: Array<{
        name: string;
        quantity?: number;
        price?: number;
        priceType?: "total" | "unidade";
    }>;
    createdAt: number;
};

function shareKey(code: string) {
    return `lf_share_${code}`;
}

function createShareCode(): string {
    // Formato semelhante ao exemplo (timestamp em ms)
    const base = Date.now().toString();
    return base;
}

function loadInitialState(): ShoppingState {
    return { activeListId: null, lists: [] };
}

const state = ref<ShoppingState>(loadInitialState());

const { user } = useSession();
const activeUserId = computed(() => user.value?.id || null);

function loadForUser(userId: string): ShoppingState {
    const v2 = readJson<ShoppingState | null>(storageKeyV2(userId), null);
    if (v2 && Array.isArray(v2.lists)) {
        const normalizedLists = v2.lists.map(normalizeList);
        const activeId =
            v2.activeListId &&
            normalizedLists.some((l) => l.id === v2.activeListId)
                ? v2.activeListId
                : normalizedLists[0]?.id ?? null;

        const next = { activeListId: activeId, lists: normalizedLists };
        // Persiste normalização (ex.: status legado em inglês/string em foundBy)
        writeJson(storageKeyV2(userId), next);
        return next;
    }

    // Não migramos automaticamente as chaves legadas globais para evitar "vazar" dados
    // de um usuário para outro no mesmo navegador.
    return { activeListId: null, lists: [] };
}

watch(
    activeUserId,
    (id) => {
        if (!id) {
            state.value = { activeListId: null, lists: [] };
            return;
        }
        state.value = loadForUser(id);
    },
    { immediate: true }
);

function persist() {
    const id = activeUserId.value;
    if (!id) return;
    writeJson(storageKeyV2(id), state.value);
}

const lists = computed(() => state.value.lists);
const activeListId = computed(() => state.value.activeListId);

const list = computed(() => {
    if (!state.value.activeListId) return null;
    return (
        state.value.lists.find((l) => l.id === state.value.activeListId) || null
    );
});

function ensureList(): ShoppingList {
    const l = list.value;
    if (!l) throw new Error("Shopping list not created");
    return l;
}

function setActiveList(id: string) {
    if (!state.value.lists.some((l) => l.id === id)) return;
    state.value.activeListId = id;
    persist();
}

function createList(
    name: string,
    options?: { copyFromListId?: string | null }
): string {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const baseName = name.trim() || "Minha lista";
    const now = Date.now();
    const id = createId("list");

    const source =
        options?.copyFromListId &&
        state.value.lists.find((l) => l.id === options.copyFromListId);

    const items: ShoppingItem[] = source
        ? source.items.map((it) => ({
              id: createId("item"),
              name: it.name,
              quantity: it.quantity,
              price: it.price,
              priceType: it.priceType,
              status: "pendente",
              foundBy: undefined,
              statusBy: undefined,
              statusAt: undefined,
              createdAt: now,
              updatedAt: now,
          }))
        : [];

    const newList: ShoppingList = {
        id,
        name: baseName,
        items,
        partnerInvited: false,
        shareCode: undefined,
    };

    state.value.lists.unshift(newList);
    state.value.activeListId = id;
    persist();
    return id;
}

function clearList() {
    // Mantém compatibilidade: "Apagar lista" remove a lista ATIVA.
    if (!activeUserId.value) return;
    if (!state.value.activeListId) return;
    const id = state.value.activeListId;
    state.value.lists = state.value.lists.filter((l) => l.id !== id);
    state.value.activeListId = state.value.lists[0]?.id ?? null;
    persist();
}

function addItem(payload: {
    name: string;
    quantity?: number | null;
    price?: number | null;
    priceType?: "total" | "unidade";
}) {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const now = Date.now();
    const l = ensureList();

    const quantity = normalizeQuantity(payload.quantity);
    const price = normalizePrice(payload.price);
    const priceType = price ? normalizePriceType(payload.priceType) : undefined;

    l.items.unshift({
        id: createId("item"),
        name: payload.name.trim(),
        quantity,
        price,
        priceType,
        status: "pendente",
        foundBy: undefined,
        statusBy: undefined,
        statusAt: undefined,
        createdAt: now,
        updatedAt: now,
    });

    persist();
}

function updateItem(
    id: string,
    patch: Partial<
        Pick<ShoppingItem, "name" | "quantity" | "price" | "priceType">
    >
) {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const now = Date.now();
    const l = ensureList();
    const item = l.items.find((i) => i.id === id);
    if (!item) return;

    if (typeof patch.name === "string") item.name = patch.name.trim();
    if (typeof patch.quantity === "number")
        item.quantity = Number.isFinite(patch.quantity)
            ? patch.quantity
            : undefined;
    if (typeof patch.price === "number")
        item.price = Number.isFinite(patch.price) ? patch.price : undefined;
    if (patch.priceType === "total" || patch.priceType === "unidade")
        item.priceType = patch.priceType;
    item.updatedAt = now;

    persist();
}

function removeItem(id: string) {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const l = ensureList();
    l.items = l.items.filter((i) => i.id !== id);
    persist();
}

function setItemStatus(
    id: string,
    status: ItemStatus,
    by?: { name: string; initials: string }
) {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const now = Date.now();
    const l = ensureList();
    const item = l.items.find((i) => i.id === id);
    if (!item) return;
    item.status = status;
    item.statusAt = now;
    item.statusBy = by || item.statusBy;
    if (status === "achei") item.foundBy = item.statusBy || item.foundBy;
    else item.foundBy = undefined;
    item.updatedAt = now;
    persist();
}

function invitePartner() {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const l = ensureList();
    l.partnerInvited = true;
    if (!l.shareCode) l.shareCode = createShareCode();

    const snapshot: SharedListSnapshot = {
        name: l.name,
        createdAt: Date.now(),
        items: (l.items || []).map((it) => ({
            name: it.name,
            quantity: it.quantity,
            price: it.price,
            priceType: it.priceType,
        })),
    };
    writeJson(shareKey(l.shareCode), snapshot);
    persist();
    return l.shareCode;
}

function importFromShareCode(codeRaw: string): string {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const code = codeRaw.trim();
    if (!code) throw new Error("Código inválido");

    const snapshot = readJson<SharedListSnapshot | null>(shareKey(code), null);
    if (!snapshot) throw new Error("Código não encontrado");

    const now = Date.now();
    const id = createId("list");
    const items: ShoppingItem[] = (snapshot.items || []).map((it) => ({
        id: createId("item"),
        name: it.name,
        quantity: it.quantity,
        price: it.price,
        priceType: it.priceType,
        status: "pendente",
        foundBy: undefined,
        statusBy: undefined,
        statusAt: undefined,
        createdAt: now,
        updatedAt: now,
    }));

    const newList: ShoppingList = {
        id,
        name: snapshot.name || "Lista compartilhada",
        items,
        partnerInvited: true,
        shareCode: undefined,
    };

    state.value.lists.unshift(newList);
    state.value.activeListId = id;
    persist();
    return id;
}

function finishShopping() {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const l = ensureList();
    l.finishedAt = Date.now();
    persist();
}

function reactivateShopping() {
    if (!activeUserId.value) throw new Error("Not authenticated");
    const l = ensureList();
    delete l.finishedAt;
    persist();
}

const hasList = computed(() => state.value.lists.length > 0);
const isFinished = computed(() => Boolean(list.value?.finishedAt));

export function useShoppingList() {
    return {
        list,
        lists,
        activeListId,
        hasList,
        isFinished,
        setActiveList,
        createList,
        clearList,
        addItem,
        updateItem,
        removeItem,
        setItemStatus,
        invitePartner,
        importFromShareCode,
        finishShopping,
        reactivateShopping,
    };
}
