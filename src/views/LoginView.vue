<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const error = ref('')

const form = reactive({
  username: 'demo',
  password: '123456'
})

/**
 * 执行本地演示登录。
 * 登录成功后优先回到被拦截的目标页面，否则进入个人中心。
 */
function submitLogin() {
  const result = authStore.login(form.username, form.password)
  if (!result.ok) {
    error.value = result.message
    return
  }

  router.push(route.query.redirect || '/me')
}
</script>

<template>
  <section class="auth-card">
    <div class="page-title">
      <h1>用户登录</h1>
      <p>本项目采用本地演示账号逻辑，默认账号为 demo，密码为 123456。</p>
    </div>

    <form class="auth-form" @submit.prevent="submitLogin">
      <label>用户名<input v-model.trim="form.username" required maxlength="20" /></label>
      <label>密码<input v-model.trim="form.password" required type="password" maxlength="20" /></label>
      <p v-if="error" class="form-error">{{ error }}</p>
      <button class="primary-button" type="submit">登录</button>
      <RouterLink class="secondary-button" to="/register">注册新账号</RouterLink>
    </form>
  </section>
</template>
