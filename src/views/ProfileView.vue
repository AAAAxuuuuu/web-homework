<script setup>
import { useItemStore } from '../stores/itemStore'
import { useAuthStore } from '../stores/authStore'
import ItemCard from '../components/ItemCard.vue'

const store = useItemStore()
const authStore = useAuthStore()
</script>

<template>
  <section class="page-title">
    <h1>我的漂流记录</h1>
    <p>
      当前登录用户：{{ authStore.currentUser.nickname || authStore.currentUser.username }}。
      这里集中展示我的发布和收藏，便于管理个人使用痕迹。
    </p>
  </section>

  <section class="section-block">
    <div class="section-title">
      <h2>我的发布</h2>
      <button type="button" @click="store.resetDemoData">重置演示数据</button>
    </div>
    <div class="item-grid" v-if="store.myItems.length">
      <ItemCard v-for="item in store.myItems" :key="item.id" :item="item" />
    </div>
    <p v-else class="empty-box">还没有发布记录，可以先发布一个闲置物品。</p>
  </section>

  <section class="section-block">
    <div class="section-title"><h2>我的收藏</h2></div>
    <div class="item-grid" v-if="store.favoriteItems.length">
      <ItemCard v-for="item in store.favoriteItems" :key="item.id" :item="item" />
    </div>
    <p v-else class="empty-box">暂无收藏内容。</p>
  </section>
</template>
