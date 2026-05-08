import { defineStore } from 'pinia'

const USER_KEY = 'campus-barter-vue-users'
const CURRENT_USER_KEY = 'campus-barter-vue-current-user'

const defaultUsers = [
  {
    id: 'u-demo',
    username: 'demo',
    password: '123456',
    nickname: '我',
    contact: 'QQ 100000'
  }
]

/**
 * 从本地存储中读取 JSON 数据。
 * 登录模块仅用于课程项目演示，数据保存在浏览器本地，不具备真实系统的安全能力。
 *
 * @param {string} key 本地存储键名
 * @param {unknown} fallback 读取失败时使用的默认值
 * @returns {unknown} 解析后的数据
 */
function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch (error) {
    console.warn('读取用户数据失败，已使用默认用户数据。', error)
    return fallback
  }
}

/**
 * 将指定数据写入浏览器本地存储。
 *
 * @param {string} key 本地存储键名
 * @param {unknown} value 需要保存的数据
 */
function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

/**
 * 移除用户对象中的密码字段，避免页面组件直接持有密码信息。
 *
 * @param {object | null} user 用户对象
 * @returns {object | null} 不含密码字段的用户对象
 */
function toPublicUser(user) {
  if (!user) return null
  const { password, ...publicUser } = user
  return publicUser
}

export const useAuthStore = defineStore('authStore', {
  state: () => ({
    users: readJson(USER_KEY, defaultUsers),
    currentUser: readJson(CURRENT_USER_KEY, null)
  }),

  getters: {
    isLoggedIn: (state) => Boolean(state.currentUser)
  },

  actions: {
    persist() {
      writeJson(USER_KEY, this.users)
      writeJson(CURRENT_USER_KEY, this.currentUser)
    },

    /**
     * 注册本地演示用户。
     * 用户名在本地用户表中保持唯一，注册成功后自动进入登录状态。
     *
     * @param {{ username: string, password: string, nickname: string, contact: string }} form 注册表单
     * @returns {{ ok: boolean, message?: string }} 注册结果
     */
    register(form) {
      const username = form.username.trim()
      const password = form.password.trim()
      const nickname = form.nickname.trim() || username
      const contact = form.contact.trim()

      if (username.length < 3) return { ok: false, message: '用户名至少需要 3 个字符。' }
      if (password.length < 6) return { ok: false, message: '密码至少需要 6 个字符。' }
      if (!contact) return { ok: false, message: '请填写联系方式，便于物品沟通。' }
      if (this.users.some((user) => user.username === username)) {
        return { ok: false, message: '该用户名已存在，请更换后重试。' }
      }

      const user = {
        id: `u${Date.now()}`,
        username,
        password,
        nickname,
        contact
      }
      this.users.push(user)
      this.currentUser = toPublicUser(user)
      this.persist()
      return { ok: true }
    },

    /**
     * 使用用户名和密码进行本地登录校验。
     *
     * @param {string} username 用户名
     * @param {string} password 密码
     * @returns {{ ok: boolean, message?: string }} 登录结果
     */
    login(username, password) {
      const user = this.users.find(
        (item) => item.username === username.trim() && item.password === password.trim()
      )

      if (!user) return { ok: false, message: '用户名或密码不正确。' }

      this.currentUser = toPublicUser(user)
      this.persist()
      return { ok: true }
    },

    /**
     * 退出当前登录状态。
     */
    logout() {
      this.currentUser = null
      this.persist()
    }
  }
})
