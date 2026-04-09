import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/random-string',
    },
    {
      path: '/random-string',
      name: 'random-string',
      component: () => import('@/views/RandomStringPage.vue'),
    },
  ],
})

export default router
