<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

/**
 * 退出登录后返回首页，避免用户停留在需要登录权限的页面。
 */
function handleLogout() {
  authStore.logout()
  router.push('/')
}
</script>

<template>
  <header class="nav-header">
    <RouterLink to="/" class="brand">校园闲置物品漂流站</RouterLink>
    <nav class="nav-links" aria-label="主导航">
      <RouterLink to="/">首页</RouterLink>
      <RouterLink to="/items">物品列表</RouterLink>
      <RouterLink to="/publish">发布物品</RouterLink>
      <RouterLink to="/me">我的</RouterLink>
    </nav>
    <div class="nav-user">
      <template v-if="authStore.isLoggedIn">
        <span>{{ authStore.currentUser.nickname || authStore.currentUser.username }}</span>
        <button type="button" @click="handleLogout">退出</button>
      </template>
      <template v-else>
        <RouterLink to="/login">登录</RouterLink>
        <RouterLink to="/register">注册</RouterLink>
      </template>
    </div>
  </header>
</template>
