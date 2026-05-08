<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useItemStore } from '../stores/itemStore'
import { useAuthStore } from '../stores/authStore'

const route = useRoute()
const router = useRouter()
const store = useItemStore()
const authStore = useAuthStore()

const item = computed(() => store.getItemById(route.params.id))
const isFavorite = computed(() => item.value && store.favorites.includes(item.value.id))
const isMine = computed(() => item.value && store.isOwnedByCurrentUser(item.value))
const isPhotoCover = computed(() => item.value?.imageType === 'photo' && item.value?.imageData)

const statusText = computed(() => {
  const map = {
    available: '可认领',
    reserved: '沟通中',
    claimed: '已漂流'
  }
  return item.value ? map[item.value.status] : '未知'
})

/**
 * 执行收藏或取消收藏操作。
 * 收藏属于个人行为，未登录用户需要先进入登录页完成身份确认。
 */
function handleFavorite() {
  if (!item.value) return

  if (!authStore.isLoggedIn) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }

  store.toggleFavorite(item.value.id)
}

/**
 * 根据用户操作更新物品流转状态。
 * 详情页只负责触发状态变更，具体的数据修改与持久化逻辑统一交给 Store 处理。
 *
 * @param {'available' | 'reserved' | 'claimed'} status 目标状态
 */
function handleStatusChange(status) {
  if (item.value) {
    store.setItemStatus(item.value.id, status)
  }
}
</script>

<template>
  <section v-if="item" class="detail-card">
    <div class="detail-cover">
      <img v-if="isPhotoCover" :src="item.imageData" :alt="item.title" />
      <span v-else>{{ item.image }}</span>
    </div>

    <div>
      <p class="eyebrow">{{ item.category }} · {{ item.condition }}</p>
      <h1>{{ item.title }}</h1>
      <p class="detail-desc">{{ item.description }}</p>

      <div class="detail-list">
        <p>
          <strong>漂流状态：</strong>
          <span class="status" :class="item.status">{{ statusText }}</span>
        </p>
        <p>
          <strong>价格方式：</strong>
          {{ item.priceType }}
          <template v-if="item.price"> · {{ item.price }}元</template>
        </p>
        <p><strong>交接地点：</strong>{{ item.location }}</p>
        <p><strong>发布同学：</strong>{{ item.owner }}</p>
        <p><strong>联系方式：</strong>{{ item.contact }}</p>
        <p><strong>发布时间：</strong>{{ item.createdAt }}</p>
      </div>

      <div class="tag-row">
        <span v-for="tag in item.tags" :key="tag" class="tag">#{{ tag }}</span>
      </div>

      <div class="detail-actions">
        <button class="primary-button" type="button" @click="handleFavorite">
          {{ isFavorite ? '取消收藏' : '加入收藏' }}
        </button>

        <RouterLink v-if="isMine" class="secondary-button" :to="`/publish/${item.id}/edit`">
          编辑物品
        </RouterLink>

        <button
          v-if="isMine && item.status !== 'reserved'"
          class="secondary-button"
          type="button"
          @click="handleStatusChange('reserved')"
        >
          标记为沟通中
        </button>

        <button
          v-if="isMine && item.status !== 'claimed'"
          class="secondary-button"
          type="button"
          @click="handleStatusChange('claimed')"
        >
          标记为已漂流
        </button>

        <button
          v-if="isMine && item.status !== 'available'"
          class="secondary-button"
          type="button"
          @click="handleStatusChange('available')"
        >
          恢复为可认领
        </button>
      </div>
    </div>
  </section>

  <section v-else class="empty-box">
    物品不存在或已被删除。
    <button type="button" @click="router.push('/items')">返回物品列表</button>
  </section>
</template>
