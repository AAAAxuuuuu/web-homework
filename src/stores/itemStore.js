import { defineStore } from 'pinia'
import { seedItems } from '../data/seed'
import { useAuthStore } from './authStore'

const STORAGE_KEY = 'campus-barter-vue-items'
const FAVORITE_KEY = 'campus-barter-vue-favorites'
const STATUS_LIST = ['available', 'reserved', 'claimed']

/**
 * 从 localStorage 读取 JSON 数据。
 * 当数据不存在或解析失败时返回默认值，保证页面不会因为本地缓存异常而中断渲染。
 *
 * @param {string} key 本地存储键名
 * @param {unknown} fallback 默认值
 * @returns {unknown} 解析后的数据
 */
function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch (error) {
    console.warn('读取本地数据失败，已恢复为默认数据。', error)
    return fallback
  }
}

/**
 * 将状态序列化写入 localStorage。
 * 该项目仅用于课程演示，因此未加入加密、鉴权和服务端同步逻辑。
 *
 * @param {string} key 本地存储键名
 * @param {unknown} value 需要保存的数据
 */
function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

/**
 * 对历史数据进行兼容性补全。
 * 旧版本项目只保存 emoji 字段和 mine 字段，本函数为其补充封面类型和发布者编号。
 *
 * @param {Array<object>} items 物品列表
 * @returns {Array<object>} 兼容处理后的物品列表
 */
function normalizeItems(items) {
  return items.map((item) => ({
    ...item,
    imageType: item.imageType || 'emoji',
    imageData: item.imageData || '',
    ownerId: item.ownerId || (item.mine ? 'u-demo' : ''),
    tags: Array.isArray(item.tags) ? item.tags : String(item.tags || '').split(/[，,\s]+/).filter(Boolean),
    price: Number(item.price || 0),
    status: STATUS_LIST.includes(item.status) ? item.status : 'available'
  }))
}

/**
 * 将发布或编辑表单转换为 Store 中统一保存的物品字段。
 *
 * @param {object} form 表单数据
 * @returns {object} 标准化后的业务字段
 */
function buildItemPatch(form) {
  const isFree = form.priceType === '免费漂流'
  return {
    title: form.title.trim(),
    category: form.category,
    condition: form.condition,
    location: form.location.trim(),
    contact: form.contact.trim(),
    priceType: form.priceType,
    price: isFree ? 0 : Number(form.price || 0),
    imageType: form.imageType,
    image: form.imageType === 'emoji' ? form.image : '🖼️',
    imageData: form.imageType === 'photo' ? form.imageData : '',
    tags: String(form.tags || '').split(/[，,\s]+/).filter(Boolean),
    description: form.description.trim()
  }
}

export const useItemStore = defineStore('itemStore', {
  state: () => ({
    items: normalizeItems(readJson(STORAGE_KEY, seedItems)),
    favorites: readJson(FAVORITE_KEY, []),
    filters: {
      keyword: '',
      category: '全部',
      status: '全部',
      sort: 'newest'
    }
  }),

  getters: {
    categories: (state) => ['全部', ...new Set(state.items.map((item) => item.category))],
    totalCount: (state) => state.items.length,
    availableCount: (state) => state.items.filter((item) => item.status === 'available').length,
    claimedCount: (state) => state.items.filter((item) => item.status === 'claimed').length,
    favoriteItems: (state) => state.items.filter((item) => state.favorites.includes(item.id)),

    /**
     * 返回当前登录用户发布的物品。
     * 旧版演示数据使用 mine 字段标记“我的发布”，这里保留兼容逻辑。
     */
    myItems: (state) => {
      const authStore = useAuthStore()
      if (!authStore.currentUser) return []
      return state.items.filter(
        (item) => item.ownerId === authStore.currentUser.id || (authStore.currentUser.id === 'u-demo' && item.mine)
      )
    },

    /**
     * 根据关键词、分类、状态和排序方式生成列表页展示数据。
     * 过滤逻辑集中在 Store 中，页面组件只负责渲染结果，避免重复实现相同判断。
     */
    filteredItems: (state) => {
      const keyword = state.filters.keyword.trim().toLowerCase()
      const result = state.items.filter((item) => {
        const searchableText = `${item.title} ${item.description} ${item.tags.join(' ')}`.toLowerCase()
        const matchKeyword = !keyword || searchableText.includes(keyword)
        const matchCategory = state.filters.category === '全部' || item.category === state.filters.category
        const matchStatus = state.filters.status === '全部' || item.status === state.filters.status
        return matchKeyword && matchCategory && matchStatus
      })

      return result.sort((a, b) => {
        if (state.filters.sort === 'price') return Number(a.price) - Number(b.price)
        return new Date(b.createdAt) - new Date(a.createdAt)
      })
    }
  },

  actions: {
    persist() {
      writeJson(STORAGE_KEY, this.items)
      writeJson(FAVORITE_KEY, this.favorites)
    },

    setFilter(name, value) {
      if (Object.prototype.hasOwnProperty.call(this.filters, name)) {
        this.filters[name] = value
      }
    },

    resetFilters() {
      this.filters = { keyword: '', category: '全部', status: '全部', sort: 'newest' }
    },

    /**
     * 判断指定物品是否属于当前登录用户。
     *
     * @param {object | undefined} item 待判断的物品对象
     * @returns {boolean} 是否为当前用户发布
     */
    isOwnedByCurrentUser(item) {
      const authStore = useAuthStore()
      if (!item || !authStore.currentUser) return false
      return item.ownerId === authStore.currentUser.id || (authStore.currentUser.id === 'u-demo' && item.mine)
    },

    /**
     * 根据发布表单构造标准化物品对象。
     * 免费漂流类物品的价格固定为 0，发布者信息取自当前登录用户。
     *
     * @param {object} form 发布表单
     * @returns {string} 新物品编号
     */
    addItem(form) {
      const authStore = useAuthStore()
      if (!authStore.currentUser) throw new Error('请先登录后再发布物品。')

      const item = {
        ...buildItemPatch(form),
        id: `i${Date.now()}`,
        owner: authStore.currentUser.nickname || authStore.currentUser.username,
        ownerId: authStore.currentUser.id,
        status: 'available',
        createdAt: new Date().toISOString().slice(0, 10),
        mine: true
      }
      this.items.unshift(item)
      this.persist()
      return item.id
    },

    /**
     * 更新当前用户已发布的物品信息。
     * 只有发布者本人可以执行编辑操作，避免误改其他同学发布的演示数据。
     *
     * @param {string} id 物品编号
     * @param {object} form 编辑表单
     * @returns {boolean} 是否更新成功
     */
    updateItem(id, form) {
      const item = this.getItemById(id)
      if (!this.isOwnedByCurrentUser(item)) return false

      Object.assign(item, buildItemPatch(form))
      this.persist()
      return true
    },

    getItemById(id) {
      return this.items.find((item) => item.id === id)
    },

    /**
     * 切换当前登录用户的收藏状态。
     * 收藏属于用户行为，未登录状态下不允许写入收藏数据，避免游客操作被错误记录为正式用户数据。
     *
     * @param {string} id 物品编号
     * @returns {{ ok: boolean, requiresAuth?: boolean, message?: string }} 操作结果
     */
    toggleFavorite(id) {
      const authStore = useAuthStore()
      if (!authStore.currentUser) {
        return { ok: false, requiresAuth: true, message: '请先登录后再收藏物品。' }
      }

      this.favorites = this.favorites.includes(id)
        ? this.favorites.filter((itemId) => itemId !== id)
        : [...this.favorites, id]
      this.persist()
      return { ok: true }
    },

    /**
     * 修改指定物品的流转状态。
     * 系统目前支持三种状态：可认领、沟通中、已漂流。
     *
     * @param {string} id 物品编号
     * @param {'available' | 'reserved' | 'claimed'} status 目标状态
     */
    setItemStatus(id, status) {
      if (!STATUS_LIST.includes(status)) return

      const item = this.getItemById(id)
      if (!item) return

      item.status = status
      this.persist()
    },

    /**
     * 保留原有状态切换方法，避免其他组件调用时报错。
     * 状态流转顺序为：可认领 -> 沟通中 -> 已漂流 -> 可认领。
     *
     * @param {string} id 物品编号
     */
    toggleClaim(id) {
      const item = this.getItemById(id)
      if (!item) return

      const nextStatusMap = {
        available: 'reserved',
        reserved: 'claimed',
        claimed: 'available'
      }

      this.setItemStatus(id, nextStatusMap[item.status] || 'available')
    },

    resetDemoData() {
      this.items = normalizeItems(seedItems.map((item) => ({ ...item })))
      this.favorites = []
      this.resetFilters()
      this.persist()
    }
  }
})
