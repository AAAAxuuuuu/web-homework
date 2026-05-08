<script setup>
import { useItemStore } from '../stores/itemStore'
import SearchFilter from '../components/SearchFilter.vue'
import ItemCard from '../components/ItemCard.vue'

const store = useItemStore()
</script>

<template>
  <section class="page-title">
    <h1>物品列表</h1>
    <p>通过分类、状态和关键词快速找到合适的闲置物品。</p>
  </section>

  <SearchFilter />

  <section v-if="store.filteredItems.length" class="item-grid">
    <ItemCard v-for="item in store.filteredItems" :key="item.id" :item="item" />
  </section>
  <section v-else class="empty-box">
    暂时没有符合条件的物品，可以调整筛选条件或发布新的闲置物品。
  </section>
</template>
