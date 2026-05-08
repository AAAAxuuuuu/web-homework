<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useItemStore } from '../stores/itemStore'
import { useAuthStore } from '../stores/authStore'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const store = useItemStore()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

// 收藏状态由全局 Store 中的 favorites 数组派生，保证不同页面展示结果一致。
const isFavorite = computed(() => store.favorites.includes(props.item.id))
const isMine = computed(() => store.isOwnedByCurrentUser(props.item))
const isPhotoCover = computed(() => props.item.imageType === 'photo' && props.item.imageData)

const statusText = computed(() => {
  const map = { available: '可认领', reserved: '沟通中', claimed: '已漂流' }
  return map[props.item.status] || '未知'
})

/**
 * 执行收藏或取消收藏操作。
 * 未登录用户会被引导至登录页，登录完成后可返回当前页面继续操作。
 */
function handleFavorite() {
  if (!authStore.isLoggedIn) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }

  store.toggleFavorite(props.item.id)
}
</script>

<template>
  <article class="item-card">
    <RouterLink :to="`/items/${item.id}`" class="item-cover" :aria-label="`查看${item.title}详情`">
      <img v-if="isPhotoCover" :src="item.imageData" :alt="item.title" />
      <span v-else>{{ item.image }}</span>
    </RouterLink>
    <div class="item-body">
      <div class="item-title-row">
        <RouterLink :to="`/items/${item.id}`" class="item-title">{{ item.title }}</RouterLink>
        <span class="status" :class="item.status">{{ statusText }}</span>
      </div>
      <p class="item-desc">{{ item.description }}</p>
      <div class="item-meta">
        <span>{{ item.category }}</span>
        <span>{{ item.condition }}</span>
        <span>{{ item.priceType }}<template v-if="item.price"> · {{ item.price }}元</template></span>
      </div>
      <div class="tag-row">
        <span v-for="tag in item.tags" :key="tag" class="tag">#{{ tag }}</span>
      </div>
      <div class="card-actions">
        <button class="text-button" type="button" @click="handleFavorite">
          {{ isFavorite ? '取消收藏' : '收藏' }}
        </button>
        <RouterLink v-if="isMine" class="text-button" :to="`/publish/${item.id}/edit`">
          编辑
        </RouterLink>
      </div>
    </div>
  </article>
</template>
