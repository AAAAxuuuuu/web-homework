<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()
const error = ref('')

const form = reactive({
  username: '',
  password: '',
  nickname: '',
  contact: ''
})

/**
 * 注册本地演示用户。
 * 注册成功后自动登录，并跳转到个人中心。
 */
function submitRegister() {
  const result = authStore.register({ ...form })
  if (!result.ok) {
    error.value = result.message
    return
  }

  router.push('/me')
}
</script>

<template>
  <section class="auth-card">
    <div class="page-title">
      <h1>用户注册</h1>
      <p>注册信息只保存在当前浏览器本地，用于演示发布、编辑和个人中心功能。</p>
    </div>

    <form class="auth-form" @submit.prevent="submitRegister">
      <label>用户名<input v-model.trim="form.username" required minlength="3" maxlength="20" /></label>
      <label>密码<input v-model.trim="form.password" required type="password" minlength="6" maxlength="20" /></label>
      <label>昵称<input v-model.trim="form.nickname" maxlength="20" placeholder="不填则默认使用用户名" /></label>
      <label>联系方式<input v-model.trim="form.contact" required maxlength="40" /></label>
      <p v-if="error" class="form-error">{{ error }}</p>
      <button class="primary-button" type="submit">注册并登录</button>
      <RouterLink class="secondary-button" to="/login">已有账号，去登录</RouterLink>
    </form>
  </section>
</template>
