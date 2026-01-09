import { computed, ref } from "vue";
import { readJson, removeKey, writeJson } from "./storage";

export type SessionUser = {
    id: string;
    name: string;
    phone: string;
};

export type SessionLoginPayload = {
    name: string;
    phone: string;
};

type SessionStorageShape = {
    user: SessionUser | null;
};

const STORAGE_KEY = "lf_session";

function onlyDigits(value: string) {
    return value.replace(/\D/g, "");
}

function userIdFromPhone(phone: string) {
    return `user_${onlyDigits(phone)}`;
}

function normalizeUser(raw: unknown): SessionUser | null {
    if (!raw || typeof raw !== "object") return null;
    const anyRaw = raw as any;

    const name = typeof anyRaw.name === "string" ? anyRaw.name : "";
    const phone = typeof anyRaw.phone === "string" ? onlyDigits(anyRaw.phone) : "";
    if (!name || !phone) return null;

    const id =
        typeof anyRaw.id === "string" && anyRaw.id.trim()
            ? anyRaw.id
            : userIdFromPhone(phone);

    return { id, name, phone };
}

function loadInitialState(): SessionStorageShape {
    const stored = readJson<SessionStorageShape>(STORAGE_KEY, { user: null });
    const normalized = normalizeUser((stored as any)?.user);
    const next = { user: normalized };
    // Persistimos para garantir migração (sessões antigas sem id)
    writeJson(STORAGE_KEY, next);
    return next;
}

const state = ref<SessionStorageShape>(loadInitialState());

const user = computed(() => state.value.user);
const isAuthenticated = computed(() => Boolean(state.value.user));

function persist() {
    writeJson(STORAGE_KEY, state.value);
}

async function login(payload: SessionLoginPayload): Promise<void> {
    const phone = onlyDigits(payload.phone);
    state.value.user = {
        id: userIdFromPhone(phone),
        name: payload.name.trim(),
        phone,
    };
    persist();
}

function logout() {
    state.value.user = null;
    removeKey(STORAGE_KEY);
}

export function useSession() {
    return {
        user,
        isAuthenticated,
        login,
        logout,
    };
}
