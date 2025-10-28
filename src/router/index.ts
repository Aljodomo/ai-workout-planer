import {createRouter, createWebHistory} from 'vue-router'
import TheWorkout from "@/components/TheWorkout.vue";
import TheChat from "@/components/TheChat.vue";
import TheLiveActivity from "@/components/TheLiveActivity.vue";

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            name: "workout",
            path: "/workout",
            component: TheWorkout
        },
        {
            name: "chat",
            path: "/chat",
            component: TheChat
        },
        {
            name: "activity",
            path: "/activity",
            component: TheLiveActivity
        }
    ],
})

export default router
