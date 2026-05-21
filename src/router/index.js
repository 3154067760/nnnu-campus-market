import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn } from '@/api/auth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/market',
    name: 'market',
    component: () => import('@/views/Market.vue'),
    meta: { title: '二手市场' },
  },
  {
    path: '/product/publish',
    name: 'product-publish',
    component: () => import('@/views/ProductPublish.vue'),
    meta: { title: '发布闲置', hideTabBar: true, requiresAuth: true },
  },
  {
    path: '/product/edit/:id',
    name: 'product-edit',
    component: () => import('@/views/ProductPublish.vue'),
    meta: { title: '编辑商品', hideTabBar: true, requiresAuth: true },
  },
  {
    path: '/product/:id',
    name: 'product-detail',
    component: () => import('@/views/ProductDetail.vue'),
    meta: { title: '商品详情', hideTabBar: true },
  },
  {
    path: '/wanted',
    name: 'wanted',
    component: () => import('@/views/WantedCircle.vue'),
    meta: { title: '求购圈' },
  },
  {
    path: '/wanted/publish',
    name: 'wanted-publish',
    component: () => import('@/views/WantedPublish.vue'),
    meta: { title: '发布求购', hideTabBar: true, requiresAuth: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', hideTabBar: true, guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', hideTabBar: true, guestOnly: true },
  },
  {
    path: '/messages',
    name: 'messages',
    component: () => import('@/views/MessageList.vue'),
    meta: { title: '我的私信', hideTabBar: true, requiresAuth: true },
  },
  {
    path: '/chat/:id',
    name: 'chat',
    component: () => import('@/views/Chat.vue'),
    meta: { title: '聊天', hideTabBar: true, requiresAuth: true },
  },
  {
    path: '/mine',
    name: 'mine',
    component: () => import('@/views/Mine.vue'),
    meta: { title: '我的' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isLoggedIn()) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }
  if (to.meta.guestOnly && isLoggedIn()) {
    return { name: 'mine' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 南师闲转` : '南师闲转'
})

export default router
