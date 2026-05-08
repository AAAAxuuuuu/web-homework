<script setup>
import { computed } from 'vue'
import { useItemStore } from '../stores/itemStore'
import ItemCard from '../components/ItemCard.vue'
import StatCard from '../components/StatCard.vue'

const store = useItemStore()

// 首页仅展示最近三条数据，完整列表由物品列表页负责承载。
const latestItems = computed(() => store.items.slice(0, 3))
</script>

<template>
  <section class="hero">
    <div>
      <p class="eyebrow">Campus Barter</p>
      <h1>让闲置物品在校园里继续发挥价值</h1>
      <p class="hero-desc">
        平台面向学生的学习资料、数码配件和宿舍生活用品，提供发布、浏览、搜索、收藏和认领状态管理等功能。
      </p>
      <RouterLink to="/items" class="primary-button">浏览闲置物品</RouterLink>
      <RouterLink to="/publish" class="secondary-button">发布我的闲置</RouterLink>
    </div>
  </section>

  <section class="stat-grid">
    <StatCard title="全部物品" :value="store.totalCount" note="本地演示数据" />
    <StatCard title="可认领" :value="store.availableCount" note="当前仍可沟通" />
    <StatCard title="已漂流" :value="store.claimedCount" note="已完成流转" />
  </section>

  <section class="section-block">
    <div class="section-title">
      <h2>最新发布</h2>
      <RouterLink to="/items">查看全部</RouterLink>
    </div>
    <div class="item-grid">
      <ItemCard v-for="item in latestItems" :key="item.id" :item="item" />
    </div>
  </section>
</template>
