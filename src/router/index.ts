import {
    createRouter,
    createWebHistory,
    type RouteRecordRaw,
} from "vue-router";
import { useSession } from "../state/session";

const routes: RouteRecordRaw[] = [
    {
        path: "/",
        name: "landing",
        component: () => import("../views/LandingView.vue"),
        meta: { public: true },
    },
    {
        path: "/auth",
        name: "auth",
        component: () => import("../views/AuthView.vue"),
        meta: { public: true, guestOnly: true },
    },
    {
        path: "/app",
        component: () => import("../layouts/AppLayout.vue"),
        meta: { requiresAuth: true },
        children: [
            {
                path: "",
                name: "app.home",
                component: () => import("../views/AppHomeView.vue"),
            },
            {
                path: "lista",
                name: "app.list",
                component: () => import("../views/AppListView.vue"),
            },
        ],
    },
    {
        path: "/:pathMatch(.*)*",
        redirect: "/",
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to) => {
    const { isAuthenticated } = useSession();

    const requiresAuth = Boolean(to.meta.requiresAuth);
    const guestOnly = Boolean(to.meta.guestOnly);

    if (requiresAuth && !isAuthenticated.value) return { name: "auth" };
    if (guestOnly && isAuthenticated.value) return { name: "app.home" };

    return true;
});

export default router;
