import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

/*
 * 路由表采用懒加载方式组织页面组件。
 * 需要登录后访问的页面通过 meta.requiresAuth 统一声明，避免在每个页面重复判断登录状态。
 */
const routes = [
  { path: '/', name: 'home', component: () => import('../views/HomeView.vue'), meta: { title: '首页' } },
  { path: '/items', name: 'items', component: () => import('../views/ItemListView.vue'), meta: { title: '物品列表' } },
  { path: '/items/:id', name: 'detail', component: () => import('../views/ItemDetailView.vue'), meta: { title: '物品详情' } },
  { path: '/publish', name: 'publish', component: () => import('../views/PublishView.vue'), meta: { title: '发布物品', requiresAuth: true } },
  { path: '/publish/:id/edit', name: 'edit-item', component: () => import('../views/PublishView.vue'), meta: { title: '编辑物品', requiresAuth: true } },
  { path: '/me', name: 'me', component: () => import('../views/ProfileView.vue'), meta: { title: '我的记录', requiresAuth: true } },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { title: '登录' } },
  { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue'), meta: { title: '注册' } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if ((to.name === 'login' || to.name === 'register') && authStore.isLoggedIn) {
    return { name: 'me' }
  }

  return true
})

// 每次路由切换后同步浏览器标题，提升页面语义清晰度。
router.afterEach((to) => {
  document.title = `${to.meta.title || '页面'} - 校园闲置物品漂流平台`
})

export default router
