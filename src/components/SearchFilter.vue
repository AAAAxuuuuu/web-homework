<script setup>
import { useItemStore } from '../stores/itemStore'

const store = useItemStore()
</script>

<template>
  <section class="filter-panel" aria-label="物品筛选条件">
    <input
      :value="store.filters.keyword"
      placeholder="搜索物品名称、描述或标签"
      @input="store.setFilter('keyword', $event.target.value)"
    />
    <select :value="store.filters.category" @change="store.setFilter('category', $event.target.value)">
      <option v-for="category in store.categories" :key="category" :value="category">{{ category }}</option>
    </select>
    <select :value="store.filters.status" @change="store.setFilter('status', $event.target.value)">
      <option value="全部">全部状态</option>
      <option value="available">可认领</option>
      <option value="reserved">沟通中</option>
      <option value="claimed">已漂流</option>
    </select>
    <select :value="store.filters.sort" @change="store.setFilter('sort', $event.target.value)">
      <option value="newest">按发布时间</option>
      <option value="price">按价格升序</option>
    </select>
    <button type="button" @click="store.resetFilters">清空筛选</button>
  </section>
</template>
