<script setup>
// 统计卡片只负责展示数据，不直接参与业务状态计算。
defineProps({
  title: { type: String, required: true },
  value: { type: [String, Number], required: true },
  note: { type: String, default: '' }
})
</script>

<template>
  <section class="stat-card">
    <p>{{ title }}</p>
    <strong>{{ value }}</strong>
    <span>{{ note }}</span>
  </section>
</template>
